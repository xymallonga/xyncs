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

def test_fuel_calculation_api():
    """Test 7: Fuel Calculation API (POST /api/calculate-fuel)"""
    print("\n7. Testing Fuel Calculation API (POST /api/calculate-fuel)")
    
    # Test data with realistic B737NG values
    calculation_data = {
        "aircraftId": "B-KJA",
        "from": "ZBAA",
        "to": "ZSPD", 
        "date": "2025-01-15",
        "flightPlanNumber": "CA1234",
        "departureTime": "08:30",
        "arrivalTime": "10:45",
        "crewMembers": ["Captain John Smith", "First Officer Jane Doe"],
        "zfw": "55000",  # 55 tons ZFW
        "burnOutFuel": "12.5",  # 12.5 tons burn out fuel
        "returnSectorBurnout": "11.8",  # 11.8 tons return sector
        "extraFuel": "1.5"  # 1.5 tons extra fuel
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
            
            print(f"   Aircraft: {aircraft.get('id', 'N/A')} (Basic Weight: {aircraft.get('basic_weight', 'N/A')} kg)")
            print(f"   Fuel Calculations:")
            
            # Verify all required calculation fields are present
            required_fields = ['max_fuel', 'fuel_allowed', 'fuel_required', 'ideal_fuel', 'final_fuel']
            all_fields_present = all(field in calculations for field in required_fields)
            
            if all_fields_present:
                print(f"      Max Fuel: {calculations['max_fuel']} tons")
                print(f"      Fuel Allowed: {calculations['fuel_allowed']} tons") 
                print(f"      Fuel Required: {calculations['fuel_required']} tons")
                print(f"      Ideal Fuel: {calculations['ideal_fuel']} tons")
                print(f"      Final Fuel: {calculations['final_fuel']} tons")
                
                # Verify calculations follow the expected formulas
                # For B-KJA: Max Landing Weight = 66.36 tons
                expected_max_fuel = round((66.36 - 0.3) + 12.5 + 0.5, 1)  # 78.56 tons
                expected_fuel_required = round(11.8 + 12.5 + 0.2, 1)  # 24.5 tons
                expected_ideal_fuel = round(24.5 + 1.5, 1)  # 26.0 tons
                expected_final_fuel = round(78.56 - 55.0, 1)  # 23.56 tons (Max Fuel - ZFW)
                
                print(f"   Expected vs Actual:")
                print(f"      Max Fuel: Expected ~{expected_max_fuel}, Got {calculations['max_fuel']}")
                print(f"      Fuel Required: Expected ~{expected_fuel_required}, Got {calculations['fuel_required']}")
                print(f"      Ideal Fuel: Expected ~{expected_ideal_fuel}, Got {calculations['ideal_fuel']}")
                print(f"      Final Fuel: Expected ~{expected_final_fuel}, Got {calculations['final_fuel']}")
                
                # Allow small tolerance for rounding differences
                tolerance = 0.2
                calculations_correct = (
                    abs(calculations['max_fuel'] - expected_max_fuel) <= tolerance and
                    abs(calculations['fuel_required'] - expected_fuel_required) <= tolerance and
                    abs(calculations['ideal_fuel'] - expected_ideal_fuel) <= tolerance and
                    abs(calculations['final_fuel'] - expected_final_fuel) <= tolerance
                )
                
                if calculations_correct:
                    print("   ✅ Fuel Calculation API PASSED - All calculations match expected formulas")
                    return True
                else:
                    print("   ❌ Fuel Calculation API FAILED - Calculations don't match expected formulas")
                    return False
            else:
                missing_fields = [field for field in required_fields if field not in calculations]
                print(f"   ❌ Fuel Calculation API FAILED - Missing calculation fields: {missing_fields}")
                return False
        else:
            print(f"   ❌ Fuel Calculation API FAILED - Status code: {response.status_code}")
            if response.text:
                print(f"   Error details: {response.text}")
            return False
            
    except Exception as e:
        print(f"   ❌ Fuel Calculation API FAILED - Error: {str(e)}")
        return False

def test_real_time_calculations():
    """Test 8: Real-time Calculations with Different Aircraft"""
    print("\n8. Testing Real-time Calculations with Different Aircraft")
    
    # Test with different aircraft to verify calculations adapt correctly
    test_cases = [
        {
            "aircraft": "B-KJB",
            "zfw": "52000",
            "burnOutFuel": "10.8",
            "returnSectorBurnout": "10.2",
            "extraFuel": "2.0"
        },
        {
            "aircraft": "B-KJD", 
            "zfw": "58000",
            "burnOutFuel": "14.2",
            "returnSectorBurnout": "13.5",
            "extraFuel": "1.8"
        }
    ]
    
    all_tests_passed = True
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n   8.{i} Testing with Aircraft {test_case['aircraft']}")
        
        calculation_data = {
            "aircraftId": test_case['aircraft'],
            "from": "ZBAA",
            "to": "ZSPD",
            "date": "2025-01-15", 
            "flightPlanNumber": f"CA123{i}",
            "departureTime": "08:30",
            "arrivalTime": "10:45",
            "crewMembers": ["Captain Test", "First Officer Test"],
            "zfw": test_case['zfw'],
            "burnOutFuel": test_case['burnOutFuel'],
            "returnSectorBurnout": test_case['returnSectorBurnout'],
            "extraFuel": test_case['extraFuel']
        }
        
        try:
            response = requests.post(
                f"{API_BASE_URL}/calculate-fuel",
                json=calculation_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                result = response.json()
                calculations = result.get('calculations', {})
                aircraft = result.get('aircraft', {})
                
                print(f"      Aircraft: {aircraft.get('id')} (Basic Weight: {aircraft.get('basic_weight')} kg, BI: {aircraft.get('basic_index')})")
                print(f"      Max Fuel: {calculations.get('max_fuel')} tons")
                print(f"      Final Fuel: {calculations.get('final_fuel')} tons")
                
                # Verify calculations are reasonable and not zero
                if (calculations.get('max_fuel', 0) > 0 and 
                    calculations.get('final_fuel', 0) > 0 and
                    calculations.get('fuel_required', 0) > 0):
                    print(f"      ✅ Aircraft {test_case['aircraft']} calculations PASSED")
                else:
                    print(f"      ❌ Aircraft {test_case['aircraft']} calculations FAILED - Zero or missing values")
                    all_tests_passed = False
            else:
                print(f"      ❌ Aircraft {test_case['aircraft']} FAILED - Status code: {response.status_code}")
                all_tests_passed = False
                
        except Exception as e:
            print(f"      ❌ Aircraft {test_case['aircraft']} FAILED - Error: {str(e)}")
            all_tests_passed = False
    
    if all_tests_passed:
        print("   ✅ Real-time Calculations PASSED - All aircraft calculations working correctly")
    else:
        print("   ❌ Real-time Calculations FAILED - Some aircraft calculations failed")
    
    return all_tests_passed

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
    """Run all enhanced backend API tests"""
    print("Starting Enhanced B737NG Fuel Calculator Backend API Tests")
    print("=" * 60)
    
    test_results = []
    
    # Run all tests including new enhanced features
    test_results.append(("API Health Check", test_api_health()))
    test_results.append(("Enhanced Aircraft Data", test_get_all_aircraft()))
    test_results.append(("Get Specific Aircraft", test_get_specific_aircraft()))
    
    flight_plan_success, flight_plan_id = test_create_flight_plan()
    test_results.append(("Enhanced Flight Plan Creation", flight_plan_success))
    
    test_results.append(("Get Flight Plans", test_get_flight_plans()))
    test_results.append(("Error Handling", test_error_handling()))
    test_results.append(("Fuel Calculation API", test_fuel_calculation_api()))
    test_results.append(("Real-time Calculations", test_real_time_calculations()))
    
    # Print summary
    print("\n" + "=" * 60)
    print("ENHANCED TEST SUMMARY")
    print("=" * 60)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name:<30} {status}")
        if result:
            passed += 1
    
    print(f"\nOverall Result: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 ALL ENHANCED TESTS PASSED - B737NG Fuel Calculator API with enhanced features is working correctly!")
        print("✈️  Enhanced Features Verified:")
        print("   • Aircraft data with basic_weight and basic_index")
        print("   • Flight plans with all new fuel calculation fields")
        print("   • Fuel calculation API with 4-step planning formulas")
        print("   • Real-time calculations for different aircraft")
        return True
    else:
        print("⚠️  SOME ENHANCED TESTS FAILED - Please check the issues above")
        return False

if __name__ == "__main__":
    success = run_all_tests()
    exit(0 if success else 1)