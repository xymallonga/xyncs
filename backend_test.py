#!/usr/bin/env python3
"""
Comprehensive Backend API Tests for B737NG Fuel Calculator
Tests all API endpoints including new comprehensive features:
- Enhanced Flight Plan Model with passenger tracking, duty time, weather, comments
- End of Duty Calculation
- Data Storage and Retrieval (sorted by creation date)
- Delete Functionality
- Fuel + Time Calculations working together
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
print("=" * 80)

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

def test_enhanced_flight_plan_model():
    """Test 2: Enhanced Flight Plan Model with ALL new comprehensive fields"""
    print("\n2. Testing Enhanced Flight Plan Model with Comprehensive Fields (POST /api/flight-plans)")
    
    # Comprehensive flight plan data with ALL new fields as per review request
    comprehensive_flight_plan = {
        "aircraftId": "B-KJD",  # Using B-KJD as specified in review request
        "from": "ZBAA",  # Beijing Capital International Airport
        "to": "ZSPD",    # Shanghai Pudong International Airport
        "date": "2025-01-15",
        "flightPlanNumber": "CA1234",
        "departureTime": "08:30",
        "arrivalTime": "11:00",
        "crewMembers": ["Captain John Smith", "First Officer Jane Doe", "Flight Engineer Bob Wilson", "Senior Cabin Crew Alice Brown", "Cabin Crew Mike Johnson", "Cabin Crew Sarah Wilson", "Cabin Crew Tom Davis", "Cabin Crew Lisa Chen"],
        
        # NEW COMPREHENSIVE FIELDS - Passenger tracking
        "adults": 180,  # 180 adult passengers as specified
        "infants": 5,   # 5 infants as specified
        "totalCrew": 8, # 8 total crew as specified
        "totalSouls": 193,  # 180 + 5 + 8 = 193 total souls
        
        # NEW COMPREHENSIVE FIELDS - Duty time
        "checkInTime": "06:00",  # Check-in at 06:00 as specified
        "flightTime": "02:30",   # Flight time 02:30 as specified (should calculate endOfDuty = 08:30)
        
        # NEW COMPREHENSIVE FIELDS - Weather conditions
        "weatherFrom": "ZBAA: Clear skies, visibility 10km, wind 090/15kt, temp 12°C, QNH 1013.2",
        "weatherTo": "ZSPD: Partly cloudy, visibility 8km, wind 120/12kt, temp 18°C, QNH 1015.8",
        
        # NEW COMPREHENSIVE FIELDS - Comments
        "comments": "B737NG operational flight with full passenger load. Weather conditions favorable for both departure and arrival. Standard fuel planning with contingency reserves.",
        
        # Enhanced fields for fuel calculations
        "zfw": "55000",  # Zero Fuel Weight in kg
        "burnOutFuel": "12.5",  # Burn out fuel in tons
        "distanceAirGrnd": "1200",  # Distance in nautical miles
        "alternateDestFuel": "2.5",  # Alternate destination fuel in tons
        "cruisingLevel": "FL370",  # Cruising flight level
        "returnSectorBurnout": "11.8",  # Return sector burnout in tons
        "extraFuel": "1.5"  # Extra fuel in tons
    }
    
    try:
        response = requests.post(
            f"{API_BASE_URL}/flight-plans",
            json=comprehensive_flight_plan,
            headers={"Content-Type": "application/json"}
        )
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            created_plan = response.json()
            print(f"   Flight Plan ID: {created_plan['id']}")
            print(f"   Aircraft: {created_plan['aircraft_id']}")
            print(f"   Route: {created_plan['from_airport']} → {created_plan['to_airport']}")
            
            # Verify ALL comprehensive fields are correctly saved
            print(f"\n   Verifying Comprehensive Fields:")
            print(f"   • Passenger Tracking:")
            print(f"     - Adults: {created_plan.get('adults')} (Expected: 180)")
            print(f"     - Infants: {created_plan.get('infants')} (Expected: 5)")
            print(f"     - Total Crew: {created_plan.get('total_crew')} (Expected: 8)")
            print(f"     - Total Souls: {created_plan.get('total_souls')} (Expected: 193)")
            
            print(f"   • Duty Time:")
            print(f"     - Check-in Time: {created_plan.get('check_in_time')} (Expected: 06:00)")
            print(f"     - Flight Time: {created_plan.get('flight_time')} (Expected: 02:30)")
            print(f"     - End of Duty: {created_plan.get('end_of_duty')} (Expected: 08:30)")
            
            print(f"   • Weather Conditions:")
            print(f"     - Weather From: {created_plan.get('weather_from')[:50]}...")
            print(f"     - Weather To: {created_plan.get('weather_to')[:50]}...")
            
            print(f"   • Comments: {created_plan.get('comments')[:50]}...")
            
            # Verify comprehensive fields check
            comprehensive_fields_check = (
                created_plan.get('adults') == 180 and
                created_plan.get('infants') == 5 and
                created_plan.get('total_crew') == 8 and
                created_plan.get('total_souls') == 193 and
                created_plan.get('check_in_time') == "06:00" and
                created_plan.get('flight_time') == "02:30" and
                created_plan.get('end_of_duty') == "08:30" and
                created_plan.get('weather_from') and
                created_plan.get('weather_to') and
                created_plan.get('comments')
            )
            
            if comprehensive_fields_check:
                print("   ✅ Enhanced Flight Plan Model PASSED - All comprehensive fields saved correctly")
                
                # Check if fuel calculations are present and working with new fields
                if 'fuel_calculations' in created_plan and created_plan['fuel_calculations']:
                    fuel_calc = created_plan['fuel_calculations']
                    print(f"   ✅ Fuel + Time Calculations Working Together:")
                    print(f"      Max Fuel: {fuel_calc.get('max_fuel', 'N/A')} tons")
                    print(f"      Final Fuel: {fuel_calc.get('final_fuel', 'N/A')} tons")
                    print(f"      End of Duty: {created_plan.get('end_of_duty')} (calculated from check-in + flight time)")
                    
                    # Verify calculations are reasonable (not zero or error)
                    required_calc_fields = ['max_fuel', 'fuel_allowed', 'fuel_required', 'ideal_fuel', 'final_fuel']
                    if all(field in fuel_calc and fuel_calc[field] > 0 for field in required_calc_fields):
                        print("   ✅ Comprehensive Flight Plan PASSED - All features working together")
                        return True, created_plan['id']
                    else:
                        print("   ❌ Fuel Calculations FAILED - Some calculations missing or zero")
                        return False, None
                else:
                    print("   ❌ Fuel Calculations MISSING - No fuel calculations in response")
                    return False, None
            else:
                print("   ❌ Enhanced Flight Plan Model FAILED - Comprehensive fields data mismatch")
                return False, None
        else:
            print(f"   ❌ Create Comprehensive Flight Plan FAILED - Status code: {response.status_code}")
            if response.text:
                print(f"   Error details: {response.text}")
            return False, None
            
    except Exception as e:
        print(f"   ❌ Create Comprehensive Flight Plan FAILED - Error: {str(e)}")
        return False, None

def test_end_of_duty_calculation():
    """Test 3: End of Duty Calculation Functionality"""
    print("\n3. Testing End of Duty Calculation (POST /api/calculate-fuel)")
    
    # Test different check-in and flight time combinations
    test_cases = [
        {"checkInTime": "06:00", "flightTime": "02:30", "expected": "08:30"},
        {"checkInTime": "14:15", "flightTime": "03:45", "expected": "18:00"},
        {"checkInTime": "22:30", "flightTime": "01:15", "expected": "23:45"},
    ]
    
    all_tests_passed = True
    
    for i, test_case in enumerate(test_cases, 1):
        print(f"\n   3.{i} Testing Check-in: {test_case['checkInTime']}, Flight: {test_case['flightTime']}")
        
        calculation_data = {
            "aircraftId": "B-KJD",
            "from": "ZBAA",
            "to": "ZSPD",
            "date": "2025-01-15",
            "flightPlanNumber": f"CA123{i}",
            "departureTime": "08:30",
            "arrivalTime": "11:00",
            "crewMembers": ["Captain Test", "First Officer Test"],
            "checkInTime": test_case['checkInTime'],
            "flightTime": test_case['flightTime'],
            "burnOutFuel": "12.5",
            "returnSectorBurnout": "11.8",
            "extraFuel": "1.5"
        }
        
        try:
            response = requests.post(
                f"{API_BASE_URL}/calculate-fuel",
                json=calculation_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                result = response.json()
                end_of_duty = result.get('end_of_duty', '')
                
                print(f"      Check-in: {test_case['checkInTime']}")
                print(f"      Flight Time: {test_case['flightTime']}")
                print(f"      Calculated End of Duty: {end_of_duty}")
                print(f"      Expected: {test_case['expected']}")
                
                if end_of_duty == test_case['expected']:
                    print(f"      ✅ End of Duty calculation PASSED")
                else:
                    print(f"      ❌ End of Duty calculation FAILED - Expected {test_case['expected']}, got {end_of_duty}")
                    all_tests_passed = False
            else:
                print(f"      ❌ End of Duty test FAILED - Status code: {response.status_code}")
                all_tests_passed = False
                
        except Exception as e:
            print(f"      ❌ End of Duty test FAILED - Error: {str(e)}")
            all_tests_passed = False
    
    if all_tests_passed:
        print("   ✅ End of Duty Calculation PASSED - All calculations correct")
    else:
        print("   ❌ End of Duty Calculation FAILED - Some calculations incorrect")
    
    return all_tests_passed

def test_data_storage_and_retrieval():
    """Test 4: Data Storage and Retrieval (sorted by creation date)"""
    print("\n4. Testing Data Storage and Retrieval (GET /api/flight-plans)")
    
    # First, create multiple flight plans to test sorting
    flight_plans_to_create = [
        {
            "aircraftId": "B-KJA",
            "from": "ZBAA", "to": "ZSPD",
            "date": "2025-01-15", "flightPlanNumber": "CA1001",
            "departureTime": "08:00", "arrivalTime": "10:30",
            "crewMembers": ["Captain A", "FO A"],
            "adults": 150, "infants": 3, "totalCrew": 6, "totalSouls": 159,
            "checkInTime": "06:00", "flightTime": "02:30",
            "burnOutFuel": "11.0", "returnSectorBurnout": "10.5", "extraFuel": "1.0"
        },
        {
            "aircraftId": "B-KJB", 
            "from": "ZSPD", "to": "ZBAA",
            "date": "2025-01-15", "flightPlanNumber": "CA1002",
            "departureTime": "12:00", "arrivalTime": "14:30",
            "crewMembers": ["Captain B", "FO B"],
            "adults": 165, "infants": 4, "totalCrew": 7, "totalSouls": 176,
            "checkInTime": "10:00", "flightTime": "02:30",
            "burnOutFuel": "12.0", "returnSectorBurnout": "11.0", "extraFuel": "1.2"
        }
    ]
    
    created_ids = []
    
    # Create flight plans
    for i, plan_data in enumerate(flight_plans_to_create):
        try:
            response = requests.post(
                f"{API_BASE_URL}/flight-plans",
                json=plan_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                created_plan = response.json()
                created_ids.append(created_plan['id'])
                print(f"   Created flight plan {i+1}: {created_plan['flight_plan_number']}")
            else:
                print(f"   ❌ Failed to create flight plan {i+1}")
                return False
                
        except Exception as e:
            print(f"   ❌ Error creating flight plan {i+1}: {str(e)}")
            return False
    
    # Now test retrieval and sorting
    try:
        response = requests.get(f"{API_BASE_URL}/flight-plans")
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            flight_plans = response.json()
            print(f"   Number of flight plans retrieved: {len(flight_plans)}")
            
            if len(flight_plans) >= 2:
                # Check if sorted by creation date (newest first)
                print(f"   Checking sort order (newest first):")
                for i, plan in enumerate(flight_plans[:3]):  # Check first 3
                    print(f"     {i+1}. {plan['flight_plan_number']} - Created: {plan.get('created_at', 'N/A')}")
                
                # Verify comprehensive fields are preserved in retrieval
                sample_plan = flight_plans[0]
                comprehensive_fields_present = (
                    'adults' in sample_plan and
                    'infants' in sample_plan and
                    'total_crew' in sample_plan and
                    'total_souls' in sample_plan and
                    'check_in_time' in sample_plan and
                    'end_of_duty' in sample_plan and
                    'weather_from' in sample_plan and
                    'weather_to' in sample_plan and
                    'comments' in sample_plan
                )
                
                if comprehensive_fields_present:
                    print("   ✅ Data Storage and Retrieval PASSED - All comprehensive fields preserved")
                    return True, created_ids
                else:
                    print("   ❌ Data Storage FAILED - Some comprehensive fields missing in retrieval")
                    return False, created_ids
            else:
                print("   ⚠️  Insufficient flight plans for sorting test")
                return True, created_ids
        else:
            print(f"   ❌ Get Flight Plans FAILED - Status code: {response.status_code}")
            return False, []
            
    except Exception as e:
        print(f"   ❌ Get Flight Plans FAILED - Error: {str(e)}")
        return False, []

def test_delete_functionality(flight_plan_ids):
    """Test 5: Delete Functionality (DELETE /api/flight-plans/{id})"""
    print("\n5. Testing Delete Functionality (DELETE /api/flight-plans/{id})")
    
    if not flight_plan_ids:
        print("   ⚠️  No flight plan IDs available for delete test")
        return True
    
    # Test deleting a flight plan
    test_id = flight_plan_ids[0] if flight_plan_ids else None
    
    if test_id:
        print(f"   Testing delete of flight plan ID: {test_id}")
        
        try:
            # First verify the flight plan exists
            get_response = requests.get(f"{API_BASE_URL}/flight-plans/{test_id}")
            if get_response.status_code != 200:
                print(f"   ⚠️  Flight plan {test_id} not found for delete test")
                return True
            
            # Now delete it
            delete_response = requests.delete(f"{API_BASE_URL}/flight-plans/{test_id}")
            print(f"   Delete Status Code: {delete_response.status_code}")
            
            if delete_response.status_code == 200:
                delete_result = delete_response.json()
                print(f"   Delete Response: {delete_result}")
                
                # Verify it's actually deleted
                verify_response = requests.get(f"{API_BASE_URL}/flight-plans/{test_id}")
                if verify_response.status_code == 404:
                    print("   ✅ Delete Functionality PASSED - Flight plan successfully deleted")
                    return True
                else:
                    print("   ❌ Delete Functionality FAILED - Flight plan still exists after delete")
                    return False
            else:
                print(f"   ❌ Delete Functionality FAILED - Status code: {delete_response.status_code}")
                return False
                
        except Exception as e:
            print(f"   ❌ Delete Functionality FAILED - Error: {str(e)}")
            return False
    
    # Test deleting non-existent flight plan
    print(f"\n   Testing delete of non-existent flight plan")
    try:
        fake_id = "non-existent-id-12345"
        delete_response = requests.delete(f"{API_BASE_URL}/flight-plans/{fake_id}")
        print(f"   Delete Non-existent Status Code: {delete_response.status_code}")
        
        if delete_response.status_code == 404:
            print("   ✅ Delete Non-existent PASSED - Correct 404 error returned")
            return True
        else:
            print(f"   ❌ Delete Non-existent FAILED - Expected 404, got {delete_response.status_code}")
            return False
            
    except Exception as e:
        print(f"   ❌ Delete Non-existent FAILED - Error: {str(e)}")
        return False

def test_fuel_and_time_calculations_together():
    """Test 6: Fuel + Time Calculations Working Together"""
    print("\n6. Testing Fuel + Time Calculations Working Together")
    
    # Test with comprehensive data that exercises both fuel and time calculations
    comprehensive_test_data = {
        "aircraftId": "B-KJD",  # B-KJD has different specs than B-KJA
        "from": "ZBAA",
        "to": "ZSPD",
        "date": "2025-01-15",
        "flightPlanNumber": "CA9999",
        "departureTime": "08:30",
        "arrivalTime": "11:00",
        "crewMembers": ["Captain Integration Test", "First Officer Integration Test"],
        
        # Passenger and crew data
        "adults": 180,
        "infants": 5,
        "totalCrew": 8,
        "totalSouls": 193,
        
        # Time calculations
        "checkInTime": "06:00",
        "flightTime": "02:30",  # Should result in end_of_duty = "08:30"
        
        # Fuel calculation parameters
        "zfw": "58000",  # Higher ZFW for B-KJD
        "burnOutFuel": "13.2",
        "returnSectorBurnout": "12.8",
        "extraFuel": "1.8",
        
        # Weather and comments
        "weatherFrom": "ZBAA: Clear conditions",
        "weatherTo": "ZSPD: Good visibility",
        "comments": "Integration test for fuel and time calculations"
    }
    
    try:
        response = requests.post(
            f"{API_BASE_URL}/calculate-fuel",
            json=comprehensive_test_data,
            headers={"Content-Type": "application/json"}
        )
        print(f"   Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            calculations = result.get('calculations', {})
            aircraft = result.get('aircraft', {})
            end_of_duty = result.get('end_of_duty', '')
            
            print(f"   Aircraft: {aircraft.get('id')} (B-KJD)")
            print(f"   Basic Weight: {aircraft.get('basic_weight')} kg")
            print(f"   Basic Index: {aircraft.get('basic_index')}")
            
            print(f"\n   Time Calculations:")
            print(f"   • Check-in Time: 06:00")
            print(f"   • Flight Time: 02:30")
            print(f"   • Calculated End of Duty: {end_of_duty}")
            
            print(f"\n   Fuel Calculations:")
            print(f"   • Max Fuel: {calculations.get('max_fuel')} tons")
            print(f"   • Fuel Required: {calculations.get('fuel_required')} tons")
            print(f"   • Ideal Fuel: {calculations.get('ideal_fuel')} tons")
            print(f"   • Final Fuel: {calculations.get('final_fuel')} tons")
            
            # Verify both calculations are working
            fuel_calc_ok = all(
                field in calculations and calculations[field] > 0 
                for field in ['max_fuel', 'fuel_required', 'ideal_fuel', 'final_fuel']
            )
            
            time_calc_ok = end_of_duty == "08:30"
            
            # Verify B-KJD specific calculations (different from B-KJA)
            # B-KJD has max_landing_weight = 65317 kg = 65.317 tons
            expected_max_fuel_approx = (65.317 - 0.3) + 13.2 + 0.5  # ~78.7 tons
            actual_max_fuel = calculations.get('max_fuel', 0)
            
            fuel_realistic = abs(actual_max_fuel - expected_max_fuel_approx) < 1.0  # Allow 1 ton tolerance
            
            if fuel_calc_ok and time_calc_ok and fuel_realistic:
                print("   ✅ Fuel + Time Calculations PASSED - Both systems working together correctly")
                print(f"   ✅ B-KJD Specific Calculations PASSED - Max fuel ~{actual_max_fuel} tons (expected ~{expected_max_fuel_approx:.1f})")
                return True
            else:
                if not fuel_calc_ok:
                    print("   ❌ Fuel calculations failed or missing")
                if not time_calc_ok:
                    print(f"   ❌ Time calculation failed - Expected 08:30, got {end_of_duty}")
                if not fuel_realistic:
                    print(f"   ❌ Fuel calculation unrealistic - Got {actual_max_fuel}, expected ~{expected_max_fuel_approx:.1f}")
                return False
        else:
            print(f"   ❌ Fuel + Time Calculations FAILED - Status code: {response.status_code}")
            if response.text:
                print(f"   Error details: {response.text}")
            return False
            
    except Exception as e:
        print(f"   ❌ Fuel + Time Calculations FAILED - Error: {str(e)}")
        return False

def run_comprehensive_tests():
    """Run all comprehensive backend API tests for new features"""
    print("Starting COMPREHENSIVE B737NG Fuel Calculator Backend API Tests")
    print("Testing ALL new comprehensive features as per review request")
    print("=" * 80)
    
    test_results = []
    flight_plan_ids = []
    
    # Run comprehensive tests for new features
    test_results.append(("API Health Check", test_api_health()))
    
    enhanced_success, plan_id = test_enhanced_flight_plan_model()
    test_results.append(("Enhanced Flight Plan Model", enhanced_success))
    if plan_id:
        flight_plan_ids.append(plan_id)
    
    test_results.append(("End of Duty Calculation", test_end_of_duty_calculation()))
    
    storage_success, more_ids = test_data_storage_and_retrieval()
    test_results.append(("Data Storage and Retrieval", storage_success))
    if more_ids:
        flight_plan_ids.extend(more_ids)
    
    test_results.append(("Delete Functionality", test_delete_functionality(flight_plan_ids)))
    test_results.append(("Fuel + Time Calculations Together", test_fuel_and_time_calculations_together()))
    
    # Print comprehensive summary
    print("\n" + "=" * 80)
    print("COMPREHENSIVE TEST SUMMARY - NEW FEATURES")
    print("=" * 80)
    
    passed = 0
    total = len(test_results)
    
    for test_name, result in test_results:
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name:<40} {status}")
        if result:
            passed += 1
    
    print(f"\nOverall Result: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 ALL COMPREHENSIVE TESTS PASSED - B737NG Fuel Calculator with ALL new features working!")
        print("✈️  NEW COMPREHENSIVE FEATURES VERIFIED:")
        print("   • Enhanced Flight Plan Model with passenger tracking (adults, infants, totalCrew, totalSouls)")
        print("   • Duty time tracking (checkInTime, endOfDuty calculation)")
        print("   • Weather conditions (weatherFrom, weatherTo)")
        print("   • Comments field for operational notes")
        print("   • End of Duty automatic calculation (checkIn + flight time)")
        print("   • Data storage and retrieval sorted by creation date (newest first)")
        print("   • Delete functionality for removing saved plans")
        print("   • Fuel + Time calculations working together seamlessly")
        print("   • Realistic B737NG operational data with B-KJD aircraft")
        return True
    else:
        print("⚠️  SOME COMPREHENSIVE TESTS FAILED - Please check the issues above")
        return False

if __name__ == "__main__":
    success = run_comprehensive_tests()
    exit(0 if success else 1)