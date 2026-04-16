#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class RBACAPITester:
    def __init__(self, base_url="https://claude-analytics-1.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.admin_session = requests.Session()
        self.manager_session = requests.Session()
        self.employee_session = requests.Session()
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, session=None, description=""):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        # Use provided session or default session
        if session is None:
            session = requests.Session()

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        if description:
            print(f"   Description: {description}")
        
        try:
            if method == 'GET':
                response = session.get(url, headers=headers)
            elif method == 'POST':
                response = session.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = session.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = session.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json().get('detail', 'No detail')
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "endpoint": endpoint
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e),
                "endpoint": endpoint
            })
            return False, {}

    def test_login(self, email, password, role, session):
        """Test login and store session cookies"""
        success, response = self.run_test(
            f"Login as {role}",
            "POST",
            "auth/login",
            200,
            data={"email": email, "password": password},
            session=session,
            description=f"Login with {email}"
        )
        if success:
            return response
        return None

    def test_auth_endpoints(self):
        """Test all authentication endpoints"""
        print("\n" + "="*50)
        print("TESTING AUTHENTICATION ENDPOINTS")
        print("="*50)

        # Test admin login
        admin_user = self.test_login("admin@company.com", "admin123", "admin", self.admin_session)
        if admin_user and admin_user.get('role') == 'admin':
            print("✅ Admin login successful")
        else:
            print("❌ Admin login failed")
            return False

        # Test manager login
        manager_user = self.test_login("manager@company.com", "manager123", "manager", self.manager_session)
        if manager_user and manager_user.get('role') == 'manager':
            print("✅ Manager login successful")
        else:
            print("❌ Manager login failed")
            return False

        # Test employee login
        employee_user = self.test_login("employee@company.com", "employee123", "employee", self.employee_session)
        if employee_user and employee_user.get('role') == 'employee':
            print("✅ Employee login successful")
        else:
            print("❌ Employee login failed")
            return False

        # Test invalid login
        self.run_test(
            "Invalid login",
            "POST",
            "auth/login",
            401,
            data={"email": "invalid@test.com", "password": "wrong"},
            description="Should fail with invalid credentials"
        )

        return True

    def test_user_management_endpoints(self):
        """Test user management endpoints with RBAC"""
        print("\n" + "="*50)
        print("TESTING USER MANAGEMENT ENDPOINTS")
        print("="*50)

        # Test admin can access users
        self.run_test(
            "Admin access users",
            "GET",
            "users",
            200,
            session=self.admin_session,
            description="Admin should be able to view all users"
        )

        # Test manager cannot access users
        self.run_test(
            "Manager access users (should fail)",
            "GET",
            "users",
            403,
            session=self.manager_session,
            description="Manager should not be able to view users"
        )

        # Test employee cannot access users
        self.run_test(
            "Employee access users (should fail)",
            "GET",
            "users",
            403,
            session=self.employee_session,
            description="Employee should not be able to view users"
        )

    def test_tickets_endpoints(self):
        """Test tickets endpoints with RBAC"""
        print("\n" + "="*50)
        print("TESTING TICKETS ENDPOINTS")
        print("="*50)

        # Test all roles can view tickets
        self.run_test(
            "Admin view tickets",
            "GET",
            "tickets",
            200,
            session=self.admin_session,
            description="Admin should see all tickets"
        )

        self.run_test(
            "Manager view tickets",
            "GET",
            "tickets",
            200,
            session=self.manager_session,
            description="Manager should see all tickets"
        )

        self.run_test(
            "Employee view tickets",
            "GET",
            "tickets",
            200,
            session=self.employee_session,
            description="Employee should see own tickets only"
        )

        # Test ticket creation
        ticket_data = {
            "employee": "Test Employee",
            "category": "System Issue",
            "priority": "high",
            "description": "Test ticket creation"
        }

        success, ticket = self.run_test(
            "Create ticket",
            "POST",
            "tickets",
            201,
            data=ticket_data,
            session=self.admin_session,
            description="All roles should be able to create tickets"
        )

        if success and ticket.get('ticket_id'):
            ticket_id = ticket['ticket_id']
            
            # Test admin can update tickets
            self.run_test(
                "Admin update ticket",
                "PUT",
                f"tickets/{ticket_id}",
                200,
                data={"status": "closed"},
                session=self.admin_session,
                description="Admin should be able to update tickets"
            )

            # Test manager can update tickets
            self.run_test(
                "Manager update ticket",
                "PUT",
                f"tickets/{ticket_id}",
                200,
                data={"status": "pending"},
                session=self.manager_session,
                description="Manager should be able to update tickets"
            )

            # Test employee cannot update tickets
            self.run_test(
                "Employee update ticket (should fail)",
                "PUT",
                f"tickets/{ticket_id}",
                403,
                data={"status": "closed"},
                session=self.employee_session,
                description="Employee should not be able to update tickets"
            )

    def test_assets_endpoints(self):
        """Test assets endpoints with RBAC"""
        print("\n" + "="*50)
        print("TESTING ASSETS ENDPOINTS")
        print("="*50)

        # Test all roles can view assets
        self.run_test(
            "Admin view assets",
            "GET",
            "assets",
            200,
            session=self.admin_session,
            description="Admin should see all assets"
        )

        self.run_test(
            "Manager view assets",
            "GET",
            "assets",
            200,
            session=self.manager_session,
            description="Manager should see all assets (read-only)"
        )

        self.run_test(
            "Employee view assets",
            "GET",
            "assets",
            200,
            session=self.employee_session,
            description="Employee should see all assets (read-only)"
        )

        # Test asset creation (admin only)
        asset_data = {
            "employeeName": "Test User",
            "serialNumber": "TEST-001",
            "model": "Test Laptop",
            "ram": "16GB"
        }

        success, asset = self.run_test(
            "Admin create asset",
            "POST",
            "assets",
            201,
            data=asset_data,
            session=self.admin_session,
            description="Only admin should be able to create assets"
        )

        # Test manager cannot create assets
        self.run_test(
            "Manager create asset (should fail)",
            "POST",
            "assets",
            403,
            data=asset_data,
            session=self.manager_session,
            description="Manager should not be able to create assets"
        )

        # Test employee cannot create assets
        self.run_test(
            "Employee create asset (should fail)",
            "POST",
            "assets",
            403,
            data=asset_data,
            session=self.employee_session,
            description="Employee should not be able to create assets"
        )

        if success and asset.get('id'):
            asset_id = asset['id']
            
            # Test admin can update assets
            self.run_test(
                "Admin update asset",
                "PUT",
                f"assets/{asset_id}",
                200,
                data={"status": "Inactive"},
                session=self.admin_session,
                description="Admin should be able to update assets"
            )

            # Test manager cannot update assets
            self.run_test(
                "Manager update asset (should fail)",
                "PUT",
                f"assets/{asset_id}",
                403,
                data={"status": "Inactive"},
                session=self.manager_session,
                description="Manager should not be able to update assets"
            )

            # Test admin can delete assets
            self.run_test(
                "Admin delete asset",
                "DELETE",
                f"assets/{asset_id}",
                200,
                session=self.admin_session,
                description="Admin should be able to delete assets"
            )

    def test_stats_endpoints(self):
        """Test dashboard stats endpoints"""
        print("\n" + "="*50)
        print("TESTING DASHBOARD STATS ENDPOINTS")
        print("="*50)

        # Test all roles can view stats
        self.run_test(
            "Admin view stats",
            "GET",
            "stats",
            200,
            session=self.admin_session,
            description="Admin should see all stats"
        )

        self.run_test(
            "Manager view stats",
            "GET",
            "stats",
            200,
            session=self.manager_session,
            description="Manager should see all stats"
        )

        self.run_test(
            "Employee view stats",
            "GET",
            "stats",
            200,
            session=self.employee_session,
            description="Employee should see own stats only"
        )

    def test_brute_force_protection(self):
        """Test brute force protection"""
        print("\n" + "="*50)
        print("TESTING BRUTE FORCE PROTECTION")
        print("="*50)

        # Try multiple failed logins
        brute_session = requests.Session()
        for i in range(6):
            expected_status = 401 if i < 5 else 429
            self.run_test(
                f"Failed login attempt {i+1}",
                "POST",
                "auth/login",
                expected_status,
                data={"email": "test@brute.com", "password": "wrong"},
                session=brute_session,
                description=f"Attempt {i+1} - should be locked after 5 attempts"
            )

    def run_all_tests(self):
        """Run all tests"""
        print("🚀 Starting RBAC API Testing...")
        print(f"Testing against: {self.base_url}")
        
        # Test authentication first
        if not self.test_auth_endpoints():
            print("❌ Authentication tests failed, stopping...")
            return False

        # Test all endpoints
        self.test_user_management_endpoints()
        self.test_tickets_endpoints()
        self.test_assets_endpoints()
        self.test_stats_endpoints()
        self.test_brute_force_protection()

        # Print summary
        print("\n" + "="*50)
        print("TEST SUMMARY")
        print("="*50)
        print(f"📊 Tests passed: {self.tests_passed}/{self.tests_run}")
        print(f"📊 Success rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.failed_tests:
            print(f"\n❌ Failed tests ({len(self.failed_tests)}):")
            for test in self.failed_tests:
                error_msg = test.get('error', f"Expected {test.get('expected')}, got {test.get('actual')}")
                print(f"   - {test['test']}: {error_msg}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = RBACAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())