from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict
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

# Settings Models
class AppSettings(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    flight_prefix: str = "HGB"
    updated_at: datetime = Field(default_factory=datetime.utcnow)

class AppSettingsUpdate(BaseModel):
    flightPrefix: str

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

class AircraftUpdate(BaseModel):
    max_ramp_weight: int
    max_takeoff_weight: int
    max_landing_weight: int
    max_zero_fuel_weight: int
    basic_weight: int
    basic_index: float

# New Database Models
class CrewMember(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    id_number: str
    position: str  # Captain, Pilot 2, Crew 1, etc.
    created_at: datetime = Field(default_factory=datetime.utcnow)

class AirportTaxiFuel(BaseModel):
    airport_code: str
    taxi_fuel: int  # in kg

class FlightTimeLimitation(BaseModel):
    local_time_start: str
    trips_1: float
    trips_2: float
    trips_3: float
    trips_4: float
    trips_5: float
    trips_6: float

class AirportNote(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    airport_code: str
    notes: str
    created_at: datetime = Field(default_factory=datetime.utcnow)

class FlightPlan(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    aircraft_id: str
    aircraft_registration: str = ""
    flight_number: str = ""
    from_airport: str
    to_airport: str
    date: str
    flight_plan_number: str
    departure_time: str
    arrival_time: str
    # Crew members with positions
    captain_name: str = ""
    captain_id: str = ""
    pilot2_name: str = ""
    pilot2_id: str = ""
    crew_members: List[Dict] = []  # [{"name": "", "id": "", "position": "Crew 1"}]
    total_crew_count: int = 0
    adults: int = 0
    infants: int = 0
    total_pax_crew: int = 0
    check_in_time: str = ""
    end_of_duty: str = ""
    weather_from: str = ""
    weather_to: str = ""
    comments: str = ""
    # Flight Details - Ongoing Trip
    ongoing_flight_no: str = ""
    ongoing_trip_fuel: str = ""
    ongoing_flight_plan_fuel: str = ""
    ongoing_cruising_level: str = ""
    ongoing_flight_time: str = ""
    # Flight Details - Return Trip
    return_flight_no: str = ""
    return_trip_fuel: str = ""
    return_flight_plan_fuel: str = ""
    return_cruising_level: str = ""
    return_flight_time: str = ""
    # Fuel Planning
    zfw: str = ""
    trip_fuel: str = ""
    distance_air: str = ""
    distance_ground: str = ""
    alternate_dest: str = ""
    alternate_fuel: str = ""
    cruising_level: str = ""
    flight_time: str = ""
    extra_fuel: str = ""
    # Trip specific
    outgoing_flight_no: str = ""
    trip2_fuel: str = ""
    estimate_zfw: str = ""
    final_zfw: str = ""
    current_fuel: str = ""
    cmr: str = ""
    # T/O Speeds and Settings
    v1: str = ""
    vr: str = ""
    v2: str = ""
    nadp1: bool = False
    nadp2: bool = False
    eo_alt: str = ""
    airport_special_notes: str = ""
    trip1_comments: str = ""
    trip2_comments: str = ""
    fuel_calculations: dict = {}
    created_at: datetime = Field(default_factory=datetime.utcnow)

class FlightPlanCreate(BaseModel):
    aircraftId: str
    aircraftRegistration: str = ""
    flightNumber: str = ""
    from_airport: str = Field(alias="from")
    to_airport: str = Field(alias="to")
    date: str
    flightPlanNumber: str
    departureTime: str
    arrivalTime: str
    captainName: str = ""
    captainId: str = ""
    pilot2Name: str = ""
    pilot2Id: str = ""
    crewMembers: List[Dict] = []
    totalCrewCount: int = 0
    adults: int = 0
    infants: int = 0
    totalPaxCrew: int = 0
    checkInTime: str = ""
    endOfDuty: str = ""
    weatherFrom: str = ""
    weatherTo: str = ""
    comments: str = ""
    # Flight Details
    ongoingFlightNo: str = ""
    ongoingTripFuel: str = ""
    ongoingFlightPlanFuel: str = ""
    ongoingCruisingLevel: str = ""
    ongoingFlightTime: str = ""
    returnFlightNo: str = ""
    returnTripFuel: str = ""
    returnFlightPlanFuel: str = ""
    returnCruisingLevel: str = ""
    returnFlightTime: str = ""
    # Fuel Planning
    zfw: str = ""
    tripFuel: str = ""
    distanceAir: str = ""
    distanceGround: str = ""
    alternateDest: str = ""
    alternateFuel: str = ""
    cruisingLevel: str = ""
    flightTime: str = ""
    extraFuel: str = ""
    outgoingFlightNo: str = ""
    trip2Fuel: str = ""
    estimateZfw: str = ""
    finalZfw: str = ""
    currentFuel: str = ""
    cmr: str = ""
    v1: str = ""
    vr: str = ""
    v2: str = ""
    nadp1: bool = False
    nadp2: bool = False
    eoAlt: str = ""
    airportSpecialNotes: str = ""
    trip1Comments: str = ""
    trip2Comments: str = ""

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
        "basic_weight": 41472,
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

# Airport Taxi Fuel Database with IATA and ICAO codes
airport_taxi_fuel_data = [
    {"airport_code": "BKK", "iata_code": "BKK", "icao_code": "VTBS", "taxi_fuel": 250},
    {"airport_code": "DAT", "iata_code": "DAT", "icao_code": "VVDN", "taxi_fuel": 200},
    {"airport_code": "DYG", "iata_code": "DYG", "icao_code": "VVDN", "taxi_fuel": 200},
    {"airport_code": "HKG", "iata_code": "HKG", "icao_code": "VHHH", "taxi_fuel": 350},
    {"airport_code": "HSN", "iata_code": "HSN", "icao_code": "VVHS", "taxi_fuel": 200},
    {"airport_code": "KIX", "iata_code": "KIX", "icao_code": "RJBB", "taxi_fuel": 450},
    {"airport_code": "KWL", "iata_code": "KWL", "icao_code": "ZGKL", "taxi_fuel": 200},
    {"airport_code": "MNL", "iata_code": "MNL", "icao_code": "RPLL", "taxi_fuel": 375},
    {"airport_code": "NRT", "iata_code": "NRT", "icao_code": "RJAA", "taxi_fuel": 425},
    {"airport_code": "SDJ", "iata_code": "SDJ", "icao_code": "RJNS", "taxi_fuel": 200},
    {"airport_code": "TKS", "iata_code": "TKS", "icao_code": "RJBT", "taxi_fuel": 200},
    {"airport_code": "TPE", "iata_code": "TPE", "icao_code": "RCTP", "taxi_fuel": 475},
    {"airport_code": "TXN", "iata_code": "TXN", "icao_code": "RCNN", "taxi_fuel": 200},
    {"airport_code": "YGJ", "iata_code": "YGJ", "icao_code": "ZYYJ", "taxi_fuel": 200},
    {"airport_code": "YIH", "iata_code": "YIH", "icao_code": "ZHYC", "taxi_fuel": 200},
    {"airport_code": "CAN", "iata_code": "CAN", "icao_code": "ZGGG", "taxi_fuel": 400},
    {"airport_code": "DNH", "iata_code": "DNH", "icao_code": "ZUDN", "taxi_fuel": 400},
    {"airport_code": "JJN", "iata_code": "JJN", "icao_code": "ZYJJ", "taxi_fuel": 400},
    {"airport_code": "PQC", "iata_code": "PQC", "icao_code": "VVPQ", "taxi_fuel": 400},
    {"airport_code": "ROR", "iata_code": "ROR", "icao_code": "PTRO", "taxi_fuel": 400},
    {"airport_code": "SZX", "iata_code": "SZX", "icao_code": "ZGSZ", "taxi_fuel": 400},
    {"airport_code": "XUZ", "iata_code": "XUZ", "icao_code": "ZUXY", "taxi_fuel": 400},
]

# Flight Time Limitations Database (from the image)
flight_time_limitations_data = [
    {"local_time_start": "0700-0759", "trips_1": 18, "trips_2": 12.15, "trips_3": 11.30, "trips_4": 10.45, "trips_5": 10, "trips_6": 9.15},
    {"local_time_start": "0800-1259", "trips_1": 14, "trips_2": 13.15, "trips_3": 12.30, "trips_4": 11.45, "trips_5": 11, "trips_6": 10.15},
    {"local_time_start": "1300-1759", "trips_1": 18, "trips_2": 12.15, "trips_3": 11.30, "trips_4": 10.45, "trips_5": 10, "trips_6": 9.15},
    {"local_time_start": "1800-2159", "trips_1": 12, "trips_2": 11.14, "trips_3": 12.30, "trips_4": 11.45, "trips_5": 11, "trips_6": 10.15},
    {"local_time_start": "2200-0659", "trips_1": 11, "trips_2": 10.15, "trips_3": 9.30, "trips_4": 8.45, "trips_5": 8, "trips_6": 7.15},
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
    """Calculate fuel planning based on the provided formulas - ALL VALUES IN KGS"""
    calculations = {}
    
    try:
        # Get aircraft data (keep in kg)
        max_landing_weight = aircraft["max_landing_weight"]  # Keep in kg
        max_zero_fuel_weight = aircraft["max_zero_fuel_weight"]  # Keep in kg
        
        # Parse input values (handle empty strings) - all in kg
        trip_fuel = float(flight_data.tripFuel) if flight_data.tripFuel else 0
        zfw = float(flight_data.zfw) if flight_data.zfw else 0
        estimate_zfw = float(flight_data.estimateZfw) if flight_data.estimateZfw else 0
        final_zfw = float(flight_data.finalZfw) if flight_data.finalZfw else 0
        trip2_fuel = float(flight_data.trip2Fuel) if flight_data.trip2Fuel else 0
        extra_fuel = float(flight_data.extraFuel) if flight_data.extraFuel else 0
        current_fuel = float(flight_data.currentFuel) if flight_data.currentFuel else 0
        cmr = float(flight_data.cmr) if flight_data.cmr else 0
        
        # Round max landing weight to nearest 100 (e.g., 66,360 -> 66,000)
        max_landing_rounded = round(max_landing_weight / 1000) * 1000
        calculations["max_landing_weight"] = max_landing_rounded
        
        # 1. Max Fuel = (Maximum landing weight - 300) + (Trip fuel + 500) in kg
        max_fuel = (max_landing_rounded - 300) + (trip_fuel + 500)
        calculations["max_fuel"] = round(max_fuel)
        
        # 2. Fuel Allowed = Max fuel - Estimate ZFW
        if estimate_zfw > 0:
            fuel_allowed = max_fuel - estimate_zfw
        else:
            fuel_allowed = max_fuel - max_zero_fuel_weight
        calculations["fuel_allowed"] = round(fuel_allowed)
        
        # 3. Ideal Fuel = Trip fuel 2 + (Trip fuel 1 + 200) + Extra Fuel
        ideal_fuel = trip2_fuel + (trip_fuel + 200) + extra_fuel
        calculations["ideal_fuel"] = round(ideal_fuel)
        
        # 4. Final Fuel = Max Fuel - Final ZFW
        if final_zfw > 0:
            final_fuel = max_fuel - final_zfw
        else:
            final_fuel = max_fuel - max_zero_fuel_weight
        calculations["final_fuel"] = round(final_fuel)
        
        # Trip calculations
        if current_fuel > 0 and final_zfw > 0:
            landing_fuel = final_zfw + current_fuel
            calculations["landing_fuel"] = round(landing_fuel)
            
            if cmr > 0:
                extra_fuel_time = landing_fuel - cmr
                calculations["extra_fuel_time"] = round(extra_fuel_time)
                # Convert to time (1.2kg = 30 mins)
                if extra_fuel_time > 0:
                    extra_time_minutes = (extra_fuel_time / 1.2) * 30
                    hours = int(extra_time_minutes // 60)
                    minutes = int(extra_time_minutes % 60)
                    calculations["extra_time"] = f"{hours:02d}:{minutes:02d}"
        
        # Additional calculations for display
        calculations["max_zero_fuel_weight"] = max_zero_fuel_weight
        
    except (ValueError, TypeError) as e:
        # If any calculation fails, return empty calculations
        calculations = {
            "max_fuel": 0,
            "fuel_allowed": 0,
            "ideal_fuel": 0,
            "final_fuel": 0,
            "max_landing_weight": max_landing_weight,
            "max_zero_fuel_weight": max_zero_fuel_weight,
            "error": str(e)
        }
    
    return calculations

def get_airport_taxi_fuel(airport_code: str) -> int:
    """Get taxi fuel for a specific airport (supports both IATA and ICAO)"""
    if not airport_code:
        return 0
    airport_code_upper = airport_code.upper()
    for airport in airport_taxi_fuel_data:
        if (airport["airport_code"] == airport_code_upper or 
            airport["iata_code"] == airport_code_upper or 
            airport["icao_code"] == airport_code_upper):
            return airport["taxi_fuel"]
    return 0

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "GBA Flight Planner API"}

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

# Settings endpoints
@api_router.get("/settings")
async def get_settings():
    """Get app settings"""
    settings = await db.settings.find_one()
    if not settings:
        # Create default settings
        default_settings = AppSettings()
        await db.settings.insert_one(default_settings.dict())
        return default_settings
    return AppSettings(**settings)

@api_router.put("/settings")
async def update_settings(settings_data: AppSettingsUpdate):
    """Update app settings"""
    settings_dict = {
        "flight_prefix": settings_data.flightPrefix,
        "updated_at": datetime.utcnow()
    }
    
    result = await db.settings.update_one(
        {},
        {"$set": settings_dict},
        upsert=True
    )
    
    updated_settings = await db.settings.find_one()
    return AppSettings(**updated_settings)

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

@api_router.put("/aircraft/{aircraft_id}")
async def update_aircraft(aircraft_id: str, aircraft_update: AircraftUpdate):
    """Update aircraft specifications"""
    # Find aircraft in the list
    aircraft_index = next((i for i, a in enumerate(aircraft_data) if a["id"] == aircraft_id), None)
    if aircraft_index is None:
        raise HTTPException(status_code=404, detail="Aircraft not found")
    
    # Update aircraft data
    aircraft_data[aircraft_index].update({
        "max_ramp_weight": aircraft_update.max_ramp_weight,
        "max_takeoff_weight": aircraft_update.max_takeoff_weight,
        "max_landing_weight": aircraft_update.max_landing_weight,
        "max_zero_fuel_weight": aircraft_update.max_zero_fuel_weight,
        "basic_weight": aircraft_update.basic_weight,
        "basic_index": aircraft_update.basic_index,
    })
    
    return Aircraft(**aircraft_data[aircraft_index])

# Database endpoints
@api_router.get("/airport-taxi-fuel")
async def get_airport_taxi_fuel_all():
    """Get all airport taxi fuel data"""
    return airport_taxi_fuel_data

@api_router.get("/airport-taxi-fuel/{airport_code}")
async def get_airport_taxi_fuel_by_code(airport_code: str):
    """Get taxi fuel for specific airport (supports IATA and ICAO)"""
    fuel = get_airport_taxi_fuel(airport_code)
    if fuel == 0:
        raise HTTPException(status_code=404, detail="Airport not found")
    
    # Find the airport data
    airport_code_upper = airport_code.upper()
    airport_info = None
    for airport in airport_taxi_fuel_data:
        if (airport["airport_code"] == airport_code_upper or 
            airport["iata_code"] == airport_code_upper or 
            airport["icao_code"] == airport_code_upper):
            airport_info = airport
            break
    
    return {
        "airport_code": airport_code.upper(), 
        "iata_code": airport_info["iata_code"] if airport_info else "",
        "icao_code": airport_info["icao_code"] if airport_info else "",
        "taxi_fuel": fuel
    }

@api_router.get("/flight-time-limitations")
async def get_flight_time_limitations():
    """Get flight time limitations data"""
    return flight_time_limitations_data

# Crew member endpoints
@api_router.post("/crew-members", response_model=CrewMember)
async def create_crew_member(crew_member: dict):
    """Create a new crew member"""
    crew_obj = CrewMember(**crew_member)
    crew_dict = crew_obj.dict()
    await db.crew_members.insert_one(crew_dict)
    return crew_obj

@api_router.get("/crew-members", response_model=List[CrewMember])
async def get_crew_members():
    """Get all crew members"""
    crew_members = await db.crew_members.find().to_list(1000)
    return [CrewMember(**crew) for crew in crew_members]

# Airport notes endpoints
@api_router.post("/airport-notes", response_model=AirportNote)
async def create_airport_note(note: dict):
    """Create airport note"""
    note_obj = AirportNote(**note)
    note_dict = note_obj.dict()
    await db.airport_notes.insert_one(note_dict)
    return note_obj

@api_router.get("/airport-notes", response_model=List[AirportNote])
async def get_airport_notes():
    """Get all airport notes"""
    notes = await db.airport_notes.find().to_list(1000)
    return [AirportNote(**note) for note in notes]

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
        aircraft_registration=flight_plan_data.aircraftRegistration,
        flight_number=flight_plan_data.flightNumber,
        from_airport=flight_plan_data.from_airport,
        to_airport=flight_plan_data.to_airport,
        date=flight_plan_data.date,
        flight_plan_number=flight_plan_data.flightPlanNumber,
        departure_time=flight_plan_data.departureTime,
        arrival_time=flight_plan_data.arrivalTime,
        captain_name=flight_plan_data.captainName,
        captain_id=flight_plan_data.captainId,
        pilot2_name=flight_plan_data.pilot2Name,
        pilot2_id=flight_plan_data.pilot2Id,
        crew_members=flight_plan_data.crewMembers,
        total_crew_count=flight_plan_data.totalCrewCount,
        adults=flight_plan_data.adults,
        infants=flight_plan_data.infants,
        total_pax_crew=flight_plan_data.totalPaxCrew,
        check_in_time=flight_plan_data.checkInTime,
        end_of_duty=end_of_duty,
        weather_from=flight_plan_data.weatherFrom,
        weather_to=flight_plan_data.weatherTo,
        comments=flight_plan_data.comments,
        # Flight Details
        ongoing_flight_no=flight_plan_data.ongoingFlightNo,
        ongoing_trip_fuel=flight_plan_data.ongoingTripFuel,
        ongoing_flight_plan_fuel=flight_plan_data.ongoingFlightPlanFuel,
        ongoing_cruising_level=flight_plan_data.ongoingCruisingLevel,
        ongoing_flight_time=flight_plan_data.ongoingFlightTime,
        return_flight_no=flight_plan_data.returnFlightNo,
        return_trip_fuel=flight_plan_data.returnTripFuel,
        return_flight_plan_fuel=flight_plan_data.returnFlightPlanFuel,
        return_cruising_level=flight_plan_data.returnCruisingLevel,
        return_flight_time=flight_plan_data.returnFlightTime,
        # Fuel Planning
        zfw=flight_plan_data.zfw,
        trip_fuel=flight_plan_data.tripFuel,
        distance_air=flight_plan_data.distanceAir,
        distance_ground=flight_plan_data.distanceGround,
        alternate_dest=flight_plan_data.alternateDest,
        alternate_fuel=flight_plan_data.alternateFuel,
        cruising_level=flight_plan_data.cruisingLevel,
        flight_time=flight_plan_data.flightTime,
        extra_fuel=flight_plan_data.extraFuel,
        outgoing_flight_no=flight_plan_data.outgoingFlightNo,
        trip2_fuel=flight_plan_data.trip2Fuel,
        estimate_zfw=flight_plan_data.estimateZfw,
        final_zfw=flight_plan_data.finalZfw,
        current_fuel=flight_plan_data.currentFuel,
        cmr=flight_plan_data.cmr,
        v1=flight_plan_data.v1,
        vr=flight_plan_data.vr,
        v2=flight_plan_data.v2,
        nadp1=flight_plan_data.nadp1,
        nadp2=flight_plan_data.nadp2,
        eo_alt=flight_plan_data.eoAlt,
        airport_special_notes=flight_plan_data.airportSpecialNotes,
        trip1_comments=flight_plan_data.trip1Comments,
        trip2_comments=flight_plan_data.trip2Comments,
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
    
    # Get airport taxi fuel
    taxi_fuel = get_airport_taxi_fuel(flight_plan_data.from_airport)
    
    return {
        "calculations": fuel_calculations, 
        "aircraft": aircraft,
        "end_of_duty": end_of_duty,
        "taxi_fuel": taxi_fuel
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