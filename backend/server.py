from pathlib import Path
from dotenv import load_dotenv
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Request, Depends, WebSocket, WebSocketDisconnect
from fastapi.responses import JSONResponse, StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
import logging
import bcrypt
import jwt
import secrets
import asyncio
import resend
import io
import csv
from pydantic import BaseModel
from typing import Optional, List, Set
from datetime import datetime, timezone, timedelta

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")
JWT_ALGORITHM = "HS256"

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Resend setup
resend.api_key = os.environ.get("RESEND_API_KEY", "")
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
ADMIN_NOTIFICATION_EMAIL = os.environ.get("ADMIN_NOTIFICATION_EMAIL", "")

# --- WebSocket Connection Manager ---
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        import json
        dead = []
        for conn in self.active_connections:
            try:
                await conn.send_text(json.dumps(message))
            except Exception:
                dead.append(conn)
        for d in dead:
            self.disconnect(d)

ws_manager = ConnectionManager()

# --- Password Hashing ---
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))

# --- JWT ---
def get_jwt_secret():
    return os.environ["JWT_SECRET"]

def create_access_token(user_id: str, email: str, role: str) -> str:
    return jwt.encode({"sub": user_id, "email": email, "role": role, "exp": datetime.now(timezone.utc) + timedelta(hours=24), "type": "access"}, get_jwt_secret(), algorithm=JWT_ALGORITHM)

def create_refresh_token(user_id: str) -> str:
    return jwt.encode({"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(days=7), "type": "refresh"}, get_jwt_secret(), algorithm=JWT_ALGORITHM)

# --- Auth Helper ---
async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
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
    async def dep(request: Request):
        user = await get_current_user(request)
        if user["role"] not in roles:
            raise HTTPException(status_code=403, detail="Insufficient permissions")
        return user
    return dep

# --- Models ---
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
    sla_hours: Optional[int] = None

class TicketUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    comment: Optional[str] = None

class CommentCreate(BaseModel):
    text: str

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

class PasswordResetRequest(BaseModel):
    email: str

class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str

class SettingsUpdate(BaseModel):
    company_name: Optional[str] = None
    notification_email: Optional[str] = None
    ticket_categories: Optional[List[str]] = None
    auto_assign: Optional[bool] = None

def serialize_user(user: dict) -> dict:
    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "managed_by": user.get("managed_by", ""),
        "initials": "".join([w[0].upper() for w in user["name"].split()[:2]]) if user.get("name") else "U",
        "created_at": user.get("created_at", "").isoformat() if isinstance(user.get("created_at"), datetime) else str(user.get("created_at", ""))
    }

def set_auth_cookies(response, access_token, refresh_token):
    response.set_cookie(key="access_token", value=access_token, httponly=True, secure=False, samesite="lax", max_age=86400, path="/")
    response.set_cookie(key="refresh_token", value=refresh_token, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")

# --- Audit Log Helper ---
async def log_audit(user: dict, action: str, details: str = ""):
    await db.audit_logs.insert_one({
        "user_id": user.get("_id", ""),
        "user_name": user.get("name", ""),
        "user_role": user.get("role", ""),
        "action": action,
        "details": details,
        "timestamp": datetime.now(timezone.utc).isoformat()
    })

# --- Email Helper ---
async def send_email_notification(to_email: str, subject: str, html_content: str):
    if not resend.api_key:
        logger.warning("No Resend API key configured, skipping email")
        return
    try:
        params = {"from": SENDER_EMAIL, "to": [to_email], "subject": subject, "html": html_content}
        result = await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Email sent to {to_email}: {result}")
        return result
    except Exception as e:
        logger.error(f"Failed to send email to {to_email}: {e}")

# --- Auth Endpoints ---
@api_router.post("/auth/login")
async def login(req: LoginRequest, request: Request):
    email = req.email.strip().lower()
    ip = request.client.host
    identifier = f"{ip}:{email}"
    attempt = await db.login_attempts.find_one({"identifier": identifier})
    if attempt and attempt.get("count", 0) >= 5:
        lockout = attempt.get("locked_until")
        if lockout:
            if isinstance(lockout, str):
                lockout = datetime.fromisoformat(lockout)
            if datetime.now(timezone.utc) < lockout:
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
            cu = await get_current_user(request)
            if cu["role"] == "admin":
                is_admin_creating = True
        except HTTPException:
            pass

    email = req.email.strip().lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")

    user_doc = {"email": email, "password_hash": hash_password(req.password), "name": req.name, "role": role, "created_at": datetime.now(timezone.utc)}
    result = await db.users.insert_one(user_doc)
    user_doc["_id"] = result.inserted_id
    response = JSONResponse(content=serialize_user(user_doc), status_code=201)
    if not is_admin_creating:
        set_auth_cookies(response, create_access_token(str(user_doc["_id"]), email, role), create_refresh_token(str(user_doc["_id"])))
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
        response = JSONResponse(content=serialize_user(user))
        response.set_cookie(key="access_token", value=create_access_token(str(user["_id"]), user["email"], user["role"]), httponly=True, secure=False, samesite="lax", max_age=86400, path="/")
        return response
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid refresh token")

# --- Password Reset ---
@api_router.post("/auth/forgot-password")
async def forgot_password(req: PasswordResetRequest):
    email = req.email.strip().lower()
    user = await db.users.find_one({"email": email})
    if not user:
        return {"message": "If the email exists, a reset link has been sent."}

    token = secrets.token_urlsafe(32)
    await db.password_reset_tokens.insert_one({
        "token": token,
        "user_id": str(user["_id"]),
        "email": email,
        "expires_at": datetime.now(timezone.utc) + timedelta(hours=1),
        "used": False
    })

    frontend_url = os.environ.get("FRONTEND_URL", "http://localhost:3000")
    reset_link = f"{frontend_url}?reset_token={token}"
    logger.info(f"Password reset link for {email}: {reset_link}")

    await send_email_notification(
        email,
        "IT TaskForce - Password Reset",
        f"<h2>Password Reset Request</h2><p>Click the link below to reset your password:</p><p><a href='{reset_link}' style='color: #667eea; font-weight: bold;'>Reset Password</a></p><p>This link expires in 1 hour.</p><p>If you didn't request this, please ignore this email.</p>"
    )
    return {"message": "If the email exists, a reset link has been sent."}

@api_router.post("/auth/reset-password")
async def reset_password(req: PasswordResetConfirm):
    token_doc = await db.password_reset_tokens.find_one({"token": req.token, "used": False})
    if not token_doc:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")

    expires = token_doc["expires_at"]
    if isinstance(expires, str):
        expires = datetime.fromisoformat(expires)
    if datetime.now(timezone.utc) > expires:
        raise HTTPException(status_code=400, detail="Reset token has expired")

    await db.users.update_one({"_id": ObjectId(token_doc["user_id"])}, {"$set": {"password_hash": hash_password(req.new_password)}})
    await db.password_reset_tokens.update_one({"token": req.token}, {"$set": {"used": True}})
    return {"message": "Password reset successfully"}

# --- User Management ---
@api_router.get("/users")
async def list_users(user: dict = Depends(require_roles("admin"))):
    users = await db.users.find({}, {"password_hash": 0}).to_list(1000)
    return [serialize_user(u) for u in users]

@api_router.put("/users/{user_id}/role")
async def update_user_role(user_id: str, request: Request, user: dict = Depends(require_roles("admin"))):
    body = await request.json()
    new_role = body.get("role", "").lower()
    managed_by = body.get("managed_by", None)
    if new_role not in ("admin", "manager", "employee"):
        raise HTTPException(status_code=400, detail="Invalid role")
    update = {"role": new_role}
    if managed_by is not None:
        update["managed_by"] = managed_by
    result = await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": update})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    await log_audit(user, "role_change", f"Changed user {user_id} role to {new_role}")
    return {"message": "Role updated"}

@api_router.put("/users/{user_id}/manager")
async def assign_manager(user_id: str, request: Request, user: dict = Depends(require_roles("admin"))):
    body = await request.json()
    manager_id = body.get("manager_id", "")
    await db.users.update_one({"_id": ObjectId(user_id)}, {"$set": {"managed_by": manager_id}})
    await log_audit(user, "assign_manager", f"Assigned manager {manager_id} to user {user_id}")
    return {"message": "Manager assigned"}

@api_router.delete("/users/{user_id}")
async def delete_user(user_id: str, user: dict = Depends(require_roles("admin"))):
    if user_id == user["_id"]:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    target = await db.users.find_one({"_id": ObjectId(user_id)})
    result = await db.users.delete_one({"_id": ObjectId(user_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    await log_audit(user, "user_delete", f"Deleted user {target.get('email', user_id) if target else user_id}")
    return {"message": "User deleted"}

# --- Audit Logs ---
@api_router.get("/audit-logs")
async def get_audit_logs(user: dict = Depends(require_roles("admin"))):
    logs = await db.audit_logs.find({}, {"_id": 0}).sort("timestamp", -1).to_list(200)
    return logs

# --- Tickets ---
@api_router.get("/tickets")
async def get_tickets(user: dict = Depends(get_current_user)):
    if user["role"] == "employee":
        query = {"created_by": user["_id"]}
    elif user["role"] == "manager":
        # Manager sees tickets from their team members (employees managed by them)
        team_members = await db.users.find({"managed_by": user["_id"]}, {"_id": 0, "email": 1, "name": 1}).to_list(1000)
        team_ids = [user["_id"]] + [m.get("email", "") for m in team_members]
        team_names = [user["name"]] + [m.get("name", "") for m in team_members]
        query = {"$or": [{"created_by": {"$in": team_ids}}, {"created_by_name": {"$in": team_names}}, {"created_by": "system"}]}
    else:
        query = {}
    tickets = await db.tickets.find(query, {"_id": 0}).to_list(1000)
    return tickets

@api_router.post("/tickets", status_code=201)
async def create_ticket(req: TicketCreate, user: dict = Depends(get_current_user)):
    count = await db.tickets.count_documents({})
    # SLA based on priority
    sla_map = {"high": 4, "medium": 8, "low": 24}
    sla_hours = req.sla_hours or sla_map.get(req.priority, 8)
    now = datetime.now(timezone.utc)
    ticket = {
        "ticket_id": f"TKT-{str(count + 1).zfill(3)}",
        "employee": req.employee,
        "category": req.category,
        "status": "open",
        "priority": req.priority,
        "description": req.description,
        "date": now.strftime("%d %b %Y"),
        "created_by": user["_id"],
        "created_by_name": user["name"],
        "created_at": now.isoformat(),
        "sla_hours": sla_hours,
        "sla_deadline": (now + timedelta(hours=sla_hours)).isoformat()
    }
    await db.tickets.insert_one(ticket)
    ticket.pop("_id", None)

    # Send email notification to admin
    if ADMIN_NOTIFICATION_EMAIL:
        await send_email_notification(
            ADMIN_NOTIFICATION_EMAIL,
            f"New Ticket Created: {ticket['ticket_id']} - {req.category}",
            f"""<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;'>
                <div style='background: linear-gradient(135deg, #667eea, #764ba2); padding: 20px; color: white; border-radius: 8px 8px 0 0;'>
                    <h2 style='margin: 0;'>New Ticket Created</h2>
                </div>
                <div style='background: #1a1b2e; padding: 20px; color: #e0e0e0; border-radius: 0 0 8px 8px;'>
                    <p><strong>Ticket ID:</strong> {ticket['ticket_id']}</p>
                    <p><strong>Created By:</strong> {user['name']} ({user['email']})</p>
                    <p><strong>Employee:</strong> {req.employee}</p>
                    <p><strong>Category:</strong> {req.category}</p>
                    <p><strong>Priority:</strong> {req.priority.upper()}</p>
                    <p><strong>Description:</strong> {req.description}</p>
                    <p><strong>Date:</strong> {ticket['date']}</p>
                    <hr style='border-color: #333;'>
                    <p style='color: #888; font-size: 12px;'>IT TaskForce - Professional Ticketing System</p>
                </div>
            </div>"""
        )

    # Broadcast via WebSocket
    await ws_manager.broadcast({"type": "ticket_created", "ticket": {k: v for k, v in ticket.items() if k != '_id'}, "created_by": user["name"]})

    return ticket

@api_router.put("/tickets/{ticket_id}")
async def update_ticket(ticket_id: str, req: TicketUpdate, user: dict = Depends(get_current_user)):
    if user["role"] == "employee":
        raise HTTPException(status_code=403, detail="Employees cannot edit tickets")
    update_data = {k: v for k, v in req.model_dump().items() if v is not None and k != 'comment'}
    
    # Handle comment when closing/updating
    if req.comment:
        comment_doc = {
            "text": req.comment,
            "author": user["name"],
            "author_role": user["role"],
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
        await db.tickets.update_one({"ticket_id": ticket_id}, {"$push": {"comments": comment_doc}})
    
    if update_data:
        result = await db.tickets.update_one({"ticket_id": ticket_id}, {"$set": update_data})
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Ticket not found")
    
    await log_audit(user, "ticket_update", f"Updated {ticket_id}: {update_data}")
    await ws_manager.broadcast({"type": "ticket_updated", "ticket_id": ticket_id, "updates": update_data, "updated_by": user["name"]})
    return {"message": "Ticket updated"}

@api_router.post("/tickets/{ticket_id}/comments")
async def add_comment(ticket_id: str, req: CommentCreate, user: dict = Depends(get_current_user)):
    if user["role"] == "employee":
        raise HTTPException(status_code=403, detail="Employees cannot comment")
    comment = {"text": req.text, "author": user["name"], "author_role": user["role"], "timestamp": datetime.now(timezone.utc).isoformat()}
    result = await db.tickets.update_one({"ticket_id": ticket_id}, {"$push": {"comments": comment}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Ticket not found")
    await log_audit(user, "ticket_comment", f"Commented on {ticket_id}")
    return {"message": "Comment added", "comment": comment}

@api_router.get("/tickets/{ticket_id}/comments")
async def get_comments(ticket_id: str, user: dict = Depends(get_current_user)):
    ticket = await db.tickets.find_one({"ticket_id": ticket_id}, {"_id": 0, "comments": 1})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return ticket.get("comments", [])

# --- Assets ---
@api_router.get("/assets")
async def get_assets(user: dict = Depends(get_current_user)):
    return await db.assets.find({}, {"_id": 0}).to_list(1000)

@api_router.post("/assets", status_code=201)
async def create_asset(req: AssetCreate, user: dict = Depends(require_roles("admin"))):
    count = await db.assets.count_documents({})
    asset = {"id": count + 1, "employeeName": req.employeeName, "serialNumber": req.serialNumber, "model": req.model, "ram": req.ram, "assignedDate": datetime.now(timezone.utc).strftime("%d %b %Y"), "status": "Active"}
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

# --- Asset Export ---
@api_router.get("/assets/export")
async def export_assets(user: dict = Depends(require_roles("admin", "manager"))):
    assets = await db.assets.find({}, {"_id": 0}).to_list(1000)
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ID", "Employee Name", "Serial Number", "Model", "RAM", "Assigned Date", "Status"])
    for a in assets:
        writer.writerow([a.get("id",""), a.get("employeeName",""), a.get("serialNumber",""), a.get("model",""), a.get("ram",""), a.get("assignedDate",""), a.get("status","")])
    csv_content = output.getvalue()
    return JSONResponse(content={"csv_data": csv_content, "filename": f"assets_report_{datetime.now().strftime('%Y%m%d')}.csv"})

# --- Dashboard Stats ---
@api_router.get("/stats")
async def get_stats(user: dict = Depends(get_current_user)):
    if user["role"] == "employee":
        query = {"created_by": user["_id"]}
    elif user["role"] == "manager":
        team = await db.users.find({"managed_by": user["_id"]}, {"_id": 0, "name": 1}).to_list(1000)
        team_names = [user["name"]] + [m.get("name", "") for m in team]
        query = {"$or": [{"created_by": user["_id"]}, {"created_by_name": {"$in": team_names}}, {"created_by": "system"}]}
    else:
        query = {}
    total = await db.tickets.count_documents(query)
    open_c = await db.tickets.count_documents({**query, "status": "open"})
    closed = await db.tickets.count_documents({**query, "status": "closed"})
    pending = await db.tickets.count_documents({**query, "status": "pending"})
    return {"total": total, "open": open_c, "closed": closed, "pending": pending}

@api_router.get("/stats/team")
async def get_team_stats(user: dict = Depends(get_current_user)):
    """Get per-member breakdown for managers, or per-manager breakdown for admins."""
    if user["role"] == "employee":
        raise HTTPException(status_code=403, detail="Not allowed")
    
    if user["role"] == "manager":
        team = await db.users.find({"managed_by": user["_id"]}, {"password_hash": 0}).to_list(1000)
        members = []
        for m in team:
            name = m.get("name", "")
            total = await db.tickets.count_documents({"created_by_name": name})
            open_c = await db.tickets.count_documents({"created_by_name": name, "status": "open"})
            closed = await db.tickets.count_documents({"created_by_name": name, "status": "closed"})
            pending = await db.tickets.count_documents({"created_by_name": name, "status": "pending"})
            members.append({"name": name, "email": m.get("email", ""), "role": m.get("role", ""), "total": total, "open": open_c, "closed": closed, "pending": pending})
        return {"team_members": members, "team_size": len(team)}
    
    # Admin: get per-manager team breakdown
    managers = await db.users.find({"role": "manager"}, {"password_hash": 0}).to_list(100)
    team_data = []
    for mgr in managers:
        mgr_id = str(mgr["_id"])
        mgr_name = mgr.get("name", "")
        team = await db.users.find({"managed_by": mgr_id}, {"password_hash": 0}).to_list(1000)
        team_names = [m.get("name", "") for m in team]
        total = 0
        open_c = 0
        closed = 0
        for tn in team_names:
            total += await db.tickets.count_documents({"created_by_name": tn})
            open_c += await db.tickets.count_documents({"created_by_name": tn, "status": "open"})
            closed += await db.tickets.count_documents({"created_by_name": tn, "status": "closed"})
        team_data.append({"manager_name": mgr_name, "manager_id": mgr_id, "team_size": len(team), "members": [m.get("name","") for m in team], "total_tickets": total, "open_tickets": open_c, "closed_tickets": closed})
    
    unassigned = await db.users.count_documents({"role": "employee", "$or": [{"managed_by": {"$exists": False}}, {"managed_by": ""}, {"managed_by": None}]})
    return {"teams": team_data, "unassigned_employees": unassigned}

# --- Reports ---
@api_router.get("/reports")
async def get_reports(user: dict = Depends(require_roles("admin", "manager"))):
    tickets = await db.tickets.find({}, {"_id": 0}).to_list(1000)
    by_category = {}
    by_priority = {}
    by_status = {}
    by_month = {}
    for t in tickets:
        cat = t.get("category", "Other")
        by_category[cat] = by_category.get(cat, 0) + 1
        pri = t.get("priority", "medium")
        by_priority[pri] = by_priority.get(pri, 0) + 1
        st = t.get("status", "open")
        by_status[st] = by_status.get(st, 0) + 1
        date_str = t.get("date", "")
        if date_str:
            parts = date_str.split(" ")
            if len(parts) >= 2:
                month_key = f"{parts[1]} {parts[2] if len(parts) > 2 else ''}"
                by_month[month_key] = by_month.get(month_key, 0) + 1

    return {"total_tickets": len(tickets), "by_category": by_category, "by_priority": by_priority, "by_status": by_status, "by_month": by_month, "tickets": tickets}

@api_router.get("/reports/export")
async def export_reports(user: dict = Depends(require_roles("admin", "manager"))):
    tickets = await db.tickets.find({}, {"_id": 0}).to_list(1000)
    csv_header = "Ticket ID,Employee,Category,Status,Priority,Date,Description\n"
    csv_rows = ""
    for t in tickets:
        desc = t.get("description", "").replace(",", ";").replace("\n", " ")
        csv_rows += f"{t.get('ticket_id','')},{t.get('employee','')},{t.get('category','')},{t.get('status','')},{t.get('priority','')},{t.get('date','')},{desc}\n"
    return JSONResponse(content={"csv_data": csv_header + csv_rows, "filename": f"tickets_report_{datetime.now().strftime('%Y%m%d')}.csv"})

# --- Settings ---
@api_router.get("/settings")
async def get_settings(user: dict = Depends(require_roles("admin"))):
    settings = await db.settings.find_one({"key": "app_settings"}, {"_id": 0})
    if not settings:
        settings = {"key": "app_settings", "company_name": "IT TaskForce", "notification_email": ADMIN_NOTIFICATION_EMAIL, "ticket_categories": ["System Issue", "Network Issue", "Accessories", "Other"], "auto_assign": False}
        await db.settings.insert_one(settings)
    return settings

@api_router.put("/settings")
async def update_settings(req: SettingsUpdate, user: dict = Depends(require_roles("admin"))):
    update_data = {k: v for k, v in req.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No update data")
    await db.settings.update_one({"key": "app_settings"}, {"$set": update_data}, upsert=True)
    return {"message": "Settings updated"}

@api_router.get("/")
async def root():
    return {"message": "IT TaskForce API"}

# --- WebSocket Endpoint ---
@app.websocket("/ws/notifications")
async def websocket_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)

app.include_router(api_router)
app.add_middleware(CORSMiddleware, allow_origins=[os.environ.get("FRONTEND_URL", "http://localhost:3000")], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

# --- Seed ---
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
            await db.users.insert_one({"email": u["email"], "password_hash": hash_password(u["password"]), "name": u["name"], "role": u["role"], "created_at": datetime.now(timezone.utc)})
            logger.info(f"Seeded user: {u['email']} ({u['role']})")
        elif not verify_password(u["password"], existing["password_hash"]):
            await db.users.update_one({"email": u["email"]}, {"$set": {"password_hash": hash_password(u["password"])}})

    if await db.tickets.count_documents({}) == 0:
        await db.tickets.insert_many([
            {"ticket_id": "TKT-001", "employee": "Rushikesh Pawar", "category": "System Issue", "status": "open", "priority": "high", "description": "Computer not starting", "date": "15 Apr 2026", "created_by": "system", "created_by_name": "System", "created_at": datetime.now(timezone.utc).isoformat()},
            {"ticket_id": "TKT-002", "employee": "John Doe", "category": "Network Issue", "status": "closed", "priority": "medium", "description": "WiFi connection problem", "date": "14 Apr 2026", "created_by": "system", "created_by_name": "System", "created_at": datetime.now(timezone.utc).isoformat()},
            {"ticket_id": "TKT-003", "employee": "Jane Smith", "category": "Accessories", "status": "pending", "priority": "low", "description": "Need new keyboard", "date": "13 Apr 2026", "created_by": "system", "created_by_name": "System", "created_at": datetime.now(timezone.utc).isoformat()},
        ])

    if await db.assets.count_documents({}) == 0:
        await db.assets.insert_many([
            {"id": 1, "employeeName": "Rushikesh Pawar", "serialNumber": "LP-2024-001", "model": "Dell Latitude 7420", "ram": "16GB", "assignedDate": "10 Jan 2024", "status": "Active"},
            {"id": 2, "employeeName": "John Doe", "serialNumber": "LP-2024-002", "model": "HP EliteBook 840", "ram": "32GB", "assignedDate": "15 Jan 2024", "status": "Active"},
            {"id": 3, "employeeName": "Jane Smith", "serialNumber": "LP-2024-003", "model": "Lenovo ThinkPad X1", "ram": "16GB", "assignedDate": "20 Jan 2024", "status": "Active"},
            {"id": 4, "employeeName": "Mike Johnson", "serialNumber": "LP-2024-004", "model": "MacBook Pro 14\"", "ram": "32GB", "assignedDate": "25 Jan 2024", "status": "Active"},
        ])

    Path("/app/memory").mkdir(parents=True, exist_ok=True)
    Path("/app/memory/test_credentials.md").write_text("# Test Credentials\n\n| Role | Email | Password |\n|------|-------|----------|\n| Admin | admin@company.com | admin123 |\n| Manager | manager@company.com | manager123 |\n| Employee | employee@company.com | employee123 |\n")
    logger.info("Seed complete")

@app.on_event("startup")
async def startup():
    await seed_data()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
