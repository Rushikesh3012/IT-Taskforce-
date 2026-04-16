# IT TaskForce - PRD

## Problem Statement
IT Ticketing System with dark theme, 3D login, RBAC, asset tracking, reports, settings, email notifications.

## Architecture
- **Backend**: FastAPI + MongoDB + Resend (email)
- **Frontend**: React 19 + Tailwind CSS + Chart.js
- **Auth**: JWT (httpOnly cookies) + bcrypt + password reset flow
- **Theme**: Dark theme (#0a0a0f base) with colorful gradient accents

## Implemented (April 16, 2026)
1. ✅ Dark theme UI (matching HT Studio reference)
2. ✅ 3D login page with floating shapes, perspective grid, glowing effects
3. ✅ JWT auth with 3 roles (Admin/Manager/Employee)
4. ✅ Reports & Analytics with charts + CSV export
5. ✅ Settings page (company name, notification email, categories, auto-assign)
6. ✅ Password reset flow (forgot password → email → reset)
7. ✅ Email notifications on ticket creation (to rushikeshpawar.it.pune@gmail.com)
8. ✅ User Management (admin only)
9. ✅ TR Varday Systems asset management
10. ✅ Brute force protection
11. ✅ Responsive design

## Backlog
- P1: Export assets to CSV
- P2: Audit logs
- P3: Real-time notifications via WebSocket
