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

const aircraftList = [
  'B-KJA',
  'B-KJB', 
  'B-KJC',
  'B-KJD',
  'B-KJE',
  'B-KJF',
  'B-KJG',
  'B-KJH'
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
        
        <View style={styles.aircraftList}>
          {aircraftList.map((aircraftId) => (
            <TouchableOpacity
              key={aircraftId}
              style={[
                styles.aircraftCard,
                selectedAircraft === aircraftId && styles.selectedCard
              ]}
              onPress={() => handleAircraftSelect(aircraftId)}
              activeOpacity={0.7}
            >
              <View style={styles.cardContent}>
                <Ionicons 
                  name="airplane" 
                  size={28} 
                  color={selectedAircraft === aircraftId ? '#3b82f6' : '#60a5fa'} 
                />
                <Text style={[
                  styles.aircraftName,
                  selectedAircraft === aircraftId && styles.selectedText
                ]}>
                  {aircraftId}
                </Text>
              </View>
              
              {selectedAircraft === aircraftId && (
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
    marginBottom: 32,
    marginTop: 16,
  },
  aircraftList: {
    paddingBottom: 100,
  },
  aircraftCard: {
    backgroundColor: '#334155',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedCard: {
    borderColor: '#3b82f6',
    backgroundColor: '#1e40af',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  aircraftName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 16,
  },
  selectedText: {
    color: '#60a5fa',
  },
  selectedIndicator: {
    marginLeft: 16,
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