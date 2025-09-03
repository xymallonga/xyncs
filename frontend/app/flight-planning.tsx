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
  from: string;
  to: string;
  date: string;
  flightPlanNumber: string;
  departureTime: string;
  arrivalTime: string;
  crewMembers: string[];
  adults: number;
  infants: number;
  totalCrew: number;
  totalSouls: number;
  checkInTime: string;
  endOfDuty: string;
  weatherFrom: string;
  weatherTo: string;
  comments: string;
  zfw: string;
  burnOutFuel: string;
  distanceAirGrnd: string;
  alternateDestFuel: string;
  cruisingLevel: string;
  flightTime: string;
  returnSectorBurnout: string;
  extraFuel: string;
}

interface AircraftData {
  id: string;
  name: string;
  basic_weight: number;
  basic_index: number;
  max_landing_weight: number;
  max_zero_fuel_weight: number;
}

interface FuelCalculations {
  max_fuel: number;
  fuel_allowed: number;
  fuel_required: number;
  ideal_fuel: number;
  final_fuel: number;
  max_landing_weight: number;
  max_zero_fuel_weight: number;
}

export default function FlightPlanning() {
  const router = useRouter();
  const { aircraftId } = useLocalSearchParams();
  
  const [flightPlan, setFlightPlan] = useState<FlightPlan>({
    aircraftId: aircraftId as string || '',
    from: '',
    to: '',
    date: new Date().toISOString().split('T')[0],
    flightPlanNumber: '',
    departureTime: '',
    arrivalTime: '',
    crewMembers: ['', '', '', '', '', '', '', ''],
    adults: 0,
    infants: 0,
    totalCrew: 0,
    totalSouls: 0,
    checkInTime: '',
    endOfDuty: '',
    weatherFrom: '',
    weatherTo: '',
    comments: '',
    zfw: '',
    burnOutFuel: '',
    distanceAirGrnd: '',
    alternateDestFuel: '',
    cruisingLevel: '',
    flightTime: '',
    returnSectorBurnout: '',
    extraFuel: ''
  });

  const [aircraftData, setAircraftData] = useState<AircraftData | null>(null);
  const [fuelCalculations, setFuelCalculations] = useState<FuelCalculations | null>(null);

  useEffect(() => {
    fetchAircraftData();
  }, [aircraftId]);

  useEffect(() => {
    if (aircraftData && (flightPlan.zfw || flightPlan.burnOutFuel || flightPlan.returnSectorBurnout || flightPlan.extraFuel || flightPlan.checkInTime || flightPlan.flightTime)) {
      calculateFuel();
    }
  }, [flightPlan.zfw, flightPlan.burnOutFuel, flightPlan.returnSectorBurnout, flightPlan.extraFuel, flightPlan.checkInTime, flightPlan.flightTime, aircraftData]);

  useEffect(() => {
    // Calculate total souls when passenger numbers or crew change
    const totalSouls = flightPlan.adults + flightPlan.infants + flightPlan.totalCrew;
    if (totalSouls !== flightPlan.totalSouls) {
      setFlightPlan(prev => ({
        ...prev,
        totalSouls: totalSouls
      }));
    }
  }, [flightPlan.adults, flightPlan.infants, flightPlan.totalCrew]);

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
        
        // Update end of duty time if calculated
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
              from: '',
              to: '',
              date: new Date().toISOString().split('T')[0],
              flightPlanNumber: '',
              departureTime: '',
              arrivalTime: '',
              crewMembers: ['', '', '', '', '', '', '', ''],
              adults: 0,
              infants: 0,
              totalCrew: 0,
              totalSouls: 0,
              checkInTime: '',
              endOfDuty: '',
              weatherFrom: '',
              weatherTo: '',
              comments: '',
              zfw: '',
              burnOutFuel: '',
              distanceAirGrnd: '',
              alternateDestFuel: '',
              cruisingLevel: '',
              flightTime: '',
              returnSectorBurnout: '',
              extraFuel: ''
            });
            setFuelCalculations(null);
          }
        }
      ]
    );
  };

  const handleInputChange = (field: keyof FlightPlan, value: string | number) => {
    setFlightPlan(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleCrewMemberChange = (index: number, value: string) => {
    const updatedCrew = [...flightPlan.crewMembers];
    updatedCrew[index] = value;
    setFlightPlan(prev => ({
      ...prev,
      crewMembers: updatedCrew
    }));
  };

  const handleSave = async () => {
    // Basic validation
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
            
            {/* Aircraft Identification & Basic Data */}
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

            {/* From and To */}
            <View style={styles.rowContainer}>
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>From</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.from}
                  onChangeText={(value) => handleInputChange('from', value)}
                  placeholder="ICAO Code"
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
                  placeholder="ICAO Code"
                  placeholderTextColor="#64748b"
                  autoCapitalize="characters"
                  maxLength={4}
                />
              </View>
            </View>

            {/* Date and Flight Plan Number */}
            <View style={styles.rowContainer}>
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Date Today</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.date}
                  onChangeText={(value) => handleInputChange('date', value)}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#64748b"
                />
              </View>
              
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Flight Plan Number</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.flightPlanNumber}
                  onChangeText={(value) => handleInputChange('flightPlanNumber', value)}
                  placeholder="FPL123"
                  placeholderTextColor="#64748b"
                  autoCapitalize="characters"
                />
              </View>
            </View>

            {/* Departure and Arrival Times */}
            <View style={styles.rowContainer}>
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Departure Time (Zulu)</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.departureTime}
                  onChangeText={(value) => handleInputChange('departureTime', value)}
                  placeholder="0800Z"
                  placeholderTextColor="#64748b"
                  maxLength={5}
                />
              </View>
              
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Arrival Time (Zulu)</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.arrivalTime}
                  onChangeText={(value) => handleInputChange('arrivalTime', value)}
                  placeholder="1200Z"
                  placeholderTextColor="#64748b"
                  maxLength={5}
                />
              </View>
            </View>

            {/* Crew Member List */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Crew Member List</Text>
              <View style={styles.crewContainer}>
                {flightPlan.crewMembers.map((member, index) => (
                  <TextInput
                    key={index}
                    style={styles.crewInput}
                    value={member}
                    onChangeText={(value) => handleCrewMemberChange(index, value)}
                    placeholder={`Crew Member ${index + 1}`}
                    placeholderTextColor="#64748b"
                    autoCapitalize="words"
                  />
                ))}
              </View>
            </View>

            {/* Passengers and Total Souls Section */}
            <View style={styles.soulsSection}>
              <Text style={styles.sectionTitle}>Passengers & Souls on Board</Text>
              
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
                  <TextInput
                    style={styles.input}
                    value={flightPlan.totalCrew.toString()}
                    onChangeText={(value) => handleInputChange('totalCrew', parseInt(value) || 0)}
                    placeholder="0"
                    placeholderTextColor="#64748b"
                    keyboardType="numeric"
                  />
                </View>
                
                <View style={[styles.formGroup, styles.quarterWidth]}>
                  <Text style={styles.label}>Total Souls</Text>
                  <View style={styles.readOnlyInput}>
                    <Text style={styles.readOnlyText}>{flightPlan.totalSouls}</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Check-in and End of Duty */}
            <View style={styles.rowContainer}>
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Check-in Time (HH:MM)</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.checkInTime}
                  onChangeText={(value) => handleInputChange('checkInTime', value)}
                  placeholder="06:00"
                  placeholderTextColor="#64748b"
                  maxLength={5}
                />
              </View>
              
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>End of Duty (HH:MM)</Text>
                <View style={styles.readOnlyInput}>
                  <Text style={styles.readOnlyText}>{flightPlan.endOfDuty || '--:--'}</Text>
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

            {/* Flight Parameters Section */}
            <View style={styles.sectionDivider}>
              <Text style={styles.sectionTitle}>Flight Parameters</Text>
            </View>

            {/* ZFW */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>ZFW (kg)</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.zfw}
                onChangeText={(value) => handleInputChange('zfw', value)}
                placeholder="Zero Fuel Weight in kg"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
              />
            </View>

            {/* Burn Out Fuel */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Burn Out Fuel (kg)</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.burnOutFuel}
                onChangeText={(value) => handleInputChange('burnOutFuel', value)}
                placeholder="Fuel burn in kg"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
              />
            </View>

            {/* Distance and Alternate */}
            <View style={styles.rowContainer}>
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Distance AIR/GRND (NM)</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.distanceAirGrnd}
                  onChangeText={(value) => handleInputChange('distanceAirGrnd', value)}
                  placeholder="Distance in NM"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                />
              </View>
              
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Alternate Dest/Fuel</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.alternateDestFuel}
                  onChangeText={(value) => handleInputChange('alternateDestFuel', value)}
                  placeholder="VHHH/2500kg"
                  placeholderTextColor="#64748b"
                />
              </View>
            </View>

            {/* Cruising Level and Time */}
            <View style={styles.rowContainer}>
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Cruising LVL</Text>
                <View style={styles.levelInputContainer}>
                  <Text style={styles.levelPrefix}>FL</Text>
                  <TextInput
                    style={styles.levelInput}
                    value={flightPlan.cruisingLevel}
                    onChangeText={(value) => handleInputChange('cruisingLevel', value)}
                    placeholder="350"
                    placeholderTextColor="#64748b"
                    keyboardType="numeric"
                    maxLength={3}
                  />
                </View>
              </View>
              
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Time (HH:MM)</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.flightTime}
                  onChangeText={(value) => handleInputChange('flightTime', value)}
                  placeholder="02:30"
                  placeholderTextColor="#64748b"
                  maxLength={5}
                />
              </View>
            </View>

            {/* Additional Fuel Fields */}
            <View style={styles.rowContainer}>
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Return Sector Burnout (kg)</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.returnSectorBurnout}
                  onChangeText={(value) => handleInputChange('returnSectorBurnout', value)}
                  placeholder="Return fuel"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
                />
              </View>
              
              <View style={[styles.formGroup, styles.halfWidth]}>
                <Text style={styles.label}>Extra Fuel (kg)</Text>
                <TextInput
                  style={styles.input}
                  value={flightPlan.extraFuel}
                  onChangeText={(value) => handleInputChange('extraFuel', value)}
                  placeholder="Additional fuel"
                  placeholderTextColor="#64748b"
                  keyboardType="numeric"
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

            {/* Fuel Calculations Display */}
            {fuelCalculations && (
              <View style={styles.calculationsContainer}>
                <Text style={styles.sectionTitle}>Fuel Planning Calculations</Text>
                
                <View style={styles.calculationRow}>
                  <Text style={styles.calcLabel}>1. Max Fuel:</Text>
                  <Text style={styles.calcValue}>{fuelCalculations.max_fuel} tons</Text>
                </View>
                
                <View style={styles.calculationRow}>
                  <Text style={styles.calcLabel}>2. Fuel Allowed/STBY:</Text>
                  <Text style={styles.calcValue}>{fuelCalculations.fuel_allowed} tons</Text>
                </View>
                
                <View style={styles.calculationRow}>
                  <Text style={styles.calcLabel}>3. Fuel Required:</Text>
                  <Text style={styles.calcValue}>{fuelCalculations.fuel_required} tons</Text>
                </View>
                
                <View style={styles.calculationRow}>
                  <Text style={styles.calcLabel}>4. Ideal Fuel:</Text>
                  <Text style={styles.calcValue}>{fuelCalculations.ideal_fuel} tons</Text>
                </View>
                
                <View style={styles.calculationRow}>
                  <Text style={styles.calcLabel}>5. Final Fuel:</Text>
                  <Text style={styles.calcValue}>{fuelCalculations.final_fuel} tons</Text>
                </View>
              </View>
            )}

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
  quarterWidth: {
    width: '23%',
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
  crewContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  crewInput: {
    backgroundColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#475569',
    width: '48%',
    marginBottom: 12,
  },
  soulsSection: {
    marginVertical: 16,
    padding: 16,
    backgroundColor: '#0f172a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  sectionDivider: {
    marginVertical: 24,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#475569',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#60a5fa',
    textAlign: 'center',
  },
  levelInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#334155',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#475569',
  },
  levelPrefix: {
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#94a3b8',
    fontWeight: '600',
  },
  levelInput: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 16,
    fontSize: 16,
    color: '#fff',
  },
  calculationsContainer: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#0f172a',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#334155',
  },
  calculationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  calcLabel: {
    fontSize: 14,
    color: '#94a3b8',
  },
  calcValue: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
});