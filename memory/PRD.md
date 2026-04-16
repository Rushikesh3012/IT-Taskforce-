# IT TaskForce - PRD

## Architecture
- Backend: FastAPI + MongoDB + Resend (email) + WebSocket
- Frontend: React 19 + Tailwind CSS + Chart.js + WebSocket
- Auth: JWT (httpOnly cookies) + bcrypt + password reset
- Theme: Dark (#0a0a0f) with IT Support 3D login

## Implemented (April 16, 2026)
1. Dark theme UI with colorful gradient accents
2. IT Support themed 3D login (shield+gear logo, server rack, monitor, WiFi, ticket SVGs)
3. JWT auth with RBAC (Admin/Manager/Employee)
4. Audit logging for all admin actions (role changes, user deletes, ticket updates, comments)
5. TR Varday Systems removed from Manager sidebar (admin-only)
6. Manager sees only team members' tickets (managed_by field)
7. Comment section on tickets (admin/manager can add comments when closing/updating)
8. Ticket detail modal with status update + comments thread
9. Notification bell fixed - opens/closes properly, shows real-time WebSocket notifications
10. Reports & Analytics with CSV export
11. Settings page (admin only)
12. Password reset flow
13. Email notifications via Resend (to rushikeshpawar.it.pune@gmail.com)
14. Real-time WebSocket notifications
15. Asset CSV export

## Credentials
- Admin: admin@company.com / admin123
- Manager: manager@company.com / manager123
- Employee: employee@company.com / employee123
