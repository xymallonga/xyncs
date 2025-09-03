import React, { useState } from 'react';
import { 
  Text, 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  ScrollView,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface AircraftData {
  id: string;
  name: string;
  maxRampWeight: number;
  maxTakeoffWeight: number;
  maxLandingWeight: number;
  maxZeroFuelWeight: number;
  basicWeight: number;
  basicIndex: number;
}

const aircraftData: AircraftData[] = [
  {
    id: 'B-KJA',
    name: 'B-KJA',
    maxRampWeight: 79225,
    maxTakeoffWeight: 78999,
    maxLandingWeight: 66360,
    maxZeroFuelWeight: 62731,
    basicWeight: 41132,
    basicIndex: 50.55,
  },
  {
    id: 'B-KJB',
    name: 'B-KJB',
    maxRampWeight: 79225,
    maxTakeoffWeight: 78999,
    maxLandingWeight: 66360,
    maxZeroFuelWeight: 62731,
    basicWeight: 41317,
    basicIndex: 50.20,
  },
  {
    id: 'B-KJC',
    name: 'B-KJC',
    maxRampWeight: 79225,
    maxTakeoffWeight: 78999,
    maxLandingWeight: 66360,
    maxZeroFuelWeight: 62731,
    basicWeight: 41042,
    basicIndex: 49.10,
  },
  {
    id: 'B-KJD',
    name: 'B-KJD',
    maxRampWeight: 78471,
    maxTakeoffWeight: 78244,
    maxLandingWeight: 65317,
    maxZeroFuelWeight: 61688,
    basicWeight: 41103,
    basicIndex: 51.08,
  },
  {
    id: 'B-KJE',
    name: 'B-KJE',
    maxRampWeight: 75296,
    maxTakeoffWeight: 75069,
    maxLandingWeight: 65770,
    maxZeroFuelWeight: 61688,
    basicWeight: 41402,
    basicIndex: 49.12,
  },
  {
    id: 'B-KJF',
    name: 'B-KJF',
    maxRampWeight: 75296,
    maxTakeoffWeight: 75069,
    maxLandingWeight: 65770,
    maxZeroFuelWeight: 61688,
    basicWeight: 41472,
    basicIndex: 48.31,
  },
  {
    id: 'B-KJG',
    name: 'B-KJG',
    maxRampWeight: 75296,
    maxTakeoffWeight: 75069,
    maxLandingWeight: 65770,
    maxZeroFuelWeight: 61688,
    basicWeight: 41472,
    basicIndex: 48.31,
  },
  {
    id: 'B-KJH',
    name: 'B-KJH',
    maxRampWeight: 75296,
    maxTakeoffWeight: 75069,
    maxLandingWeight: 65770,
    maxZeroFuelWeight: 61688,
    basicWeight: 41078,
    basicIndex: 47.48,
  },
];

export default function AircraftSelection() {
  const router = useRouter();
  const [selectedAircraft, setSelectedAircraft] = useState<string | null>(null);

  const handleAircraftSelect = (aircraftId: string) => {
    setSelectedAircraft(aircraftId);
  };

  const handleContinue = () => {
    if (!selectedAircraft) {
      Alert.alert('Selection Required', 'Please select an aircraft to continue.');
      return;
    }
    
    router.push({
      pathname: '/flight-planning',
      params: { aircraftId: selectedAircraft }
    });
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#1a365d" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#60a5fa" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Select Aircraft</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>Choose your B737NG aircraft</Text>
        
        <View style={styles.aircraftGrid}>
          {aircraftData.map((aircraft) => (
            <TouchableOpacity
              key={aircraft.id}
              style={[
                styles.aircraftCard,
                selectedAircraft === aircraft.id && styles.selectedCard
              ]}
              onPress={() => handleAircraftSelect(aircraft.id)}
              activeOpacity={0.7}
            >
              <View style={styles.cardHeader}>
                <Ionicons 
                  name="airplane" 
                  size={32} 
                  color={selectedAircraft === aircraft.id ? '#3b82f6' : '#60a5fa'} 
                />
                <Text style={[
                  styles.aircraftName,
                  selectedAircraft === aircraft.id && styles.selectedText
                ]}>
                  {aircraft.name}
                </Text>
              </View>
              
              <View style={styles.specsContainer}>
                <View style={styles.specRow}>
                  <Text style={styles.specLabel}>Basic Weight:</Text>
                  <Text style={styles.specValue}>{aircraft.basicWeight.toLocaleString()} kg</Text>
                </View>
                <View style={styles.specRow}>
                  <Text style={styles.specLabel}>Basic Index:</Text>
                  <Text style={styles.specValue}>{aircraft.basicIndex}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.specRow}>
                  <Text style={styles.specLabel}>Max Ramp:</Text>
                  <Text style={styles.specValue}>{aircraft.maxRampWeight.toLocaleString()} kg</Text>
                </View>
                <View style={styles.specRow}>
                  <Text style={styles.specLabel}>Max T/O:</Text>
                  <Text style={styles.specValue}>{aircraft.maxTakeoffWeight.toLocaleString()} kg</Text>
                </View>
                <View style={styles.specRow}>
                  <Text style={styles.specLabel}>Max Landing:</Text>
                  <Text style={styles.specValue}>{aircraft.maxLandingWeight.toLocaleString()} kg</Text>
                </View>
                <View style={styles.specRow}>
                  <Text style={styles.specLabel}>Max ZFW:</Text>
                  <Text style={styles.specValue}>{aircraft.maxZeroFuelWeight.toLocaleString()} kg</Text>
                </View>
              </View>
              
              {selectedAircraft === aircraft.id && (
                <View style={styles.selectedIndicator}>
                  <Ionicons name="checkmark-circle" size={24} color="#10b981" />
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {selectedAircraft && (
        <View style={styles.bottomContainer}>
          <TouchableOpacity 
            style={styles.continueButton}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>Continue to Flight Planning</Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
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
  headerSpacer: {
    width: 40,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 24,
  },
  aircraftGrid: {
    paddingBottom: 100,
  },
  aircraftCard: {
    backgroundColor: '#334155',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    borderColor: '#3b82f6',
    backgroundColor: '#1e40af',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  aircraftName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 12,
  },
  selectedText: {
    color: '#60a5fa',
  },
  specsContainer: {
    marginTop: 8,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  specLabel: {
    fontSize: 14,
    color: '#94a3b8',
  },
  specValue: {
    fontSize: 14,
    color: '#e2e8f0',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#475569',
    marginVertical: 8,
  },
  selectedIndicator: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1a365d',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  continueButton: {
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
});