from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")


# Define Models
class StatusCheck(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class StatusCheckCreate(BaseModel):
    client_name: str

# Aircraft Models
class Aircraft(BaseModel):
    id: str
    name: str
    max_ramp_weight: int
    max_takeoff_weight: int
    max_landing_weight: int
    max_zero_fuel_weight: int
    basic_weight: int
    basic_index: float

class FlightPlan(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    aircraft_id: str
    from_airport: str
    to_airport: str
    date: str
    flight_plan_number: str
    departure_time: str
    arrival_time: str
    crew_members: List[str]
    adults: int = 0
    infants: int = 0
    total_crew: int = 0
    total_souls: int = 0
    check_in_time: str = ""
    end_of_duty: str = ""
    weather_from: str = ""
    weather_to: str = ""
    comments: str = ""
    zfw: str = ""
    burn_out_fuel: str = ""
    distance_air_grnd: str = ""
    alternate_dest_fuel: str = ""
    cruising_level: str = ""
    flight_time: str = ""
    return_sector_burnout: str = ""
    extra_fuel: str = ""
    fuel_calculations: dict = {}
    created_at: datetime = Field(default_factory=datetime.utcnow)

class FlightPlanCreate(BaseModel):
    aircraftId: str
    from_airport: str = Field(alias="from")
    to_airport: str = Field(alias="to")
    date: str
    flightPlanNumber: str
    departureTime: str
    arrivalTime: str
    crewMembers: List[str]
    adults: int = 0
    infants: int = 0
    totalCrew: int = 0
    totalSouls: int = 0
    checkInTime: str = ""
    endOfDuty: str = ""
    weatherFrom: str = ""
    weatherTo: str = ""
    comments: str = ""
    zfw: str = ""
    burnOutFuel: str = ""
    distanceAirGrnd: str = ""
    alternateDestFuel: str = ""
    cruisingLevel: str = ""
    flightTime: str = ""
    returnSectorBurnout: str = ""
    extraFuel: str = ""

# Aircraft data from the document with basic weight and index
aircraft_data = [
    {
        "id": "B-KJA",
        "name": "B-KJA",
        "max_ramp_weight": 79225,
        "max_takeoff_weight": 78999,
        "max_landing_weight": 66360,
        "max_zero_fuel_weight": 62731,
        "basic_weight": 41132,
        "basic_index": 50.55,
    },
    {
        "id": "B-KJB",
        "name": "B-KJB",
        "max_ramp_weight": 79225,
        "max_takeoff_weight": 78999,
        "max_landing_weight": 66360,
        "max_zero_fuel_weight": 62731,
        "basic_weight": 41317,
        "basic_index": 50.20,
    },
    {
        "id": "B-KJC",
        "name": "B-KJC",
        "max_ramp_weight": 79225,
        "max_takeoff_weight": 78999,
        "max_landing_weight": 66360,
        "max_zero_fuel_weight": 62731,
        "basic_weight": 41042,
        "basic_index": 49.10,
    },
    {
        "id": "B-KJD",
        "name": "B-KJD",
        "max_ramp_weight": 78471,
        "max_takeoff_weight": 78244,
        "max_landing_weight": 65317,
        "max_zero_fuel_weight": 61688,
        "basic_weight": 41103,
        "basic_index": 51.08,
    },
    {
        "id": "B-KJE",
        "name": "B-KJE",
        "max_ramp_weight": 75296,
        "max_takeoff_weight": 75069,
        "max_landing_weight": 65770,
        "max_zero_fuel_weight": 61688,
        "basic_weight": 41402,
        "basic_index": 49.12,
    },
    {
        "id": "B-KJF",
        "name": "B-KJF",
        "max_ramp_weight": 75296,
        "max_takeoff_weight": 75069,
        "max_landing_weight": 65770,
        "max_zero_fuel_weight": 61688,
        "basic_weight": 41472,
        "basic_index": 48.31,
    },
    {
        "id": "B-KJG",
        "name": "B-KJG",
        "max_ramp_weight": 75296,
        "max_takeoff_weight": 75069,
        "max_landing_weight": 65770,
        "max_zero_fuel_weight": 61688,
        "basic_weight": 41472,  # Using same as B-KJF since B-KJG not provided
        "basic_index": 48.31,
    },
    {
        "id": "B-KJH",
        "name": "B-KJH",
        "max_ramp_weight": 75296,
        "max_takeoff_weight": 75069,
        "max_landing_weight": 65770,
        "max_zero_fuel_weight": 61688,
        "basic_weight": 41078,
        "basic_index": 47.48,
    },
]

def calculate_end_of_duty(check_in_time: str, flight_time: str) -> str:
    """Calculate end of duty time by adding check-in time and flight time"""
    if not check_in_time or not flight_time:
        return ""
    
    try:
        # Parse check-in time (HH:MM)
        check_in_parts = check_in_time.split(':')
        check_in_hours = int(check_in_parts[0])
        check_in_minutes = int(check_in_parts[1])
        
        # Parse flight time (HH:MM)
        flight_parts = flight_time.split(':')
        flight_hours = int(flight_parts[0])
        flight_minutes = int(flight_parts[1])
        
        # Create datetime objects for calculation
        today = datetime.now().date()
        check_in_datetime = datetime.combine(today, datetime.min.time().replace(hour=check_in_hours, minute=check_in_minutes))
        
        # Add flight time
        flight_duration = timedelta(hours=flight_hours, minutes=flight_minutes)
        end_of_duty_datetime = check_in_datetime + flight_duration
        
        # Return in HH:MM format
        return end_of_duty_datetime.strftime('%H:%M')
        
    except (ValueError, IndexError):
        return ""

def calculate_fuel_planning(aircraft: dict, flight_data: FlightPlanCreate) -> dict:
    """Calculate fuel planning based on the provided formulas"""
    calculations = {}
    
    try:
        # Get aircraft data
        max_landing_weight = aircraft["max_landing_weight"] / 1000  # Convert to tons for calculation
        max_zero_fuel_weight = aircraft["max_zero_fuel_weight"] / 1000
        
        # Parse input values (handle empty strings)
        burn_out_fuel = float(flight_data.burnOutFuel) if flight_data.burnOutFuel else 0
        zfw = float(flight_data.zfw) if flight_data.zfw else 0
        return_sector_burnout = float(flight_data.returnSectorBurnout) if flight_data.returnSectorBurnout else 0
        extra_fuel = float(flight_data.extraFuel) if flight_data.extraFuel else 0
        
        # 1. Max Fuel Calculation
        # Maximum Landing weight (round up to 3 digits like 66.0) subtract .3 + Burn out fuel + .5 = Max Fuel
        max_landing_rounded = round(max_landing_weight, 1)  # 66.4 -> 66.4, but display as 66.0 style
        step1_base = max_landing_rounded - 0.3
        step1_with_burnout = step1_base + burn_out_fuel + 0.5
        max_fuel = step1_with_burnout
        calculations["max_fuel"] = round(max_fuel, 1)
        
        # 2. Fuel Allowed / STBY Fuel
        # Max Fuel - Estimated Zero Fuel Weight = Fuel Allowed / STBY Fuel
        if zfw > 0:
            fuel_allowed = max_fuel - (zfw / 1000)  # Convert ZFW to tons
        else:
            fuel_allowed = max_fuel - max_zero_fuel_weight
        calculations["fuel_allowed"] = round(fuel_allowed, 1)
        
        # 3. Fuel Required + Extra = Ideal Fuel
        # Return Sector burnout fuel + 1st Burnout Fuel + .2 = Fuel Required + Extra = Ideal Fuel
        fuel_required_base = return_sector_burnout + burn_out_fuel + 0.2
        ideal_fuel = fuel_required_base + extra_fuel
        calculations["fuel_required"] = round(fuel_required_base, 1)
        calculations["ideal_fuel"] = round(ideal_fuel, 1)
        
        # 4. Final Fuel
        # Max Fuel - Zero Fuel weight = Final Fuel
        if zfw > 0:
            final_fuel = max_fuel - (zfw / 1000)
        else:
            final_fuel = max_fuel - max_zero_fuel_weight
        calculations["final_fuel"] = round(final_fuel, 1)
        
        # Additional calculations for display
        calculations["max_landing_weight"] = round(max_landing_rounded, 1)
        calculations["max_zero_fuel_weight"] = round(max_zero_fuel_weight, 1)
        
    except (ValueError, TypeError) as e:
        # If any calculation fails, return empty calculations
        calculations = {
            "max_fuel": 0,
            "fuel_allowed": 0,
            "fuel_required": 0,
            "ideal_fuel": 0,
            "final_fuel": 0,
            "max_landing_weight": round(max_landing_weight, 1),
            "max_zero_fuel_weight": round(max_zero_fuel_weight, 1),
            "error": str(e)
        }
    
    return calculations

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "B737NG Fuel Calculator API"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.dict()
    status_obj = StatusCheck(**status_dict)
    _ = await db.status_checks.insert_one(status_obj.dict())
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    status_checks = await db.status_checks.find().to_list(1000)
    return [StatusCheck(**status_check) for status_check in status_checks]

# Aircraft endpoints
@api_router.get("/aircraft", response_model=List[Aircraft])
async def get_aircraft():
    """Get all available aircraft with their specifications"""
    return [Aircraft(**aircraft) for aircraft in aircraft_data]

@api_router.get("/aircraft/{aircraft_id}", response_model=Aircraft)
async def get_aircraft_by_id(aircraft_id: str):
    """Get specific aircraft by ID"""
    aircraft = next((a for a in aircraft_data if a["id"] == aircraft_id), None)
    if not aircraft:
        raise HTTPException(status_code=404, detail="Aircraft not found")
    return Aircraft(**aircraft)

# Flight plan endpoints
@api_router.post("/flight-plans", response_model=FlightPlan)
async def create_flight_plan(flight_plan_data: FlightPlanCreate):
    """Create a new flight plan with fuel calculations"""
    # Verify aircraft exists
    aircraft = next((a for a in aircraft_data if a["id"] == flight_plan_data.aircraftId), None)
    if not aircraft:
        raise HTTPException(status_code=400, detail="Invalid aircraft ID")
    
    # Calculate fuel planning
    fuel_calculations = calculate_fuel_planning(aircraft, flight_plan_data)
    
    # Calculate end of duty
    end_of_duty = calculate_end_of_duty(flight_plan_data.checkInTime, flight_plan_data.flightTime)
    
    # Create flight plan object
    flight_plan = FlightPlan(
        aircraft_id=flight_plan_data.aircraftId,
        from_airport=flight_plan_data.from_airport,
        to_airport=flight_plan_data.to_airport,
        date=flight_plan_data.date,
        flight_plan_number=flight_plan_data.flightPlanNumber,
        departure_time=flight_plan_data.departureTime,
        arrival_time=flight_plan_data.arrivalTime,
        crew_members=flight_plan_data.crewMembers,
        adults=flight_plan_data.adults,
        infants=flight_plan_data.infants,
        total_crew=flight_plan_data.totalCrew,
        total_souls=flight_plan_data.totalSouls,
        check_in_time=flight_plan_data.checkInTime,
        end_of_duty=end_of_duty,
        weather_from=flight_plan_data.weatherFrom,
        weather_to=flight_plan_data.weatherTo,
        comments=flight_plan_data.comments,
        zfw=flight_plan_data.zfw,
        burn_out_fuel=flight_plan_data.burnOutFuel,
        distance_air_grnd=flight_plan_data.distanceAirGrnd,
        alternate_dest_fuel=flight_plan_data.alternateDestFuel,
        cruising_level=flight_plan_data.cruisingLevel,
        flight_time=flight_plan_data.flightTime,
        return_sector_burnout=flight_plan_data.returnSectorBurnout,
        extra_fuel=flight_plan_data.extraFuel,
        fuel_calculations=fuel_calculations
    )
    
    # Save to database
    flight_plan_dict = flight_plan.dict()
    result = await db.flight_plans.insert_one(flight_plan_dict)
    
    return flight_plan

@api_router.get("/flight-plans", response_model=List[FlightPlan])
async def get_flight_plans():
    """Get all flight plans sorted by creation date (newest first)"""
    flight_plans = await db.flight_plans.find().sort("created_at", -1).to_list(1000)
    return [FlightPlan(**fp) for fp in flight_plans]

@api_router.get("/flight-plans/{flight_plan_id}", response_model=FlightPlan)
async def get_flight_plan(flight_plan_id: str):
    """Get specific flight plan by ID"""
    flight_plan = await db.flight_plans.find_one({"id": flight_plan_id})
    if not flight_plan:
        raise HTTPException(status_code=404, detail="Flight plan not found")
    return FlightPlan(**flight_plan)

@api_router.delete("/flight-plans/{flight_plan_id}")
async def delete_flight_plan(flight_plan_id: str):
    """Delete a flight plan"""
    result = await db.flight_plans.delete_one({"id": flight_plan_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Flight plan not found")
    return {"message": "Flight plan deleted successfully"}

@api_router.post("/calculate-fuel")
async def calculate_fuel(flight_plan_data: FlightPlanCreate):
    """Calculate fuel planning without saving"""
    # Verify aircraft exists
    aircraft = next((a for a in aircraft_data if a["id"] == flight_plan_data.aircraftId), None)
    if not aircraft:
        raise HTTPException(status_code=400, detail="Invalid aircraft ID")
    
    # Calculate and return fuel planning
    fuel_calculations = calculate_fuel_planning(aircraft, flight_plan_data)
    
    # Calculate end of duty
    end_of_duty = calculate_end_of_duty(flight_plan_data.checkInTime, flight_plan_data.flightTime)
    
    return {
        "calculations": fuel_calculations, 
        "aircraft": aircraft,
        "end_of_duty": end_of_duty
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()