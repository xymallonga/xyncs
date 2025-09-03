#!/usr/bin/env python3
"""
Backend API Tests for B737NG Fuel Calculator
Tests all API endpoints including aircraft data, flight plans, and error handling
"""

import requests
import json
import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment variables
load_dotenv(Path(__file__).parent / 'frontend' / '.env')

# Get backend URL from environment
BACKEND_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', 'https://b737fuelapp.preview.emergentagent.com')
API_BASE_URL = f"{BACKEND_URL}/api"

print(f"Testing B737NG Fuel Calculator API at: {API_BASE_URL}")
print("=" * 60)

def test_api_health():
    """Test 1: Basic API Health Check"""
    print("\n1. Testing API Health Check (GET /api/)")
    try:
        response = requests.get(f"{API_BASE_URL}/")
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"   Response: {data}")
            
            if "B737NG Fuel Calculator" in data.get("message", ""):
                print("   ✅ API Health Check PASSED - Correct message returned")
                return True
            else:
                print("   ❌ API Health Check FAILED - Incorrect message")
                return False
        else:
            print(f"   ❌ API Health Check FAILED - Status code: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ API Health Check FAILED - Error: {str(e)}")
        return False

def test_get_all_aircraft():
    """Test 2: Enhanced Aircraft Data with basic_weight and basic_index"""
    print("\n2. Testing Enhanced Aircraft Data (GET /api/aircraft)")
    try:
        response = requests.get(f"{API_BASE_URL}/aircraft")
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            aircraft_list = response.json()
            print(f"   Number of aircraft returned: {len(aircraft_list)}")
            
            # Check if we have exactly 8 aircraft (7 specified + B-KJG)
            if len(aircraft_list) != 8:
                print(f"   ❌ FAILED - Expected 8 aircraft, got {len(aircraft_list)}")
                return False
            
            # Check aircraft IDs B-KJA through B-KJH
            expected_ids = [f"B-KJ{chr(65+i)}" for i in range(8)]  # B-KJA to B-KJH
            actual_ids = [aircraft['id'] for aircraft in aircraft_list]
            
            print(f"   Expected IDs: {expected_ids}")
            print(f"   Actual IDs: {actual_ids}")
            
            if set(expected_ids) == set(actual_ids):
                print("   ✅ Aircraft Data PASSED - All 8 B737NG aircraft present")
                
                # Check enhanced aircraft structure with basic_weight and basic_index
                sample_aircraft = aircraft_list[0]
                required_fields = ['id', 'name', 'max_ramp_weight', 'max_takeoff_weight', 
                                 'max_landing_weight', 'max_zero_fuel_weight', 'basic_weight', 'basic_index']
                
                if all(field in sample_aircraft for field in required_fields):
                    print("   ✅ Enhanced Aircraft structure PASSED - All required fields including basic_weight and basic_index present")
                    
                    # Verify specific aircraft data as per requirements
                    expected_data = {
                        "B-KJA": {"basic_weight": 41132, "basic_index": 50.55},
                        "B-KJB": {"basic_weight": 41317, "basic_index": 50.20},
                        "B-KJC": {"basic_weight": 41042, "basic_index": 49.10},
                        "B-KJD": {"basic_weight": 41103, "basic_index": 51.08},
                        "B-KJE": {"basic_weight": 41402, "basic_index": 49.12},
                        "B-KJF": {"basic_weight": 41472, "basic_index": 48.31},
                        "B-KJH": {"basic_weight": 41078, "basic_index": 47.48}
                    }
                    
                    all_data_correct = True
                    for aircraft in aircraft_list:
                        aircraft_id = aircraft['id']
                        if aircraft_id in expected_data:
                            expected = expected_data[aircraft_id]
                            if (aircraft['basic_weight'] != expected['basic_weight'] or 
                                aircraft['basic_index'] != expected['basic_index']):
                                print(f"   ❌ Aircraft {aircraft_id} data mismatch - Expected: {expected}, Got: basic_weight={aircraft['basic_weight']}, basic_index={aircraft['basic_index']}")
                                all_data_correct = False
                            else:
                                print(f"   ✅ Aircraft {aircraft_id} data correct - basic_weight: {aircraft['basic_weight']} kg, basic_index: {aircraft['basic_index']}")
                    
                    if all_data_correct:
                        print("   ✅ Enhanced Aircraft Data PASSED - All basic_weight and basic_index values are correct")
                        return True
                    else:
                        print("   ❌ Enhanced Aircraft Data FAILED - Some basic_weight/basic_index values are incorrect")
                        return False
                else:
                    print("   ❌ Enhanced Aircraft structure FAILED - Missing required fields (basic_weight or basic_index)")
                    return False
            else:
                print("   ❌ Aircraft Data FAILED - Incorrect aircraft IDs")
                return False
        else:
            print(f"   ❌ Get All Aircraft FAILED - Status code: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ Get All Aircraft FAILED - Error: {str(e)}")
        return False

def test_get_specific_aircraft():
    """Test 3: Get Specific Aircraft by ID"""
    print("\n3. Testing Get Specific Aircraft (GET /api/aircraft/B-KJA)")
    try:
        response = requests.get(f"{API_BASE_URL}/aircraft/B-KJA")
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            aircraft = response.json()
            print(f"   Aircraft returned: {aircraft['id']} - {aircraft['name']}")
            
            if aircraft['id'] == 'B-KJA':
                print("   ✅ Get Specific Aircraft PASSED - Correct aircraft returned")
                return True
            else:
                print("   ❌ Get Specific Aircraft FAILED - Wrong aircraft returned")
                return False
        else:
            print(f"   ❌ Get Specific Aircraft FAILED - Status code: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ Get Specific Aircraft FAILED - Error: {str(e)}")
        return False

def test_create_flight_plan():
    """Test 4: Enhanced Flight Plan Creation with all new fields"""
    print("\n4. Testing Enhanced Flight Plan Creation (POST /api/flight-plans)")
    
    # Enhanced flight plan data with all new fields
    flight_plan_data = {
        "aircraftId": "B-KJA",
        "from": "ZBAA",  # Beijing Capital International Airport
        "to": "ZSPD",    # Shanghai Pudong International Airport
        "date": "2025-01-15",
        "flightPlanNumber": "CA1234",
        "departureTime": "08:30",
        "arrivalTime": "10:45",
        "crewMembers": ["Captain John Smith", "First Officer Jane Doe", "Flight Engineer Bob Wilson"],
        # Enhanced fields for fuel calculations
        "zfw": "55000",  # Zero Fuel Weight in kg
        "burnOutFuel": "12.5",  # Burn out fuel in tons
        "distanceAirGrnd": "1200",  # Distance in nautical miles
        "alternateDestFuel": "2.5",  # Alternate destination fuel in tons
        "cruisingLevel": "FL370",  # Cruising flight level
        "flightTime": "02:15",  # Flight time in hours:minutes
        "returnSectorBurnout": "11.8",  # Return sector burnout in tons
        "extraFuel": "1.5"  # Extra fuel in tons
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
            print(f"   Route: {created_plan['from_airport']} → {created_plan['to_airport']}")
            
            # Verify all enhanced fields are correctly saved
            enhanced_fields_check = (
                created_plan['aircraft_id'] == flight_plan_data['aircraftId'] and
                created_plan['from_airport'] == flight_plan_data['from'] and
                created_plan['to_airport'] == flight_plan_data['to'] and
                created_plan['zfw'] == flight_plan_data['zfw'] and
                created_plan['burn_out_fuel'] == flight_plan_data['burnOutFuel'] and
                created_plan['distance_air_grnd'] == flight_plan_data['distanceAirGrnd'] and
                created_plan['alternate_dest_fuel'] == flight_plan_data['alternateDestFuel'] and
                created_plan['cruising_level'] == flight_plan_data['cruisingLevel'] and
                created_plan['flight_time'] == flight_plan_data['flightTime'] and
                created_plan['return_sector_burnout'] == flight_plan_data['returnSectorBurnout'] and
                created_plan['extra_fuel'] == flight_plan_data['extraFuel']
            )
            
            if enhanced_fields_check:
                print("   ✅ Enhanced Flight Plan Fields PASSED - All new fields saved correctly")
                
                # Check if fuel calculations are present
                if 'fuel_calculations' in created_plan and created_plan['fuel_calculations']:
                    fuel_calc = created_plan['fuel_calculations']
                    print(f"   ✅ Fuel Calculations Present:")
                    print(f"      Max Fuel: {fuel_calc.get('max_fuel', 'N/A')} tons")
                    print(f"      Fuel Allowed: {fuel_calc.get('fuel_allowed', 'N/A')} tons")
                    print(f"      Fuel Required: {fuel_calc.get('fuel_required', 'N/A')} tons")
                    print(f"      Ideal Fuel: {fuel_calc.get('ideal_fuel', 'N/A')} tons")
                    print(f"      Final Fuel: {fuel_calc.get('final_fuel', 'N/A')} tons")
                    
                    # Verify calculations are reasonable (not zero or error)
                    required_calc_fields = ['max_fuel', 'fuel_allowed', 'fuel_required', 'ideal_fuel', 'final_fuel']
                    if all(field in fuel_calc and fuel_calc[field] > 0 for field in required_calc_fields):
                        print("   ✅ Fuel Calculations PASSED - All calculations computed successfully")
                        return True, created_plan['id']
                    else:
                        print("   ❌ Fuel Calculations FAILED - Some calculations missing or zero")
                        return False, None
                else:
                    print("   ❌ Fuel Calculations MISSING - No fuel calculations in response")
                    return False, None
            else:
                print("   ❌ Enhanced Flight Plan FAILED - Enhanced fields data mismatch")
                return False, None
        else:
            print(f"   ❌ Create Enhanced Flight Plan FAILED - Status code: {response.status_code}")
            if response.text:
                print(f"   Error details: {response.text}")
            return False, None
            
    except Exception as e:
        print(f"   ❌ Create Enhanced Flight Plan FAILED - Error: {str(e)}")
        return False, None

def test_get_flight_plans():
    """Test 5: Get All Flight Plans"""
    print("\n5. Testing Get All Flight Plans (GET /api/flight-plans)")
    try:
        response = requests.get(f"{API_BASE_URL}/flight-plans")
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            flight_plans = response.json()
            print(f"   Number of flight plans: {len(flight_plans)}")
            
            if len(flight_plans) > 0:
                sample_plan = flight_plans[0]
                print(f"   Sample plan: {sample_plan['flight_plan_number']} ({sample_plan['from_airport']} → {sample_plan['to_airport']})")
                print("   ✅ Get Flight Plans PASSED - Flight plans retrieved successfully")
                return True
            else:
                print("   ⚠️  Get Flight Plans - No flight plans found (this may be expected)")
                return True
        else:
            print(f"   ❌ Get Flight Plans FAILED - Status code: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ Get Flight Plans FAILED - Error: {str(e)}")
        return False

def test_error_handling():
    """Test 6: Error Handling"""
    print("\n6. Testing Error Handling")
    
    # Test 6a: Invalid Aircraft ID
    print("\n   6a. Testing Invalid Aircraft ID (GET /api/aircraft/INVALID)")
    try:
        response = requests.get(f"{API_BASE_URL}/aircraft/INVALID")
        print(f"      Status Code: {response.status_code}")
        
        if response.status_code == 404:
            print("      ✅ Invalid Aircraft ID PASSED - Correct 404 error returned")
            error_test_1 = True
        else:
            print(f"      ❌ Invalid Aircraft ID FAILED - Expected 404, got {response.status_code}")
            error_test_1 = False
    except Exception as e:
        print(f"      ❌ Invalid Aircraft ID FAILED - Error: {str(e)}")
        error_test_1 = False
    
    # Test 6b: Missing Required Fields in Flight Plan
    print("\n   6b. Testing Missing Required Fields in Flight Plan")
    incomplete_data = {
        "aircraftId": "B-KJA",
        # Missing required fields like 'from', 'to', etc.
    }
    
    try:
        response = requests.post(
            f"{API_BASE_URL}/flight-plans",
            json=incomplete_data,
            headers={"Content-Type": "application/json"}
        )
        print(f"      Status Code: {response.status_code}")
        
        if response.status_code == 422:  # FastAPI validation error
            print("      ✅ Missing Fields PASSED - Correct validation error returned")
            error_test_2 = True
        else:
            print(f"      ❌ Missing Fields FAILED - Expected 422, got {response.status_code}")
            error_test_2 = False
    except Exception as e:
        print(f"      ❌ Missing Fields FAILED - Error: {str(e)}")
        error_test_2 = False
    
    # Test 6c: Invalid Aircraft ID in Flight Plan
    print("\n   6c. Testing Invalid Aircraft ID in Flight Plan")
    invalid_aircraft_data = {
        "aircraftId": "INVALID-AIRCRAFT",
        "from": "ZBAA",
        "to": "ZSPD",
        "date": "2025-01-15",
        "flightPlanNumber": "CA1234",
        "departureTime": "08:30",
        "arrivalTime": "10:45",
        "crewMembers": ["Captain John Smith"],
        "burnOutFuel": "12500"
    }
    
    try:
        response = requests.post(
            f"{API_BASE_URL}/flight-plans",
            json=invalid_aircraft_data,
            headers={"Content-Type": "application/json"}
        )
        print(f"      Status Code: {response.status_code}")
        
        if response.status_code == 400:
            print("      ✅ Invalid Aircraft in Flight Plan PASSED - Correct error returned")
            error_test_3 = True
        else:
            print(f"      ❌ Invalid Aircraft in Flight Plan FAILED - Expected 400, got {response.status_code}")
            error_test_3 = False
    except Exception as e:
        print(f"      ❌ Invalid Aircraft in Flight Plan FAILED - Error: {str(e)}")
        error_test_3 = False
    
    return error_test_1 and error_test_2 and error_test_3

def run_all_tests():
    """Run all backend API tests"""
    print("Starting B737NG Fuel Calculator Backend API Tests")
    print("=" * 60)
    
    test_results = []
    
    # Run all tests
    test_results.append(("API Health Check", test_api_health()))
    test_results.append(("Get All Aircraft", test_get_all_aircraft()))
    test_results.append(("Get Specific Aircraft", test_get_specific_aircraft()))
    
    flight_plan_success, flight_plan_id = test_create_flight_plan()
    test_results.append(("Create Flight Plan", flight_plan_success))
    
    test_results.append(("Get Flight Plans", test_get_flight_plans()))
    test_results.append(("Error Handling", test_error_handling()))
    
    # Print summary
    print("\n" + "=" * 60)
    print("TEST SUMMARY")
    print("=" * 60)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name:<25} {status}")
        if result:
            passed += 1
    
    print(f"\nOverall Result: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 ALL TESTS PASSED - B737NG Fuel Calculator API is working correctly!")
        return True
    else:
        print("⚠️  SOME TESTS FAILED - Please check the issues above")
        return False

if __name__ == "__main__":
    success = run_all_tests()
    exit(0 if success else 1)