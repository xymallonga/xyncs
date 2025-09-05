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
import { Picker } from '@react-native-picker/picker';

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
  const [selectedAircraft, setSelectedAircraft] = useState<string>('');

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

      <View style={styles.container}>
        <Text style={styles.subtitle}>Choose your B737NG aircraft</Text>
        
        <View style={styles.dropdownContainer}>
          <Text style={styles.label}>Aircraft</Text>
          <View style={styles.pickerWrapper}>
            <Picker
              selectedValue={selectedAircraft}
              onValueChange={(itemValue) => setSelectedAircraft(itemValue)}
              style={styles.picker}
              dropdownIconColor="#60a5fa"
            >
              <Picker.Item label="Select Aircraft..." value="" color="#64748b" />
              {aircraftList.map((aircraftId) => (
                <Picker.Item 
                  key={aircraftId} 
                  label={aircraftId} 
                  value={aircraftId} 
                  color="#fff"
                />
              ))}
            </Picker>
          </View>
        </View>

        {selectedAircraft && (
          <View style={styles.selectedContainer}>
            <View style={styles.selectedIndicator}>
              <Ionicons name="airplane" size={32} color="#3b82f6" />
              <Text style={styles.selectedText}>Selected: {selectedAircraft}</Text>
              <Ionicons name="checkmark-circle" size={24} color="#10b981" />
            </View>
          </View>
        )}
      </View>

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
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 48,
  },
  dropdownContainer: {
    marginBottom: 32,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: '#e2e8f0',
    marginBottom: 12,
  },
  pickerWrapper: {
    backgroundColor: '#334155',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#475569',
    overflow: 'hidden',
  },
  picker: {
    height: 60,
    color: '#fff',
    backgroundColor: 'transparent',
  },
  selectedContainer: {
    marginTop: 24,
  },
  selectedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e40af',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#3b82f6',
  },
  selectedText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#60a5fa',
    marginHorizontal: 16,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingVertical: 24,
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