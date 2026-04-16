from pathlib import Path
from dotenv import load_dotenv
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
import logging
import bcrypt
import jwt
import secrets
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timezone, timedelta

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

JWT_ALGORITHM = "HS256"

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# --- Password Hashing ---
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode("utf-8"), hashed_password.encode("utf-8"))

# --- JWT ---
def get_jwt_secret() -> str:
    return os.environ["JWT_SECRET"]

def create_access_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "sub": user_id, "email": email, "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=24),
        "type": "access"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh"
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)

# --- Auth Helper ---
async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

def require_roles(*roles):
    async def dependency(request: Request):
        user = await get_current_user(request)
        if user["role"] not in roles:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user
    return dependency

# --- Pydantic Models ---
class LoginRequest(BaseModel):
    email: str
    password: str

class RegisterRequest(BaseModel):
    email: str
    password: str
    name: str
    role: Optional[str] = "employee"

class TicketCreate(BaseModel):
    employee: str
    category: str
    priority: str
    description: str

class TicketUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None

class AssetCreate(BaseModel):
    employeeName: str
    serialNumber: str
    model: str
    ram: str

class AssetUpdate(BaseModel):
    employeeName: Optional[str] = None
    serialNumber: Optional[str] = None
    model: Optional[str] = None
    ram: Optional[str] = None
    status: Optional[str] = None

def serialize_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "initials": "".join([w[0].upper() for w in user["name"].split()[:2]]) if user.get("name") else "U",
        "created_at": user.get("created_at", "").isoformat() if isinstance(user.get("created_at"), datetime) else str(user.get("created_at", ""))
    }

def set_auth_cookies(response, access_token, refresh_token):
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=86400, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")

# --- Auth Endpoints ---
@api_router.post("/auth/login")
async def login(req: LoginRequest, request: Request):
    email = req.email.strip().lower()
    ip = request.client.host
    identifier = f"{ip}:{email}"
    # Brute force check
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if attempt and attempt.get("count", 0) >= 5:
        lockout_until = attempt.get("locked_until")
        if lockout_until:
            if isinstance(lockout_until, str):
                lockout_until = datetime.fromisoformat(lockout_until)
            if datetime.now(timezone.utc) < lockout_until:
                raise HTTPException(status_code=429, detail="Account locked. Try again in 15 minutes.")
            else:
                await db.login_attempts.delete_one({"identifier": identifier})

    user = await db.users.find_one({"email": email})
    if not user or not verify_password(req.password, user["password_hash"]):
        await db.login_attempts.update_one(
            {"identifier": identifier},
            {"$inc": {"count": 1}, "$set": {"locked_until": (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()}},
            upsert=True
        )
        raise HTTPException(status_code=401, detail="Invalid email or password")

    await db.login_attempts.delete_one({"identifier": identifier})
    access_token = create_access_token(str(user["_id"]), user["email"], user["role"])
    refresh_token = create_refresh_token(str(user["_id"]))
    response = JSONResponse(content=serialize_user(user))
    set_auth_cookies(response, access_token, refresh_token)
    return response

@api_router.post("/auth/register", status_code=201)
async def register(req: RegisterRequest, request: Request):
    role = req.role.lower() if req.role else "employee"
    is_admin_creating = False
    if role in ("admin", "manager"):
        try:
            current_user = await get_current_user(request)
            if current_user["role"] != "admin":
                raise HTTPException(status_code=403, detail="Only admins can create admin/manager accounts")
            is_admin_creating = True
        except HTTPException as e:
            if e.status_code == 401:
                raise HTTPException(status_code=403, detail="Only admins can create admin/manager accounts")
            raise
    else:
        try:
            current_user = await get_current_user(request)
            if current_user["role"] == "admin":
                is_admin_creating = True
        except HTTPException:
            pass

    email = req.email.strip().lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    hashed = hash_password(req.password)
    user_doc = {
        "email": email,
        "password_hash": hashed,
        "name": req.name,
        "role": role,
        "created_at": datetime.now(timezone.utc)
    }
    result = await db.users.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id
    response = JSONResponse(content=serialize_user(user_doc), status_code=201)
    # Don't set cookies when admin is creating a user (would break admin session)
    if not is_admin_creating:
        access_token = create_access_token(str(user_doc["_id"]), email, role)
        refresh_token = create_refresh_token(str(user_doc["_id"]))
        set_auth_cookies(response, access_token, refresh_token)
    return response

@api_router.post("/auth/logout")
async def logout():
    response = JSONResponse(content={"message": "Logged out"})
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return response

@api_router.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return serialize_user(user)

@api_router.post("/auth/refresh")
async def refresh_token(request: Request):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="No refresh token")
    try:
        payload = jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "refresh":
            raise HTTPException(status_code=401, detail="Invalid token type")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        access_token = create_access_token(str(user["_id"]), user["email"], user["role"])
        response = JSONResponse(content=serialize_user(user))
        response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=86400, path="/")
        return response
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

# --- User Management (Admin Only) ---
@api_router.get("/users")
async def list_users(user: dict = Depends(require_roles("admin"))):
    users = await db.users.find({}, {"password_hash": 0}).to_list(1000)
    return [serialize_user(u) for u in users]

@api_router.put("/users/{user_id}/role")
async def update_user_role(user_id: str, request: Request, user: dict = Depends(require_roles("admin"))):
    body = await request.json()
    new_role = body.get("role", "").lower()
    if new_role not in ("admin", "manager", "employee"):
        raise HTTPException(status_code=400, detail="Invalid role")
    result = await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": {"role": new_role}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "Role updated"}

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, user: dict = Depends(require_roles("admin"))):
    if user_id == user["_id"]:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    result = await db.users.delete_one({"_id": ObjectId(user_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted"}

# --- Tickets ---
@api_router.get("/tickets")
async def get_tickets(user: dict = Depends(get_current_user)):
    if user["role"] == "employee":
        tickets = await db.tickets.find({"created_by": user["_id"]}, {"_id": 0}).to_list(1000)
    else:
        tickets = await db.tickets.find({}, {"_id": 0}).to_list(1000)
    return tickets

@api_router.post("/tickets", status_code=201)
async def create_ticket(req: TicketCreate, user: dict = Depends(get_current_user)):
    count = await db.tickets.count_documents({})
    ticket = {
        "ticket_id": f"TKT-{str(count + 1).zfill(3)}",
        "employee": req.employee,
        "category": req.category,
        "status": "open",
        "priority": req.priority,
        "description": req.description,
        "date": datetime.now(timezone.utc).strftime("%d %b %Y"),
        "created_by": user["_id"],
        "created_by_name": user["name"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.tickets.insert_one(ticket)
    ticket.pop("_id", None)
    return ticket

@api_router.put("/tickets/{ticket_id}")
async def update_ticket(ticket_id: str, req: TicketUpdate, user: dict = Depends(get_current_user)):
    if user["role"] == "employee":
        raise HTTPException(status_code=403, detail="Employees cannot edit tickets")
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data")
    result = await db.tickets.update_one({"ticket_id": ticket_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return {"message": "Ticket updated"}

# --- Assets ---
@api_router.get("/assets")
async def get_assets(user: dict = Depends(get_current_user)):
    assets = await db.assets.find({}, {"_id": 0}).to_list(1000)
    return assets

@api_router.post("/assets", status_code=201)
async def create_asset(req: AssetCreate, user: dict = Depends(require_roles("admin"))):
    count = await db.assets.count_documents({})
    asset = {
        "id": count + 1,
        "employeeName": req.employeeName,
        "serialNumber": req.serialNumber,
        "model": req.model,
        "ram": req.ram,
        "assignedDate": datetime.now(timezone.utc).strftime("%d %b %Y"),
        "status": "Active"
    }
    await db.assets.insert_one(asset)
    asset.pop("_id", None)
    return asset

@api_router.put("/assets/{asset_id}")
async def update_asset(asset_id: int, req: AssetUpdate, user: dict = Depends(require_roles("admin"))):
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data")
    result = await db.assets.update_one({"id": asset_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Asset not found")
    return {"message": "Asset updated"}

@api_router.delete("/assets/{asset_id}")
async def delete_asset(asset_id: int, user: dict = Depends(require_roles("admin"))):
    result = await db.assets.delete_one({"id": asset_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Asset not found")
    return {"message": "Asset deleted"}

# --- Dashboard Stats ---
@api_router.get("/stats")
async def get_stats(user: dict = Depends(get_current_user)):
    if user["role"] == "employee":
        total = await db.tickets.count_documents({"created_by": user["_id"]})
        open_count = await db.tickets.count_documents({"created_by": user["_id"], "status": "open"})
        closed = await db.tickets.count_documents({"created_by": user["_id"], "status": "closed"})
        pending = await db.tickets.count_documents({"created_by": user["_id"], "status": "pending"})
    else:
        total = await db.tickets.count_documents({})
        open_count = await db.tickets.count_documents({"status": "open"})
        closed = await db.tickets.count_documents({"status": "closed"})
        pending = await db.tickets.count_documents({"status": "pending"})
    return {"total": total, "open": open_count, "closed": closed, "pending": pending}

@api_router.get("/")
async def root():
    return {"message": "IT TaskForce API"}

# Include router and middleware
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Seed Data ---
async def seed_data():
    await db.users.create_index("email", unique=True)
    await db.login_attempts.create_index("identifier")

    users_to_seed = [
        {"email": "admin@company.com", "password": os.environ.get("ADMIN_PASSWORD", "admin123"), "name": "Admin User", "role": "admin"},
        {"email": "manager@company.com", "password": "manager123", "name": "Rushikesh Pawar", "role": "manager"},
        {"email": "employee@company.com", "password": "employee123", "name": "John Doe", "role": "employee"},
    ]

    for u in users_to_seed:
        existing = await db.users.find_one({"email": u["email"]})
        if not existing:
            await db.users.insert_one({
                "email": u["email"],
                "password_hash": hash_password(u["password"]),
                "name": u["name"],
                "role": u["role"],
                "created_at": datetime.now(timezone.utc)
            })
            logger.info(f"Seeded user: {u['email']} ({u['role']})")
        else:
            if not verify_password(u["password"], existing["password_hash"]):
                await db.users.update_one({"email": u["email"]}, {"$set": {"password_hash": hash_password(u["password"])}})

    # Seed sample tickets if empty
    if await db.tickets.count_documents({}) == 0:
        sample_tickets = [
            {"ticket_id": "TKT-001", "employee": "Rushikesh Pawar", "category": "System Issue", "status": "open", "priority": "high", "description": "Computer not starting", "date": "15 Apr 2026", "created_by": "system", "created_by_name": "System", "created_at": datetime.now(timezone.utc).isoformat()},
            {"ticket_id": "TKT-002", "employee": "John Doe", "category": "Network Issue", "status": "closed", "priority": "medium", "description": "WiFi connection problem", "date": "14 Apr 2026", "created_by": "system", "created_by_name": "System", "created_at": datetime.now(timezone.utc).isoformat()},
            {"ticket_id": "TKT-003", "employee": "Jane Smith", "category": "Accessories", "status": "pending", "priority": "low", "description": "Need new keyboard", "date": "13 Apr 2026", "created_by": "system", "created_by_name": "System", "created_at": datetime.now(timezone.utc).isoformat()},
        ]
        await db.tickets.insert_many(sample_tickets)
        logger.info("Seeded sample tickets")

    # Seed sample assets if empty
    if await db.assets.count_documents({}) == 0:
        sample_assets = [
            {"id": 1, "employeeName": "Rushikesh Pawar", "serialNumber": "LP-2024-001", "model": "Dell Latitude 7420", "ram": "16GB", "assignedDate": "10 Jan 2024", "status": "Active"},
            {"id": 2, "employeeName": "John Doe", "serialNumber": "LP-2024-002", "model": "HP EliteBook 840", "ram": "32GB", "assignedDate": "15 Jan 2024", "status": "Active"},
            {"id": 3, "employeeName": "Jane Smith", "serialNumber": "LP-2024-003", "model": "Lenovo ThinkPad X1", "ram": "16GB", "assignedDate": "20 Jan 2024", "status": "Active"},
            {"id": 4, "employeeName": "Mike Johnson", "serialNumber": "LP-2024-004", "model": "MacBook Pro 14\"", "ram": "32GB", "assignedDate": "25 Jan 2024", "status": "Active"},
        ]
        await db.assets.insert_many(sample_assets)
        logger.info("Seeded sample assets")

    # Write test credentials
    creds_path = Path("/app/memory/test_credentials.md")
    creds_path.parent.mkdir(parents=True, exist_ok=True)
    creds_path.write_text(
        "# Test Credentials\n\n"
        "## Users\n"
        "| Role | Email | Password |\n"
        "|------|-------|----------|\n"
        "| Admin | admin@company.com | admin123 |\n"
        "| Manager | manager@company.com | manager123 |\n"
        "| Employee | employee@company.com | employee123 |\n\n"
        "## Auth Endpoints\n"
        "- POST /api/auth/login\n"
        "- POST /api/auth/register\n"
        "- POST /api/auth/logout\n"
        "- GET /api/auth/me\n"
        "- POST /api/auth/refresh\n\n"
        "## Protected Endpoints\n"
        "- GET /api/users (admin only)\n"
        "- PUT /api/users/{id}/role (admin only)\n"
        "- DELETE /api/users/{id} (admin only)\n"
        "- GET /api/tickets (all - employee sees own only)\n"
        "- POST /api/tickets (all)\n"
        "- PUT /api/tickets/{id} (admin, manager)\n"
        "- GET /api/assets (all - read)\n"
        "- POST /api/assets (admin only)\n"
        "- PUT /api/assets/{id} (admin only)\n"
        "- DELETE /api/assets/{id} (admin only)\n"
        "- GET /api/stats (all)\n"
    )
    logger.info("Wrote test credentials to /app/memory/test_credentials.md")

@app.on_event("startup")
async def startup():
    await seed_data()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
