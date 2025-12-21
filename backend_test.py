import requests
import sys
import json
from datetime import datetime

class IRISAPITester:
    def __init__(self, base_url="http://localhost:8001"):
        self.base_url = base_url
        self.tokens = {}
        self.users = {}
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, token=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json() if response.text else {}
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:200]
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            return False, {}

    def test_login(self, email, password, role):
        """Test login and store token"""
        success, response = self.run_test(
            f"Login as {role}",
            "POST",
            "auth/login",
            200,
            data={"email": email, "password": password}
        )
        if success and 'token' in response:
            self.tokens[role] = response['token']
            self.users[role] = response
            return True
        return False

    def test_get_me(self, role):
        """Test /auth/me endpoint"""
        if role not in self.tokens:
            return False
        
        success, response = self.run_test(
            f"Get current user ({role})",
            "GET",
            "auth/me",
            200,
            token=self.tokens[role]
        )
        return success

    def test_get_stats(self, role):
        """Test /stats endpoint"""
        if role not in self.tokens:
            return False
        
        success, response = self.run_test(
            f"Get stats ({role})",
            "GET",
            "stats",
            200,
            token=self.tokens[role]
        )
        return success

    def test_get_users_admin_only(self):
        """Test /users endpoint - should work for ADMIN only"""
        # Test with ADMIN token
        if 'ADMIN' in self.tokens:
            success, response = self.run_test(
                "Get users (ADMIN)",
                "GET",
                "users",
                200,
                token=self.tokens['ADMIN']
            )
            if not success:
                return False
        
        # Test with ORG_ADMIN token - should fail
        if 'ORG_ADMIN' in self.tokens:
            success, _ = self.run_test(
                "Get users (ORG_ADMIN - should fail)",
                "GET",
                "users",
                403,
                token=self.tokens['ORG_ADMIN']
            )
            if not success:
                return False
        
        # Test with MEMBER token - should fail
        if 'MEMBER' in self.tokens:
            success, _ = self.run_test(
                "Get users (MEMBER - should fail)",
                "GET",
                "users",
                403,
                token=self.tokens['MEMBER']
            )
            if not success:
                return False
        
        return True

    def test_user_crud_operations(self):
        """Test user CRUD operations (ADMIN only)"""
        if 'ADMIN' not in self.tokens:
            print("❌ No ADMIN token available for CRUD tests")
            return False

        admin_token = self.tokens['ADMIN']
        
        # Create user
        test_user_data = {
            "name": "Test User",
            "email": f"test_{datetime.now().strftime('%H%M%S')}@iris.com",
            "password": "testpass123",
            "role": "MEMBER"
        }
        
        success, create_response = self.run_test(
            "Create user",
            "POST",
            "users",
            200,
            data=test_user_data,
            token=admin_token
        )
        
        if not success:
            return False
        
        user_id = create_response.get('id')
        if not user_id:
            print("❌ No user ID returned from create")
            return False
        
        # Update user
        update_data = {
            "name": "Updated Test User",
            "role": "ORG_ADMIN"
        }
        
        success, _ = self.run_test(
            "Update user",
            "PUT",
            f"users/{user_id}",
            200,
            data=update_data,
            token=admin_token
        )
        
        if not success:
            return False
        
        # Delete user
        success, _ = self.run_test(
            "Delete user",
            "DELETE",
            f"users/{user_id}",
            200,
            token=admin_token
        )
        
        return success

    def test_unauthorized_access(self):
        """Test endpoints without authentication"""
        # Test protected endpoints without token
        success, _ = self.run_test(
            "Unauthorized access to /auth/me",
            "GET",
            "auth/me",
            401
        )
        
        if not success:
            return False
        
        success, _ = self.run_test(
            "Unauthorized access to /users",
            "GET",
            "users",
            401
        )
        
        return success

def main():
    print("🚀 Starting IRIS API Testing...")
    tester = IRISAPITester()
    
    # Test credentials
    test_accounts = [
        ("admin@iris.com", "admin123", "ADMIN"),
        ("org@iris.com", "org123", "ORG_ADMIN"),
        ("member@iris.com", "member123", "MEMBER")
    ]
    
    # Test login for all roles
    print("\n📋 Testing Authentication...")
    for email, password, role in test_accounts:
        if not tester.test_login(email, password, role):
            print(f"❌ Login failed for {role}, stopping tests")
            return 1
    
    # Test /auth/me for all roles
    print("\n📋 Testing User Profile Access...")
    for role in ["ADMIN", "ORG_ADMIN", "MEMBER"]:
        if not tester.test_get_me(role):
            print(f"❌ Get me failed for {role}")
    
    # Test /stats for all roles
    print("\n📋 Testing Stats Access...")
    for role in ["ADMIN", "ORG_ADMIN", "MEMBER"]:
        if not tester.test_get_stats(role):
            print(f"❌ Get stats failed for {role}")
    
    # Test role-based access control
    print("\n📋 Testing Role-Based Access Control...")
    if not tester.test_get_users_admin_only():
        print("❌ Role-based access control test failed")
    
    # Test CRUD operations (ADMIN only)
    print("\n📋 Testing User CRUD Operations...")
    if not tester.test_user_crud_operations():
        print("❌ User CRUD operations test failed")
    
    # Test unauthorized access
    print("\n📋 Testing Unauthorized Access...")
    if not tester.test_unauthorized_access():
        print("❌ Unauthorized access test failed")
    
    # Print results
    print(f"\n📊 Test Results:")
    print(f"   Tests run: {tester.tests_run}")
    print(f"   Tests passed: {tester.tests_passed}")
    print(f"   Tests failed: {tester.tests_run - tester.tests_passed}")
    print(f"   Success rate: {(tester.tests_passed/tester.tests_run)*100:.1f}%")
    
    if tester.failed_tests:
        print(f"\n❌ Failed Tests:")
        for failure in tester.failed_tests:
            print(f"   - {failure}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())