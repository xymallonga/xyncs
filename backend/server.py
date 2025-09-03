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
from datetime import datetime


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
    burn_out_fuel: str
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
    burnOutFuel: str

# Aircraft data from the document
aircraft_data = [
    {
        "id": "B-KJA",
        "name": "B-KJA",
        "max_ramp_weight": 79225,
        "max_takeoff_weight": 78999,
        "max_landing_weight": 66360,
        "max_zero_fuel_weight": 62731,
    },
    {
        "id": "B-KJB",
        "name": "B-KJB",
        "max_ramp_weight": 79225,
        "max_takeoff_weight": 78999,
        "max_landing_weight": 66360,
        "max_zero_fuel_weight": 62731,
    },
    {
        "id": "B-KJC",
        "name": "B-KJC",
        "max_ramp_weight": 79225,
        "max_takeoff_weight": 78999,
        "max_landing_weight": 66360,
        "max_zero_fuel_weight": 62731,
    },
    {
        "id": "B-KJD",
        "name": "B-KJD",
        "max_ramp_weight": 78471,
        "max_takeoff_weight": 78244,
        "max_landing_weight": 65317,
        "max_zero_fuel_weight": 61688,
    },
    {
        "id": "B-KJE",
        "name": "B-KJE",
        "max_ramp_weight": 75296,
        "max_takeoff_weight": 75069,
        "max_landing_weight": 65770,
        "max_zero_fuel_weight": 61688,
    },
    {
        "id": "B-KJF",
        "name": "B-KJF",
        "max_ramp_weight": 75296,
        "max_takeoff_weight": 75069,
        "max_landing_weight": 65770,
        "max_zero_fuel_weight": 61688,
    },
    {
        "id": "B-KJG",
        "name": "B-KJG",
        "max_ramp_weight": 75296,
        "max_takeoff_weight": 75069,
        "max_landing_weight": 65770,
        "max_zero_fuel_weight": 61688,
    },
    {
        "id": "B-KJH",
        "name": "B-KJH",
        "max_ramp_weight": 75296,
        "max_takeoff_weight": 75069,
        "max_landing_weight": 65770,
        "max_zero_fuel_weight": 61688,
    },
]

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
    """Create a new flight plan"""
    # Verify aircraft exists
    aircraft = next((a for a in aircraft_data if a["id"] == flight_plan_data.aircraftId), None)
    if not aircraft:
        raise HTTPException(status_code=400, detail="Invalid aircraft ID")
    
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
        burn_out_fuel=flight_plan_data.burnOutFuel
    )
    
    # Save to database
    flight_plan_dict = flight_plan.dict()
    result = await db.flight_plans.insert_one(flight_plan_dict)
    
    return flight_plan

@api_router.get("/flight-plans", response_model=List[FlightPlan])
async def get_flight_plans():
    """Get all flight plans"""
    flight_plans = await db.flight_plans.find().to_list(1000)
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