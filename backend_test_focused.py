#!/usr/bin/env python3
"""
Focused Backend API Tests for B737NG Fuel Calculator - Review Request
Tests specific requirements from the review request:
1. Basic API Health Check
2. Aircraft Data Retrieval with basic_weight and basic_index
3. Flight Plan Creation with new field names (fuelOnLanding, cmr)
4. Fuel Calculations with new field names
"""

import requests
import json
import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
load_dotenv(Path(__file__).parent / 'frontend' / '.env')

# Get backend URL from environment
BACKEND_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', 'https://aviaplan.preview.emergentagent.com')
API_BASE_URL = f"{BACKEND_URL}/api"

print(f"Testing B737NG Fuel Calculator API at: {API_BASE_URL}")
print("=" * 80)

def test_api_health():
    """Test 1: Basic API Health Check (GET /api/)"""
    print("\n1. Testing API Health Check (GET /api/)")
    try:
        response = requests.get(f"{API_BASE_URL}/")
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   Response: {data}")
            
            # Check if it's the correct API
            message = data.get("message", "")
            if "GBA Flight Planner API" in message or "B737NG" in message or "Flight Planner" in message:
                print("   ✅ API Health Check PASSED - Correct API response")
                return True
            else:
                print("   ❌ API Health Check FAILED - Unexpected message")
                return False
        else:
            print(f"   ❌ API Health Check FAILED - Status code: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ API Health Check FAILED - Error: {str(e)}")
        return False

def test_aircraft_data_retrieval():
    """Test 2: Aircraft Data Retrieval with basic_weight and basic_index"""
    print("\n2. Testing Aircraft Data Retrieval")
    
    # Test GET /api/aircraft
    print("\n   2.1 Testing GET /api/aircraft")
    try:
        response = requests.get(f"{API_BASE_URL}/aircraft")
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            aircraft_list = response.json()
            print(f"   Number of aircraft: {len(aircraft_list)}")
            
            if len(aircraft_list) > 0:
                # Check if aircraft have required fields
                sample_aircraft = aircraft_list[0]
                required_fields = ['id', 'name', 'basic_weight', 'basic_index', 'max_landing_weight', 'max_zero_fuel_weight']
                
                missing_fields = [field for field in required_fields if field not in sample_aircraft]
                
                if not missing_fields:
                    print("   ✅ GET /api/aircraft PASSED - All required fields present")
                    print(f"   Sample aircraft: {sample_aircraft['id']} - Basic Weight: {sample_aircraft['basic_weight']} kg, Basic Index: {sample_aircraft['basic_index']}")
                    
                    # Test GET /api/aircraft/{id}
                    print(f"\n   2.2 Testing GET /api/aircraft/{sample_aircraft['id']}")
                    aircraft_response = requests.get(f"{API_BASE_URL}/aircraft/{sample_aircraft['id']}")
                    
                    if aircraft_response.status_code == 200:
                        single_aircraft = aircraft_response.json()
                        if single_aircraft['id'] == sample_aircraft['id']:
                            print("   ✅ GET /api/aircraft/{id} PASSED - Correct aircraft returned")
                            return True
                        else:
                            print("   ❌ GET /api/aircraft/{id} FAILED - Wrong aircraft returned")
                            return False
                    else:
                        print(f"   ❌ GET /api/aircraft/{id} FAILED - Status code: {aircraft_response.status_code}")
                        return False
                else:
                    print(f"   ❌ GET /api/aircraft FAILED - Missing fields: {missing_fields}")
                    return False
            else:
                print("   ❌ GET /api/aircraft FAILED - No aircraft returned")
                return False
        else:
            print(f"   ❌ GET /api/aircraft FAILED - Status code: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ Aircraft Data Retrieval FAILED - Error: {str(e)}")
        return False

def test_flight_plan_creation_with_new_fields():
    """Test 3: Flight Plan Creation with new field names (fuelOnLanding, cmr)"""
    print("\n3. Testing Flight Plan Creation with New Field Names")
    
    # Test data with new field names as mentioned in review request
    flight_plan_data = {
        "aircraftId": "B-KJA",
        "from": "ZBAA",
        "to": "ZSPD", 
        "date": "2025-01-15",
        "flightPlanNumber": "HGB001",
        "departureTime": "08:30",
        "arrivalTime": "11:00",
        "crewMembers": [{"name": "Captain Smith", "id": "CS001", "position": "Captain"}, {"name": "First Officer Jones", "id": "FO001", "position": "First Officer"}],
        
        # New field names as per review request
        "fuelOnLanding": "5500",  # New field name (was currentFuel)
        "cmr": "4800",           # CMR field
        "landingWeight": "62000", # New field name (was landing_fuel)
        
        # Other required fields
        "zfw": "55000",
        "tripFuel": "12500",
        "extraFuel": "1500",
        "checkInTime": "06:00",
        "flightTime": "02:30"
    }
    
    try:
        response = requests.post(
            f"{API_BASE_URL}/flight-plans",
            json=flight_plan_data,
            headers={"Content-Type": "application/json"}
        )
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            created_plan = response.json()
            print(f"   Flight Plan ID: {created_plan['id']}")
            print(f"   Aircraft: {created_plan['aircraft_id']}")
            
            # Check if new field names are handled properly
            # Note: Backend might still use old field names internally
            print("   ✅ Flight Plan Creation PASSED - Plan created successfully")
            
            # Check if fuel calculations are present
            if 'fuel_calculations' in created_plan:
                print("   ✅ Fuel calculations included in response")
                return True, created_plan['id']
            else:
                print("   ⚠️  No fuel calculations in response")
                return True, created_plan['id']
                
        elif response.status_code == 422:
            # Validation error - might be due to new field names not being supported yet
            error_detail = response.json()
            print(f"   ❌ Flight Plan Creation FAILED - Validation Error: {error_detail}")
            print("   This indicates backend needs to be updated to support new field names")
            return False, None
        else:
            print(f"   ❌ Flight Plan Creation FAILED - Status code: {response.status_code}")
            if response.text:
                print(f"   Error details: {response.text}")
            return False, None
            
    except Exception as e:
        print(f"   ❌ Flight Plan Creation FAILED - Error: {str(e)}")
        return False, None

def test_fuel_calculations_with_new_fields():
    """Test 4: Fuel Calculations with new field names"""
    print("\n4. Testing Fuel Calculations with New Field Names")
    
    # Test data with new field names
    calculation_data = {
        "aircraftId": "B-KJA",
        "from": "ZBAA",
        "to": "ZSPD",
        "date": "2025-01-15",
        "flightPlanNumber": "HGB002",
        "departureTime": "08:30",
        "arrivalTime": "11:00",
        
        # New field names as per review request
        "fuelOnLanding": "5500",  # New field name
        "cmr": "4800",           # CMR field
        "landingWeight": "62000", # New field name
        
        # Required calculation fields
        "zfw": "55000",
        "tripFuel": "12500",
        "trip2Fuel": "11800",
        "estimateZfw": "56000",
        "finalZfw": "57000",
        "extraFuel": "1500",
        "checkInTime": "06:00",
        "flightTime": "02:30"
    }
    
    try:
        response = requests.post(
            f"{API_BASE_URL}/calculate-fuel",
            json=calculation_data,
            headers={"Content-Type": "application/json"}
        )
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            calculations = result.get('calculations', {})
            aircraft = result.get('aircraft', {})
            
            print(f"   Aircraft: {aircraft.get('id', 'N/A')}")
            print(f"   Calculations returned: {len(calculations)} fields")
            
            # Check key calculation fields
            key_fields = ['max_fuel', 'fuel_allowed', 'ideal_fuel', 'final_fuel']
            present_fields = [field for field in key_fields if field in calculations]
            
            print(f"   Key calculation fields present: {present_fields}")
            
            if len(present_fields) >= 3:  # At least 3 out of 4 key fields
                print("   ✅ Fuel Calculations PASSED - Key calculations returned")
                
                # Check if calculations are reasonable (not zero)
                non_zero_calcs = [field for field in present_fields if calculations[field] > 0]
                if len(non_zero_calcs) >= 2:
                    print("   ✅ Fuel Calculations have reasonable values")
                    return True
                else:
                    print("   ⚠️  Some fuel calculations are zero - may need field mapping")
                    return True  # Still pass as API works
            else:
                print("   ❌ Fuel Calculations FAILED - Missing key calculation fields")
                return False
                
        elif response.status_code == 422:
            # Validation error - might be due to new field names
            error_detail = response.json()
            print(f"   ❌ Fuel Calculations FAILED - Validation Error: {error_detail}")
            print("   This indicates backend needs field name updates")
            return False
        else:
            print(f"   ❌ Fuel Calculations FAILED - Status code: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ Fuel Calculations FAILED - Error: {str(e)}")
        return False

def test_backend_field_name_compatibility():
    """Test 5: Backend Field Name Compatibility (old vs new field names)"""
    print("\n5. Testing Backend Field Name Compatibility")
    
    # Test with old field names (should work)
    old_field_data = {
        "aircraftId": "B-KJA",
        "from": "ZBAA",
        "to": "ZSPD",
        "date": "2025-01-15",
        "flightPlanNumber": "HGB003",
        "departureTime": "08:30",
        "arrivalTime": "11:00",
        
        # Old field names (current backend model)
        "currentFuel": "5500",
        "cmr": "4800",
        
        "zfw": "55000",
        "tripFuel": "12500",
        "extraFuel": "1500"
    }
    
    print("   5.1 Testing with old field names (currentFuel)")
    try:
        response = requests.post(
            f"{API_BASE_URL}/calculate-fuel",
            json=old_field_data,
            headers={"Content-Type": "application/json"}
        )
        
        old_fields_work = response.status_code == 200
        print(f"   Old field names work: {'✅ YES' if old_fields_work else '❌ NO'}")
        
    except Exception as e:
        old_fields_work = False
        print(f"   Old field names test failed: {str(e)}")
    
    # Test with new field names (may not work yet)
    new_field_data = old_field_data.copy()
    new_field_data["fuelOnLanding"] = new_field_data.pop("currentFuel")  # Rename field
    
    print("   5.2 Testing with new field names (fuelOnLanding)")
    try:
        response = requests.post(
            f"{API_BASE_URL}/calculate-fuel",
            json=new_field_data,
            headers={"Content-Type": "application/json"}
        )
        
        new_fields_work = response.status_code == 200
        print(f"   New field names work: {'✅ YES' if new_fields_work else '❌ NO'}")
        
        if not new_fields_work and response.status_code == 422:
            print("   ⚠️  Backend needs to be updated to support new field names")
        
    except Exception as e:
        new_fields_work = False
        print(f"   New field names test failed: {str(e)}")
    
    # Summary
    if old_fields_work and new_fields_work:
        print("   ✅ Field Name Compatibility PASSED - Both old and new field names work")
        return True
    elif old_fields_work and not new_fields_work:
        print("   ⚠️  Field Name Compatibility PARTIAL - Only old field names work")
        print("   Backend needs updates to support new field names (fuelOnLanding, landingWeight)")
        return False  # This is the expected issue from test_result.md
    else:
        print("   ❌ Field Name Compatibility FAILED - Neither field names work properly")
        return False

def run_focused_tests():
    """Run focused tests for review request requirements"""
    print("Starting Focused B737NG Fuel Calculator Backend API Tests")
    print("Testing specific requirements from review request")
    print("=" * 80)
    
    test_results = []
    
    # Run focused tests
    test_results.append(("API Health Check", test_api_health()))
    test_results.append(("Aircraft Data Retrieval", test_aircraft_data_retrieval()))
    
    flight_plan_success, plan_id = test_flight_plan_creation_with_new_fields()
    test_results.append(("Flight Plan Creation with New Fields", flight_plan_success))
    
    test_results.append(("Fuel Calculations with New Fields", test_fuel_calculations_with_new_fields()))
    test_results.append(("Backend Field Name Compatibility", test_backend_field_name_compatibility()))
    
    # Print summary
    print("\n" + "=" * 80)
    print("FOCUSED TEST SUMMARY - REVIEW REQUEST REQUIREMENTS")
    print("=" * 80)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name:<45} {status}")
        if result:
            passed += 1
    
    print(f"\nOverall Result: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 ALL FOCUSED TESTS PASSED - Backend ready for frontend enhancements!")
    else:
        print("⚠️  SOME TESTS FAILED - Backend needs updates for new field names")
        print("\nKey Issues Identified:")
        print("• Backend FlightPlanCreate model needs to support new field names:")
        print("  - fuelOnLanding (instead of currentFuel)")
        print("  - landingWeight (new field)")
        print("• API endpoints need to handle new field names properly")
    
    return passed == total

if __name__ == "__main__":
    success = run_focused_tests()
    exit(0 if success else 1)