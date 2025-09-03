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
  burnOutFuel: string;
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
    burnOutFuel: ''
  });

  const handleBack = () => {
    router.back();
  };

  const handleInputChange = (field: keyof FlightPlan, value: string) => {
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
          { text: 'OK', onPress: () => router.push('/') }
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
        <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
          <Ionicons name="save" size={24} color="#10b981" />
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
            
            {/* Aircraft Identification */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Aircraft Identification</Text>
              <View style={styles.readOnlyInput}>
                <Text style={styles.readOnlyText}>{aircraftId}</Text>
              </View>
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

            {/* Burn Out Fuel */}
            <View style={styles.formGroup}>
              <Text style={styles.label}>Burn Out Fuel</Text>
              <TextInput
                style={styles.input}
                value={flightPlan.burnOutFuel}
                onChangeText={(value) => handleInputChange('burnOutFuel', value)}
                placeholder="Enter fuel amount"
                placeholderTextColor="#64748b"
                keyboardType="numeric"
              />
            </View>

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
});