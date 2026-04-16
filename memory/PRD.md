# IT TaskForce - PRD

## Problem Statement
IT Ticketing System dashboard with login, ticket management, asset tracking, and role-based access control.

## Architecture
- **Backend**: FastAPI + MongoDB (Motor async driver)
- **Frontend**: React 19 + Tailwind CSS + Chart.js
- **Auth**: JWT tokens (httpOnly cookies) + bcrypt password hashing
- **Database**: MongoDB with users, tickets, assets, login_attempts collections

## User Personas
| Role | Access |
|------|--------|
| Admin | Full access: Dashboard, Tickets (CRUD all), TR Varday Systems (CRUD), Reports, User Management |
| Manager | Dashboard (all stats), Tickets (view/edit all), TR Varday Systems (view only), Reports |
| Employee | Dashboard (own stats only), Tickets (create/view own only) |

## Core Requirements
- Login with email/password
- Role-based sidebar navigation
- Ticket management (create, view, edit status)
- Asset management (TR Varday Systems)
- Dashboard with stats and charts
- User management (admin only)
- Instant logout

## What's Been Implemented (April 16, 2026)
1. ✅ JWT authentication with httpOnly cookies
2. ✅ 3 user roles (Admin, Manager, Employee) with full RBAC
3. ✅ Pre-seeded users (admin, manager, employee)
4. ✅ Dashboard with real-time stats from MongoDB
5. ✅ Bar chart + Doughnut chart (Chart.js)
6. ✅ Ticket CRUD with role-based permissions
7. ✅ Asset management (TR Varday Systems) with role-based access
8. ✅ User Management page (admin only)
9. ✅ Brute force protection on login
10. ✅ Responsive design with mobile sidebar
11. ✅ Custom IT TaskForce shield logo (SVG)
12. ✅ Instant logout without confirmation

## Backlog
- P1: Export assets/tickets to CSV/Excel
- P1: Email notifications for ticket updates
- P2: Detailed Reports & Analytics page
- P2: Settings page with system configuration
- P2: Password reset functionality
- P3: Audit logs for admin actions
