import React, { useState, useEffect } from 'react';
import { 
  Text, 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface FlightPlan {
  aircraftId: string;
  aircraftRegistration: string;
  flightNumber: string;
  from: string;
  to: string;
  date: string;
  flightPlanNumber: string;
  departureTime: string;
  arrivalTime: string;
  captainName: string;
  captainId: string;
  pilot2Name: string;
  pilot2Id: string;
  crewMembers: Array<{name: string, id: string, position: string}>;
  totalCrewCount: number;
  adults: number;
  infants: number;
  totalPaxCrew: number;
  checkInTime: string;
  endOfDuty: string;
  weatherFrom: string;
  weatherTo: string;
  comments: string;
  // Flight Details
  ongoingFlightNo: string;
  ongoingTripFuel: string;
  ongoingFlightPlanFuel: string;
  ongoingCruisingLevel: string;
  ongoingFlightTime: string;
  returnFlightNo: string;
  returnTripFuel: string;
  returnFlightPlanFuel: string;
  returnCruisingLevel: string;
  returnFlightTime: string;
  // Fuel Planning
  zfw: string;
  tripFuel: string;
  distanceAir: string;
  distanceGround: string;
  alternateDest: string;
  alternateFuel: string;
  cruisingLevel: string;
  flightTime: string;
  extraFuel: string;
  outgoingFlightNo: string;
  trip2Fuel: string;
  estimateZfw: string;
  finalZfw: string;
  currentFuel: string;
  cmr: string;
  v1: string;
  vr: string;
  v2: string;
  nadp1: boolean;
  nadp2: boolean;
  eoAlt: string;
  airportSpecialNotes: string;
  trip1Comments: string;
  trip2Comments: string;
}

interface AircraftData {
  id: string;
  name: string;
  basic_weight: number;
  basic_index: number;
  max_landing_weight: number;
  max_zero_fuel_weight: number;
  max_ramp_weight: number;
  max_takeoff_weight: number;
}

interface FuelCalculations {
  max_fuel: number;
  fuel_allowed: number;
  ideal_fuel: number;
  final_fuel: number;
  max_landing_weight: number;
  max_zero_fuel_weight: number;
  landing_fuel?: number;
  extra_fuel_time?: number;
  extra_time?: string;
}

export default function FlightPlanning() {
  const router = useRouter();
  const { aircraftId } = useLocalSearchParams();
  const [activeTab, setActiveTab] = useState('prebrief');
  const [showTakeOffSpeeds, setShowTakeOffSpeeds] = useState(false);
  const [taxiFuel, setTaxiFuel] = useState(0);
  const [flightPrefix, setFlightPrefix] = useState('HGB');
  const [tripTabs, setTripTabs] = useState(['trip1', 'trip2']);
  const [showTakeOffSpeedsPerTrip, setShowTakeOffSpeedsPerTrip] = useState<{[key: string]: boolean}>({});
  
  const [flightPlan, setFlightPlan] = useState<FlightPlan>({
    aircraftId: aircraftId as string || '',
    aircraftRegistration: '',
    flightNumber: '',
    from: '',
    to: '',
    date: new Date().toISOString().split('T')[0],
    flightPlanNumber: '',
    departureTime: '',
    arrivalTime: '',
    captainName: '',
    captainId: '',
    pilot2Name: '',
    pilot2Id: '',
    crewMembers: [{name: '', id: '', position: 'Crew 1'}],
    totalCrewCount: 0,
    adults: 0,
    infants: 0,
    totalPaxCrew: 0,
    checkInTime: '',
    endOfDuty: '',
    weatherFrom: '',
    weatherTo: '',
    comments: '',
    // Flight Details
    ongoingFlightNo: '',
    ongoingTripFuel: '',
    ongoingFlightPlanFuel: '',
    ongoingCruisingLevel: '',
    ongoingFlightTime: '',
    returnFlightNo: '',
    returnTripFuel: '',
    returnFlightPlanFuel: '',
    returnCruisingLevel: '',
    returnFlightTime: '',
    // Fuel Planning
    zfw: '',
    tripFuel: '',
    distanceAir: '',
    distanceGround: '',
    alternateDest: '',
    alternateFuel: '',
    cruisingLevel: '',
    flightTime: '',
    extraFuel: '',
    outgoingFlightNo: '',
    trip2Fuel: '',
    estimateZfw: '',
    finalZfw: '',
    currentFuel: '',
    cmr: '',
    v1: '',
    vr: '',
    v2: '',
    nadp1: false,
    nadp2: false,
    eoAlt: '',
    airportSpecialNotes: '',
    trip1Comments: '',
    trip2Comments: ''
  });

  const [aircraftData, setAircraftData] = useState<AircraftData | null>(null);
  const [fuelCalculations, setFuelCalculations] = useState<FuelCalculations | null>(null);

  useEffect(() => {
    fetchAircraftData();
    fetchSettings();
  }, [aircraftId]);

  useEffect(() => {
    if (aircraftData) {
      calculateFuel();
    }
  }, [flightPlan.tripFuel, flightPlan.estimateZfw, flightPlan.finalZfw, flightPlan.trip2Fuel, flightPlan.extraFuel, flightPlan.currentFuel, flightPlan.cmr, flightPlan.checkInTime, flightPlan.flightTime, aircraftData]);

  useEffect(() => {
    // Auto-calculate total crew and passengers
    const crewCount = (flightPlan.captainName ? 1 : 0) + (flightPlan.pilot2Name ? 1 : 0) + flightPlan.crewMembers.filter(crew => crew.name).length;
    const totalPaxCrew = flightPlan.adults + flightPlan.infants + crewCount;
    
    if (crewCount !== flightPlan.totalCrewCount || totalPaxCrew !== flightPlan.totalPaxCrew) {
      setFlightPlan(prev => ({
        ...prev,
        totalCrewCount: crewCount,
        totalPaxCrew: totalPaxCrew
      }));
    }
  }, [flightPlan.captainName, flightPlan.pilot2Name, flightPlan.crewMembers, flightPlan.adults, flightPlan.infants]);

  // Fetch taxi fuel when from airport changes
  useEffect(() => {
    if (flightPlan.from) {
      fetchTaxiFuel(flightPlan.from);
    }
  }, [flightPlan.from]);

  const fetchSettings = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/settings`);
      if (response.ok) {
        const data = await response.json();
        setFlightPrefix(data.flight_prefix || 'HGB');
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const fetchAircraftData = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/aircraft/${aircraftId}`);
      if (response.ok) {
        const data = await response.json();
        setAircraftData(data);
      }
    } catch (error) {
      console.error('Error fetching aircraft data:', error);
    }
  };

  const fetchTaxiFuel = async (airportCode: string) => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/airport-taxi-fuel/${airportCode}`);
      if (response.ok) {
        const data = await response.json();
        setTaxiFuel(data.taxi_fuel);
      } else {
        setTaxiFuel(0);
      }
    } catch (error) {
      console.error('Error fetching taxi fuel:', error);
      setTaxiFuel(0);
    }
  };

  const calculateFuel = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/calculate-fuel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(flightPlan),
      });

      if (response.ok) {
        const data = await response.json();
        setFuelCalculations(data.calculations);
        
        if (data.end_of_duty && data.end_of_duty !== flightPlan.endOfDuty) {
          setFlightPlan(prev => ({
            ...prev,
            endOfDuty: data.end_of_duty
          }));
        }
      }
    } catch (error) {
      console.error('Error calculating fuel:', error);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Form',
      'Are you sure you want to reset all fields? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Reset', 
          style: 'destructive',
          onPress: () => {
            setFlightPlan({
              aircraftId: aircraftId as string || '',
              aircraftRegistration: '',
              flightNumber: '',
              from: '',
              to: '',
              date: new Date().toISOString().split('T')[0],
              flightPlanNumber: '',
              departureTime: '',
              arrivalTime: '',
              captainName: '',
              captainId: '',
              pilot2Name: '',
              pilot2Id: '',
              crewMembers: [{name: '', id: '', position: 'Crew 1'}],
              totalCrewCount: 0,
              adults: 0,
              infants: 0,
              totalPaxCrew: 0,
              checkInTime: '',
              endOfDuty: '',
              weatherFrom: '',
              weatherTo: '',
              comments: '',
              ongoingFlightNo: '',
              ongoingTripFuel: '',
              ongoingFlightPlanFuel: '',
              ongoingCruisingLevel: '',
              ongoingFlightTime: '',
              returnFlightNo: '',
              returnTripFuel: '',
              returnFlightPlanFuel: '',
              returnCruisingLevel: '',
              returnFlightTime: '',
              zfw: '',
              tripFuel: '',
              distanceAir: '',
              distanceGround: '',
              alternateDest: '',
              alternateFuel: '',
              cruisingLevel: '',
              flightTime: '',
              extraFuel: '',
              outgoingFlightNo: '',
              trip2Fuel: '',
              estimateZfw: '',
              finalZfw: '',
              currentFuel: '',
              cmr: '',
              v1: '',
              vr: '',
              v2: '',
              nadp1: false,
              nadp2: false,
              eoAlt: '',
              airportSpecialNotes: '',
              trip1Comments: '',
              trip2Comments: ''
            });
            setFuelCalculations(null);
          }
        }
      ]
    );
  };

  const handleInputChange = (field: keyof FlightPlan, value: string | number | boolean) => {
    setFlightPlan(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCrewMemberChange = (index: number, field: 'name' | 'id', value: string) => {
    const updatedCrew = [...flightPlan.crewMembers];
    updatedCrew[index] = { ...updatedCrew[index], [field]: value };
    setFlightPlan(prev => ({
      ...prev,
      crewMembers: updatedCrew
    }));
  };

  const addCrewMember = () => {
    const newCrewMember = { name: '', id: '', position: `Crew ${flightPlan.crewMembers.length + 1}` };
    setFlightPlan(prev => ({
      ...prev,
      crewMembers: [...prev.crewMembers, newCrewMember]
    }));
  };

  const handleSave = async () => {
    if (!flightPlan.from || !flightPlan.to || !flightPlan.flightPlanNumber) {
      Alert.alert('Missing Information', 'Please fill in From, To, and Flight Plan Number fields.');
      return;
    }

    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/flight-plans`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(flightPlan),
      });

      if (response.ok) {
        Alert.alert('Success', 'Flight plan saved successfully!', [
          { text: 'View Saved Plans', onPress: () => router.push('/saved-plans') },
          { text: 'New Plan', onPress: () => router.push('/') }
        ]);
      } else {
        Alert.alert('Error', 'Failed to save flight plan. Please try again.');
      }
    } catch (error) {
      console.error('Error saving flight plan:', error);
      Alert.alert('Error', 'Failed to save flight plan. Please check your connection.');
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'prebrief':
        return renderPreBriefTab();
      case 'fuel':
        return renderFuelPlanningTab();
      case 'trip1':
        return renderTrip1Tab();
      case 'trip2':
        return renderTrip2Tab();
      default:
        return renderPreBriefTab();
    }
  };

  const renderPreBriefTab = () => (
    <View style={styles.tabContent}>
      {/* Aircraft Identification & Flight Number */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Aircraft Identification</Text>
        <View style={styles.readOnlyInput}>
          <Text style={styles.readOnlyText}>{aircraftId}</Text>
        </View>
        {aircraftData && (
          <View style={styles.aircraftInfo}>
            <Text style={styles.infoText}>
              Basic Weight: {aircraftData.basic_weight.toLocaleString()} kg | Basic Index: {aircraftData.basic_index}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Flight Number</Text>
        <TextInput
          style={styles.input}
          value={flightPlan.flightNumber}
          onChangeText={(value) => handleInputChange('flightNumber', value)}
          placeholder="e.g., CA1234"
          placeholderTextColor="#64748b"
          autoCapitalize="characters"
        />
      </View>

      {/* From and To */}
      <View style={styles.rowContainer}>
        <View style={[styles.formGroup, styles.halfWidth]}>
          <Text style={styles.label}>From</Text>
          <TextInput
            style={styles.input}
            value={flightPlan.from}
            onChangeText={(value) => handleInputChange('from', value)}
            placeholder="ICAO/IATA Code"
            placeholderTextColor="#64748b"
            autoCapitalize="characters"
            maxLength={4}
          />
        </View>
        
        <View style={[styles.formGroup, styles.halfWidth]}>
          <Text style={styles.label}>To</Text>
          <TextInput
            style={styles.input}
            value={flightPlan.to}
            onChangeText={(value) => handleInputChange('to', value)}
            placeholder="ICAO/IATA Code"
            placeholderTextColor="#64748b"
            autoCapitalize="characters"
            maxLength={4}
          />
        </View>
      </View>

      {/* Pilots Section */}
      <View style={styles.sectionHeader}>
        <Ionicons name="people" size={20} color="#60a5fa" />
        <Text style={styles.sectionTitle}>Pilots</Text>
      </View>

      <View style={styles.pilotRow}>
        <View style={[styles.formGroup, styles.pilotName]}>
          <Text style={styles.label}>Captain</Text>
          <TextInput
            style={styles.input}
            value={flightPlan.captainName}
            onChangeText={(value) => handleInputChange('captainName', value)}
            placeholder="Captain Name"
            placeholderTextColor="#64748b"
            autoCapitalize="words"
          />
        </View>
        <View style={[styles.formGroup, styles.pilotId]}>
          <Text style={styles.label}>ID No.</Text>
          <TextInput
            style={styles.input}
            value={flightPlan.captainId}
            onChangeText={(value) => handleInputChange('captainId', value)}
            placeholder="ID"
            placeholderTextColor="#64748b"
          />
        </View>
      </View>

      <View style={styles.pilotRow}>
        <View style={[styles.formGroup, styles.pilotName]}>
          <Text style={styles.label}>Pilot 2</Text>
          <TextInput
            style={styles.input}
            value={flightPlan.pilot2Name}
            onChangeText={(value) => handleInputChange('pilot2Name', value)}
            placeholder="Pilot 2 Name"
            placeholderTextColor="#64748b"
            autoCapitalize="words"
          />
        </View>
        <View style={[styles.formGroup, styles.pilotId]}>
          <Text style={styles.label}>ID No.</Text>
          <TextInput
            style={styles.input}
            value={flightPlan.pilot2Id}
            onChangeText={(value) => handleInputChange('pilot2Id', value)}
            placeholder="ID"
            placeholderTextColor="#64748b"
          />
        </View>
      </View>

      {/* Cabin Crew Section */}
      <View style={styles.sectionHeader}>
        <Ionicons name="person-add" size={20} color="#60a5fa" />
        <Text style={styles.sectionTitle}>Cabin Crew</Text>
      </View>

      {flightPlan.crewMembers.map((crew, index) => (
        <View key={index} style={styles.pilotRow}>
          <View style={[styles.formGroup, styles.pilotName]}>
            <Text style={styles.label}>{crew.position}</Text>
            <TextInput
              style={styles.input}
              value={crew.name}
              onChangeText={(value) => handleCrewMemberChange(index, 'name', value)}
              placeholder="Crew Name"
              placeholderTextColor="#64748b"
              autoCapitalize="words"
            />
          </View>
          <View style={[styles.formGroup, styles.pilotId]}>
            <Text style={styles.label}>ID No.</Text>
            <TextInput
              style={styles.input}
              value={crew.id}
              onChangeText={(value) => handleCrewMemberChange(index, 'id', value)}
              placeholder="ID"
              placeholderTextColor="#64748b"
            />
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.addCrewButton} onPress={addCrewMember}>
        <Ionicons name="add-circle" size={20} color="#10b981" />
        <Text style={styles.addCrewText}>Add Crew Member</Text>
      </TouchableOpacity>

      {/* Total Pax + Crew Section */}
      <View style={styles.soulsSection}>
        <Text style={styles.sectionTitle}>Total Pax + Crew</Text>
        
        <View style={styles.rowContainer}>
          <View style={[styles.formGroup, styles.quarterWidth]}>
            <Text style={styles.label}>Adults</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.adults.toString()}
              onChangeText={(value) => handleInputChange('adults', parseInt(value) || 0)}
              placeholder="0"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
            />
          </View>
          
          <View style={[styles.formGroup, styles.quarterWidth]}>
            <Text style={styles.label}>Infants</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.infants.toString()}
              onChangeText={(value) => handleInputChange('infants', parseInt(value) || 0)}
              placeholder="0"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
            />
          </View>
          
          <View style={[styles.formGroup, styles.quarterWidth]}>
            <Text style={styles.label}>Total Crew</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>{flightPlan.totalCrewCount}</Text>
            </View>
          </View>
          
          <View style={[styles.formGroup, styles.quarterWidth]}>
            <Text style={styles.label}>Total</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>{flightPlan.totalPaxCrew}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Flight Details Section */}
      <View style={styles.sectionDivider}>
        <Text style={styles.sectionTitle}>Flight Details</Text>
      </View>

      <View style={styles.flightDetailsContainer}>
        {/* Ongoing Trip */}
        <View style={styles.tripSection}>
          <Text style={styles.tripTitle}>Ongoing Trip</Text>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>{flightPrefix} Flight No.</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.ongoingFlightNo}
              onChangeText={(value) => handleInputChange('ongoingFlightNo', value)}
              placeholder={`${flightPrefix}123`}
              placeholderTextColor="#64748b"
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.rowContainer}>
            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={styles.label}>Trip Fuel</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.ongoingTripFuel}
                onChangeText={(value) => handleInputChange('ongoingTripFuel', value)}
                placeholder="Trip fuel"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
              />
            </View>
            
            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={styles.label}>Flight Plan Fuel</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.ongoingFlightPlanFuel}
                onChangeText={(value) => handleInputChange('ongoingFlightPlanFuel', value)}
                placeholder="Plan fuel"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.rowContainer}>
            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={styles.label}>Cruising Level (Feet)</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.ongoingCruisingLevel}
                onChangeText={(value) => handleInputChange('ongoingCruisingLevel', value)}
                placeholder="35000"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
              />
            </View>
            
            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={styles.label}>Flight Time (HH:MM)</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.ongoingFlightTime}
                onChangeText={(value) => handleInputChange('ongoingFlightTime', value)}
                placeholder="02:30"
                placeholderTextColor="#64748b"
                maxLength={5}
              />
            </View>
          </View>
        </View>

        {/* Return Trip */}
        <View style={styles.tripSection}>
          <Text style={styles.tripTitle}>Return Trip</Text>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>{flightPrefix} Flight No.</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.returnFlightNo}
              onChangeText={(value) => handleInputChange('returnFlightNo', value)}
              placeholder={`${flightPrefix}124`}
              placeholderTextColor="#64748b"
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.rowContainer}>
            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={styles.label}>Trip Fuel</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.returnTripFuel}
                onChangeText={(value) => handleInputChange('returnTripFuel', value)}
                placeholder="Trip fuel"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
              />
            </View>
            
            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={styles.label}>Flight Plan Fuel</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.returnFlightPlanFuel}
                onChangeText={(value) => handleInputChange('returnFlightPlanFuel', value)}
                placeholder="Plan fuel"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.rowContainer}>
            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={styles.label}>Cruising Level (Feet)</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.returnCruisingLevel}
                onChangeText={(value) => handleInputChange('returnCruisingLevel', value)}
                placeholder="35000"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
              />
            </View>
            
            <View style={[styles.formGroup, styles.halfWidth]}>
              <Text style={styles.label}>Flight Time (HH:MM)</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.returnFlightTime}
                onChangeText={(value) => handleInputChange('returnFlightTime', value)}
                placeholder="02:45"
                placeholderTextColor="#64748b"
                maxLength={5}
              />
            </View>
          </View>
        </View>
      </View>

      {/* Weather Section */}
      <View style={styles.sectionDivider}>
        <Text style={styles.sectionTitle}>Weather Information</Text>
      </View>

      <View style={styles.rowContainer}>
        <View style={[styles.formGroup, styles.halfWidth]}>
          <Text style={styles.label}>Weather From</Text>
          <TextInput
            style={styles.input}
            value={flightPlan.weatherFrom}
            onChangeText={(value) => handleInputChange('weatherFrom', value)}
            placeholder="Weather conditions"
            placeholderTextColor="#64748b"
            multiline
            numberOfLines={2}
          />
        </View>
        
        <View style={[styles.formGroup, styles.halfWidth]}>
          <Text style={styles.label}>Weather To</Text>
          <TextInput
            style={styles.input}
            value={flightPlan.weatherTo}
            onChangeText={(value) => handleInputChange('weatherTo', value)}
            placeholder="Weather conditions"
            placeholderTextColor="#64748b"
            multiline
            numberOfLines={2}
          />
        </View>
      </View>

      {/* Comments Section */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Comments</Text>
        <TextInput
          style={[styles.input, styles.commentInput]}
          value={flightPlan.comments}
          onChangeText={(value) => handleInputChange('comments', value)}
          placeholder="Additional notes, remarks, or special instructions..."
          placeholderTextColor="#64748b"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>
    </View>
  );

  const renderFuelPlanningTab = () => (
    <View style={styles.tabContent}>
      <View style={styles.noteContainer}>
        <Text style={styles.noteText}>1.2kg 30 mins</Text>
      </View>

      {/* Fuel Calculation Section 1 */}
      <View style={styles.fuelSection}>
        <View style={styles.rowContainer}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Maximum Landing Weight</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>
                {aircraftData ? aircraftData.max_landing_weight.toLocaleString() : '--,---'} kg
              </Text>
            </View>
          </View>
          
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Trip Fuel</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.tripFuel}
              onChangeText={(value) => handleInputChange('tripFuel', value)}
              placeholder="Trip fuel in kg"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Max Fuel (MLW - 300kg + Trip Fuel + 500kg)</Text>
          <View style={styles.readOnlyInput}>
            <Text style={styles.readOnlyText}>
              {fuelCalculations ? fuelCalculations.max_fuel.toLocaleString() : '--,---'} kg
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.spacer} />

      {/* Fuel Calculation Section 2 */}
      <View style={styles.fuelSection}>
        <View style={styles.rowContainer}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Max Fuel</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>
                {fuelCalculations ? fuelCalculations.max_fuel.toLocaleString() : '--,---'} kg
              </Text>
            </View>
          </View>
          
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Estimate ZFW</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.estimateZfw}
              onChangeText={(value) => handleInputChange('estimateZfw', value)}
              placeholder="Estimate ZFW in kg"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Fuel Allowed (Max Fuel - Estimate ZFW)</Text>
          <View style={styles.readOnlyInput}>
            <Text style={styles.readOnlyText}>
              {fuelCalculations ? fuelCalculations.fuel_allowed.toLocaleString() : '--,---'} kg
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.spacer} />

      {/* Standby Fuel Section */}
      <View style={styles.fuelSection}>
        <Text style={styles.sectionTitle}>Standby Fuel</Text>
        
        <View style={styles.rowContainer}>
          <View style={[styles.formGroup, styles.thirdWidth]}>
            <Text style={styles.label}>Trip Fuel 2</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.trip2Fuel}
              onChangeText={(value) => handleInputChange('trip2Fuel', value)}
              placeholder="Return trip fuel"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
            />
          </View>
          
          <View style={[styles.formGroup, styles.thirdWidth]}>
            <Text style={styles.label}>Trip Fuel 1</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>
                {flightPlan.tripFuel || '--,---'} kg
              </Text>
            </View>
          </View>
          
          <View style={[styles.formGroup, styles.thirdWidth]}>
            <Text style={styles.label}>Extra Fuel</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.extraFuel}
              onChangeText={(value) => handleInputChange('extraFuel', value)}
              placeholder="Extra fuel"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Ideal Fuel (Trip 2 + (Trip 1 + 200kg) + Extra)</Text>
          <View style={styles.readOnlyInput}>
            <Text style={styles.readOnlyText}>
              {fuelCalculations ? fuelCalculations.ideal_fuel.toLocaleString() : '--,---'} kg
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.spacer} />

      {/* Final Fuel Section */}
      <View style={styles.fuelSection}>
        <View style={styles.rowContainer}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Max Fuel</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>
                {fuelCalculations ? fuelCalculations.max_fuel.toLocaleString() : '--,---'} kg
              </Text>
            </View>
          </View>
          
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Final ZFW</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.finalZfw}
              onChangeText={(value) => handleInputChange('finalZfw', value)}
              placeholder="Final ZFW in kg"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Final Fuel (Max Fuel - Final ZFW)</Text>
          <View style={styles.readOnlyInput}>
            <Text style={styles.readOnlyText}>
              {fuelCalculations ? fuelCalculations.final_fuel.toLocaleString() : '--,---'} kg
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  const renderTrip1Tab = () => (
    <View style={styles.tabContent}>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Aircraft Identification</Text>
        <View style={styles.readOnlyInput}>
          <Text style={styles.readOnlyText}>{aircraftId}</Text>
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Flight No.</Text>
        <TextInput
          style={styles.input}
          value={flightPlan.outgoingFlightNo}
          onChangeText={(value) => handleInputChange('outgoingFlightNo', value)}
          placeholder="Flight number"
          placeholderTextColor="#64748b"
          autoCapitalize="characters"
        />
      </View>

      {/* Aircraft Weights */}
      <View style={styles.weightsSection}>
        <View style={styles.rowContainer}>
          <View style={[styles.formGroup, styles.thirdWidth]}>
            <Text style={styles.label}>Ramp Weight</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>
                {aircraftData ? aircraftData.max_ramp_weight.toLocaleString() : '--,---'} kg
              </Text>
            </View>
          </View>
          
          <View style={[styles.formGroup, styles.thirdWidth]}>
            <Text style={styles.label}>M T/Off Weight</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>
                {aircraftData ? aircraftData.max_takeoff_weight.toLocaleString() : '--,---'} kg
              </Text>
            </View>
          </View>
          
          <View style={[styles.formGroup, styles.thirdWidth]}>
            <Text style={styles.label}>LDG Weight</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>
                {aircraftData ? aircraftData.max_landing_weight.toLocaleString() : '--,---'} kg
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Airport Taxi Out Fuel</Text>
          <View style={styles.readOnlyInput}>
            <Text style={styles.readOnlyText}>{taxiFuel} kg</Text>
          </View>
        </View>
      </View>

      {/* TakeOFF Section */}
      <View style={styles.speedsSection}>
        <TouchableOpacity 
          style={styles.speedsToggle}
          onPress={() => setShowTakeOffSpeeds(!showTakeOffSpeeds)}
        >
          <Text style={styles.speedsToggleText}>TakeOFF</Text>
          <Ionicons 
            name={showTakeOffSpeeds ? "chevron-up" : "chevron-down"} 
            size={20} 
            color="#60a5fa" 
          />
        </TouchableOpacity>

        {showTakeOffSpeeds && (
          <View style={styles.speedsContent}>
            <View style={styles.rowContainer}>
              <View style={[styles.formGroup, styles.thirdWidth]}>
                <Text style={styles.speedLabel}>V1</Text>
                <TextInput
                  style={[styles.input, styles.speedInput]}
                  value={flightPlan.v1}
                  onChangeText={(value) => handleInputChange('v1', value)}
                  placeholder="V1"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                />
              </View>
              
              <View style={[styles.formGroup, styles.thirdWidth]}>
                <Text style={styles.speedLabel}>VR</Text>
                <TextInput
                  style={[styles.input, styles.speedInput]}
                  value={flightPlan.vr}
                  onChangeText={(value) => handleInputChange('vr', value)}
                  placeholder="VR"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                />
              </View>
              
              <View style={[styles.formGroup, styles.thirdWidth]}>
                <Text style={styles.speedLabel}>V2</Text>
                <TextInput
                  style={[styles.input, styles.speedInput]}
                  value={flightPlan.v2}
                  onChangeText={(value) => handleInputChange('v2', value)}
                  placeholder="V2"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.nadpContainer}>
              <View style={styles.nadpRow}>
                <TouchableOpacity 
                  style={[styles.nadpButton, flightPlan.nadp1 && styles.nadpButtonActive]}
                  onPress={() => handleInputChange('nadp1', !flightPlan.nadp1)}
                >
                  <Text style={[styles.nadpText, flightPlan.nadp1 && styles.nadpTextActive]}>NADP 1</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[styles.nadpButton, flightPlan.nadp2 && styles.nadpButtonActive]}
                  onPress={() => handleInputChange('nadp2', !flightPlan.nadp2)}
                >
                  <Text style={[styles.nadpText, flightPlan.nadp2 && styles.nadpTextActive]}>NADP 2</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>EO Alt (feet)</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.eoAlt}
                onChangeText={(value) => handleInputChange('eoAlt', value)}
                placeholder="Engine Out Altitude in feet"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
              />
            </View>
          </View>
        )}
      </View>

      {/* Airport Special Notes */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Airport Special Notes</Text>
        <TextInput
          style={[styles.input, styles.commentInput]}
          value={flightPlan.airportSpecialNotes}
          onChangeText={(value) => handleInputChange('airportSpecialNotes', value)}
          placeholder="Special notes for this airport..."
          placeholderTextColor="#64748b"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>

      {/* Fuel Calculations for Trip */}
      <View style={styles.tripFuelSection}>
        <View style={styles.rowContainer}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Final ZFW</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>
                {flightPlan.finalZfw ? parseFloat(flightPlan.finalZfw).toLocaleString() : '--,---'} kg
              </Text>
            </View>
          </View>
          
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Current Fuel</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.currentFuel}
              onChangeText={(value) => handleInputChange('currentFuel', value)}
              placeholder="Current fuel in kg"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.rowContainer}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>CMR</Text>
            <TextInput
              style={styles.input}
              value={flightPlan.cmr}
              onChangeText={(value) => handleInputChange('cmr', value)}
              placeholder="CMR in kg"
              placeholderTextColor="#64748b"
              keyboardType="numeric"
            />
          </View>
          
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Landing Fuel</Text>
            <View style={styles.readOnlyInput}>
              <Text style={styles.readOnlyText}>
                {fuelCalculations && fuelCalculations.landing_fuel ? fuelCalculations.landing_fuel.toLocaleString() : '--,---'} kg
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Extra Fuel (Landing - CMR)</Text>
          <View style={styles.readOnlyInput}>
            <Text style={styles.readOnlyText}>
              {fuelCalculations && fuelCalculations.extra_fuel_time ? 
                `${fuelCalculations.extra_fuel_time.toLocaleString()} kg (${fuelCalculations.extra_time || '--:--'})` : '--,--- kg (--:--)'}
            </Text>
          </View>
        </View>
      </View>

      {/* Comments Section */}
      <View style={styles.formGroup}>
        <Text style={styles.label}>Comments</Text>
        <TextInput
          style={[styles.input, styles.commentInput]}
          value={flightPlan.trip1Comments}
          onChangeText={(value) => handleInputChange('trip1Comments', value)}
          placeholder="Trip 1 specific comments and notes..."
          placeholderTextColor="#64748b"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>
    </View>
  );

  const renderTrip2Tab = () => (
    <View style={styles.tabContent}>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Trip 2 Comments</Text>
        <TextInput
          style={[styles.input, styles.commentInput]}
          value={flightPlan.trip2Comments}
          onChangeText={(value) => handleInputChange('trip2Comments', value)}
          placeholder="Trip 2 specific comments and notes..."
          placeholderTextColor="#64748b"
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>

      <View style={styles.comingSoonContainer}>
        <Ionicons name="construct-outline" size={48} color="#60a5fa" />
        <Text style={styles.comingSoonTitle}>Trip 2 Details</Text>
        <Text style={styles.comingSoonText}>
          Additional trip planning features will be available here for multi-leg flights and return journeys.
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#1a365d" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#60a5fa" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Flight Planning</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={handleReset} style={styles.resetButton}>
            <Ionicons name="refresh" size={20} color="#ef4444" />
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
            <Ionicons name="save" size={24} color="#10b981" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'prebrief' && styles.activeTab]}
          onPress={() => setActiveTab('prebrief')}
        >
          <Text style={[styles.tabText, activeTab === 'prebrief' && styles.activeTabText]}>
            Pre Brief
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'fuel' && styles.activeTab]}
          onPress={() => setActiveTab('fuel')}
        >
          <Text style={[styles.tabText, activeTab === 'fuel' && styles.activeTabText]}>
            Fuel Planning
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'trip1' && styles.activeTab]}
          onPress={() => setActiveTab('trip1')}
        >
          <Text style={[styles.tabText, activeTab === 'trip1' && styles.activeTabText]}>
            Trip 1
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'trip2' && styles.activeTab]}
          onPress={() => setActiveTab('trip2')}
        >
          <Text style={[styles.tabText, activeTab === 'trip2' && styles.activeTabText]}>
            Trip 2
          </Text>
          <Ionicons name="add" size={16} color={activeTab === 'trip2' ? '#fff' : '#94a3b8'} style={{ marginLeft: 4 }} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView 
          style={styles.container} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formContainer}>
            {renderTabContent()}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#1a365d',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  resetButtonText: {
    color: '#ef4444',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  saveButton: {
    padding: 8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#334155',
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 6,
    marginHorizontal: 2,
    marginVertical: 2,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  activeTab: {
    backgroundColor: '#3b82f6',
  },
  tabText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
    fontWeight: '600',
  },
  keyboardContainer: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  formContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  tabContent: {
    flex: 1,
  },
  formGroup: {
    marginBottom: 20,
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  thirdWidth: {
    width: '31%',
  },
  quarterWidth: {
    width: '23%',
  },
  pilotName: {
    width: '68%',
  },
  pilotId: {
    width: '28%',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e2e8f0',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#475569',
  },
  commentInput: {
    minHeight: 80,
    paddingTop: 12,
  },
  readOnlyInput: {
    backgroundColor: '#1e293b',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  readOnlyText: {
    fontSize: 16,
    color: '#94a3b8',
  },
  aircraftInfo: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#0f172a',
    borderRadius: 6,
  },
  infoText: {
    fontSize: 14,
    color: '#60a5fa',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#60a5fa',
    marginLeft: 8,
  },
  sectionDivider: {
    marginVertical: 24,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#475569',
  },
  pilotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  addCrewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#10b981',
    marginBottom: 16,
  },
  addCrewText: {
    color: '#10b981',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  soulsSection: {
    marginVertical: 16,
    padding: 16,
    backgroundColor: '#0f172a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  flightDetailsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tripSection: {
    width: '48%',
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  tripTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#60a5fa',
    marginBottom: 16,
    textAlign: 'center',
  },
  noteContainer: {
    backgroundColor: '#fbbf24',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'center',
    marginBottom: 16,
  },
  noteText: {
    color: '#92400e',
    fontSize: 14,
    fontWeight: '600',
  },
  fuelSection: {
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 16,
  },
  spacer: {
    height: 16,
  },
  weightsSection: {
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 16,
  },
  speedsSection: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    marginBottom: 16,
    overflow: 'hidden',
  },
  speedsToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#1e293b',
  },
  speedsToggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#60a5fa',
  },
  speedsContent: {
    padding: 16,
  },
  speedLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginBottom: 8,
    textAlign: 'center',
  },
  speedInput: {
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
  },
  nadpContainer: {
    marginVertical: 16,
  },
  nadpRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  nadpButton: {
    backgroundColor: '#334155',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#475569',
  },
  nadpButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#60a5fa',
  },
  nadpText: {
    color: '#94a3b8',
    fontSize: 16,
    fontWeight: '600',
  },
  nadpTextActive: {
    color: '#fff',
  },
  tripFuelSection: {
    backgroundColor: '#0f172a',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
    marginTop: 16,
  },
  comingSoonContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  comingSoonTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginTop: 16,
    marginBottom: 8,
  },
  comingSoonText: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 24,
  },
});