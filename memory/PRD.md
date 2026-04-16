# IT TaskForce - PRD (Updated April 16, 2026)

## Architecture
- Backend: FastAPI + MongoDB + Resend + WebSocket
- Frontend: React 19 + Tailwind CSS + Chart.js + WebSocket
- Auth: JWT httpOnly cookies + bcrypt + RBAC

## All Features Implemented
1. Dark theme with IT Support 3D login
2. JWT auth: Admin / Manager / Employee RBAC
3. Audit logging (admin actions)
4. TR Varday Systems (admin-only)
5. Manager team filtering (managed_by)
6. **Employee-to-Manager assignment via User Management dropdown**
7. **Team Assignments overview cards in User Management**
8. **Manager dashboard: Team Member Performance (per-member bar chart + member list with badges)**
9. **Admin dashboard: Team Overview (per-manager team chart + manager team cards)**
10. Ticket comments section
11. Notification bell (WebSocket real-time)
12. Reports & Analytics + CSV export
13. Asset CSV export
14. Settings page
15. Password reset flow
16. Email notifications via Resend

## Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@company.com | admin123 |
| Manager | manager@company.com | manager123 |
| Employee | employee@company.com | employee123 |
