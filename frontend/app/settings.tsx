import React, { useState, useEffect } from 'react';
import { 
  Text, 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  ScrollView,
  Switch,
  Alert,
  TextInput,
  Modal
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface AircraftData {
  id: string;
  name: string;
  max_ramp_weight: number;
  max_takeoff_weight: number;
  max_landing_weight: number;
  max_zero_fuel_weight: number;
  basic_weight: number;
  basic_index: number;
}

interface CrewMember {
  id: string;
  name: string;
  id_number: string;
  position: string;
}

interface TaxiFuelData {
  airport_code: string;
  taxi_fuel: number;
}

export default function Settings() {
  const router = useRouter();
  const [nightMode, setNightMode] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('blue');
  const [flightPrefix, setFlightPrefix] = useState('HGB');
  const [showAircraftEditor, setShowAircraftEditor] = useState(false);
  const [aircraftData, setAircraftData] = useState<AircraftData[]>([]);
  const [selectedAircraft, setSelectedAircraft] = useState<AircraftData | null>(null);
  
  // New state for crew management
  const [showCrewEditor, setShowCrewEditor] = useState(false);
  const [crewMembers, setCrewMembers] = useState<CrewMember[]>([]);
  const [selectedCrew, setSelectedCrew] = useState<CrewMember | null>(null);
  
  // New state for taxi fuel management
  const [showTaxiFuelEditor, setShowTaxiFuelEditor] = useState(false);
  const [taxiFuelData, setTaxiFuelData] = useState<TaxiFuelData[]>([]);
  const [selectedTaxiFuel, setSelectedTaxiFuel] = useState<TaxiFuelData | null>(null);
  const [newAirportCode, setNewAirportCode] = useState('');
  const [newTaxiFuel, setNewTaxiFuel] = useState('');
  
  // Collapsible database section states
  const [showAircraftSection, setShowAircraftSection] = useState(false);
  const [showCrewSection, setShowCrewSection] = useState(false);
  const [showTaxiFuelSection, setShowTaxiFuelSection] = useState(false);
  
  // Settings save state
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchAircraftData();
    fetchCrewMembers();
    fetchTaxiFuelData();
  }, []);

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
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/aircraft`);
      if (response.ok) {
        const data = await response.json();
        setAircraftData(data);
      }
    } catch (error) {
      console.error('Error fetching aircraft data:', error);
    }
  };

  const fetchCrewMembers = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/crew-members`);
      if (response.ok) {
        const data = await response.json();
        setCrewMembers(data);
      }
    } catch (error) {
      console.error('Error fetching crew members:', error);
      // Initialize with empty array if endpoint doesn't exist yet
      setCrewMembers([]);
    }
  };

  const fetchTaxiFuelData = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/airport-taxi-fuel`);
      if (response.ok) {
        const data = await response.json();
        setTaxiFuelData(data);
      }
    } catch (error) {
      console.error('Error fetching taxi fuel data:', error);
      // Initialize with empty array if endpoint doesn't exist yet
      setTaxiFuelData([]);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const themes = [
    { id: 'blue', name: 'Ocean Blue', primary: '#3b82f6', secondary: '#60a5fa', bg: '#1a365d' },
    { id: 'green', name: 'Forest Green', primary: '#10b981', secondary: '#34d399', bg: '#064e3b' },
    { id: 'red', name: 'Aviation Red', primary: '#ef4444', secondary: '#f87171', bg: '#7f1d1d' },
    { id: 'purple', name: 'Royal Purple', primary: '#8b5cf6', secondary: '#a78bfa', bg: '#581c87' },
    { id: 'orange', name: 'Sunset Orange', primary: '#f97316', secondary: '#fb923c', bg: '#9a3412' },
  ];

  const handleThemeSelect = (themeId: string) => {
    setSelectedTheme(themeId);
    setHasUnsavedChanges(true);
    Alert.alert('Theme Changed', `Applied ${themes.find(t => t.id === themeId)?.name} theme. This is a preview - full theme support coming soon!`);
  };

  const handleNightModeToggle = () => {
    setNightMode(!nightMode);
    setHasUnsavedChanges(true);
    Alert.alert(
      nightMode ? 'Night Mode Disabled' : 'Night Mode Enabled', 
      nightMode ? 'Switched back to normal mode' : 'Dark mode with gray text enabled'
    );
  };

  const handleFlightPrefixChange = (value: string) => {
    setFlightPrefix(value);
    setHasUnsavedChanges(true);
  };

  const handleAircraftEdit = (aircraft: AircraftData) => {
    setSelectedAircraft({ ...aircraft });
    setShowAircraftEditor(true);
  };

  const handleAircraftSave = async () => {
    if (!selectedAircraft) return;

    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/aircraft/${selectedAircraft.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          max_ramp_weight: selectedAircraft.max_ramp_weight,
          max_takeoff_weight: selectedAircraft.max_takeoff_weight,
          max_landing_weight: selectedAircraft.max_landing_weight,
          max_zero_fuel_weight: selectedAircraft.max_zero_fuel_weight,
          basic_weight: selectedAircraft.basic_weight,
          basic_index: selectedAircraft.basic_index,
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Aircraft data updated successfully!');
        setShowAircraftEditor(false);
        fetchAircraftData(); // Refresh data
      } else {
        Alert.alert('Error', 'Failed to update aircraft data.');
      }
    } catch (error) {
      console.error('Error updating aircraft:', error);
      Alert.alert('Error', 'Failed to update aircraft data.');
    }
  };

  // Crew Management Handlers
  const handleCrewEdit = (crew: CrewMember) => {
    setSelectedCrew({ ...crew });
    setShowCrewEditor(true);
  };

  const handleCrewSave = async () => {
    if (!selectedCrew) return;

    try {
      const method = selectedCrew.id ? 'PUT' : 'POST';
      const url = selectedCrew.id 
        ? `${process.env.EXPO_PUBLIC_BACKEND_URL}/api/crew-members/${selectedCrew.id}`
        : `${process.env.EXPO_PUBLIC_BACKEND_URL}/api/crew-members`;

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: selectedCrew.name,
          id_number: selectedCrew.id_number,
          position: selectedCrew.position,
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Crew member saved successfully!');
        setShowCrewEditor(false);
        fetchCrewMembers(); // Refresh data
      } else {
        Alert.alert('Error', 'Failed to save crew member.');
      }
    } catch (error) {
      console.error('Error saving crew member:', error);
      Alert.alert('Error', 'Failed to save crew member.');
    }
  };

  const handleCrewDelete = async (crewId: string) => {
    Alert.alert(
      'Delete Crew Member',
      'Are you sure you want to delete this crew member?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/crew-members/${crewId}`, {
                method: 'DELETE',
              });

              if (response.ok) {
                Alert.alert('Success', 'Crew member deleted successfully!');
                fetchCrewMembers();
              } else {
                Alert.alert('Error', 'Failed to delete crew member.');
              }
            } catch (error) {
              console.error('Error deleting crew member:', error);
              Alert.alert('Error', 'Failed to delete crew member.');
            }
          }
        }
      ]
    );
  };

  // Taxi Fuel Management Handlers
  const handleTaxiFuelEdit = (taxiFuel: TaxiFuelData) => {
    setSelectedTaxiFuel({ ...taxiFuel });
    setShowTaxiFuelEditor(true);
  };

  const handleTaxiFuelSave = async () => {
    if (!selectedTaxiFuel) return;

    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/airport-taxi-fuel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          airport_code: selectedTaxiFuel.airport_code,
          taxi_fuel: selectedTaxiFuel.taxi_fuel,
        }),
      });

      if (response.ok) {
        Alert.alert('Success', 'Taxi fuel data saved successfully!');
        setShowTaxiFuelEditor(false);
        fetchTaxiFuelData(); // Refresh data
      } else {
        Alert.alert('Error', 'Failed to save taxi fuel data.');
      }
    } catch (error) {
      console.error('Error saving taxi fuel data:', error);
      Alert.alert('Error', 'Failed to save taxi fuel data.');
    }
  };

  const handleAddNewTaxiFuel = () => {
    if (!newAirportCode || !newTaxiFuel) {
      Alert.alert('Error', 'Please enter both airport code and taxi fuel amount.');
      return;
    }

    const newEntry: TaxiFuelData = {
      airport_code: newAirportCode.toUpperCase(),
      taxi_fuel: parseInt(newTaxiFuel) || 0,
    };

    setSelectedTaxiFuel(newEntry);
    handleTaxiFuelSave();
    setNewAirportCode('');
    setNewTaxiFuel('');
  };

  // Save All Settings Handler
  const handleSaveAllSettings = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ flightPrefix }),
      });

      if (response.ok) {
        Alert.alert('Success', 'All settings saved successfully!');
        setHasUnsavedChanges(false);
      } else {
        Alert.alert('Error', 'Failed to save settings.');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      Alert.alert('Error', 'Failed to save all settings.');
    }
  };

  const currentTheme = themes.find(t => t.id === selectedTheme) || themes[0];

  const getStyles = () => {
    if (nightMode) {
      return {
        background: '#000000',
        cardBg: '#1a1a1a',
        text: '#9ca3af',
        primary: '#6b7280',
        border: '#374151',
      };
    }
    return {
      background: currentTheme.bg,
      cardBg: '#334155',
      text: '#e2e8f0',
      primary: currentTheme.primary,
      border: '#475569',
    };
  };

  const dynamicStyles = getStyles();

  return (
    <SafeAreaView style={[styles.safeContainer, { backgroundColor: dynamicStyles.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={dynamicStyles.background} />
      
      <View style={[styles.header, { borderBottomColor: dynamicStyles.border }]}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={dynamicStyles.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: dynamicStyles.text }]}>Settings</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Flight Prefix Section */}
        <View style={[styles.section, { backgroundColor: dynamicStyles.cardBg, borderColor: dynamicStyles.border }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="airplane" size={24} color={dynamicStyles.primary} />
            <Text style={[styles.sectionTitle, { color: dynamicStyles.text }]}>Flight Operations</Text>
          </View>
          
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={[styles.settingTitle, { color: dynamicStyles.text }]}>Flight No. Prefix</Text>
              <Text style={[styles.settingDescription, { color: dynamicStyles.text, opacity: 0.7 }]}>
                Prefix for auto-filling flight numbers (e.g., HGB123)
              </Text>
            </View>
          </View>
          
          <View style={styles.prefixContainer}>
            <TextInput
              style={[styles.prefixInput, { 
                backgroundColor: dynamicStyles.background, 
                color: dynamicStyles.text,
                borderColor: dynamicStyles.border 
              }]}
              value={flightPrefix}
              onChangeText={handleFlightPrefixChange}
              placeholder="HGB"
              placeholderTextColor={`${dynamicStyles.text}80`}
              autoCapitalize="characters"
              maxLength={5}
            />
          </View>
        </View>

        {/* Database Management - Collapsible Sections */}
        <View style={[styles.section, { backgroundColor: dynamicStyles.cardBg, borderColor: dynamicStyles.border }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="database" size={24} color={dynamicStyles.primary} />
            <Text style={[styles.sectionTitle, { color: dynamicStyles.text }]}>Database Management</Text>
          </View>
          
          {/* Aircraft Database Toggle */}
          <TouchableOpacity
            style={[styles.toggleSection, { borderColor: dynamicStyles.border }]}
            onPress={() => setShowAircraftSection(!showAircraftSection)}
          >
            <View style={styles.toggleContent}>
              <Ionicons name="settings" size={20} color={dynamicStyles.primary} />
              <Text style={[styles.toggleTitle, { color: dynamicStyles.text }]}>Aircraft Database</Text>
            </View>
            <Ionicons 
              name={showAircraftSection ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={dynamicStyles.primary} 
            />
          </TouchableOpacity>

          {showAircraftSection && (
            <View style={styles.collapsibleContent}>
              <Text style={[styles.sectionDescription, { color: dynamicStyles.text, opacity: 0.7 }]}>
                Edit aircraft specifications and weight data
              </Text>
              
              {aircraftData.map((aircraft) => (
                <TouchableOpacity
                  key={aircraft.id}
                  style={[styles.aircraftRow, { borderColor: dynamicStyles.border }]}
                  onPress={() => handleAircraftEdit(aircraft)}
                  activeOpacity={0.7}
                >
                  <View style={styles.aircraftLeft}>
                    <Text style={[styles.aircraftName, { color: dynamicStyles.text }]}>{aircraft.name}</Text>
                    <Text style={[styles.aircraftDetails, { color: dynamicStyles.text, opacity: 0.6 }]}>
                      Basic: {aircraft.basic_weight.toLocaleString()} kg | Index: {aircraft.basic_index}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={dynamicStyles.primary} />
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Crew Management Toggle */}
          <TouchableOpacity
            style={[styles.toggleSection, { borderColor: dynamicStyles.border }]}
            onPress={() => setShowCrewSection(!showCrewSection)}
          >
            <View style={styles.toggleContent}>
              <Ionicons name="people" size={20} color={dynamicStyles.primary} />
              <Text style={[styles.toggleTitle, { color: dynamicStyles.text }]}>Crew Management</Text>
            </View>
            <Ionicons 
              name={showCrewSection ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={dynamicStyles.primary} 
            />
          </TouchableOpacity>

          {showCrewSection && (
            <View style={styles.collapsibleContent}>
              <Text style={[styles.sectionDescription, { color: dynamicStyles.text, opacity: 0.7 }]}>
                Manage crew member profiles and information
              </Text>
              
              {crewMembers.map((crew) => (
                <TouchableOpacity
                  key={crew.id}
                  style={[styles.aircraftRow, { borderColor: dynamicStyles.border }]}
                  onPress={() => handleCrewEdit(crew)}
                  activeOpacity={0.7}
                >
                  <View style={styles.aircraftLeft}>
                    <Text style={[styles.aircraftName, { color: dynamicStyles.text }]}>{crew.name}</Text>
                    <Text style={[styles.aircraftDetails, { color: dynamicStyles.text, opacity: 0.6 }]}>
                      {crew.position} | ID: {crew.id_number}
                    </Text>
                  </View>
                  <TouchableOpacity 
                    onPress={() => handleCrewDelete(crew.id)}
                    style={styles.deleteButton}
                  >
                    <Ionicons name="trash" size={16} color="#ef4444" />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
              
              <TouchableOpacity 
                style={[styles.addButton, { borderColor: dynamicStyles.primary }]}
                onPress={() => {
                  setSelectedCrew({ id: '', name: '', id_number: '', position: 'Crew' });
                  setShowCrewEditor(true);
                }}
              >
                <Ionicons name="add-circle" size={20} color={dynamicStyles.primary} />
                <Text style={[styles.addButtonText, { color: dynamicStyles.primary }]}>Add New Crew Member</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Taxi Fuel Management Toggle */}
          <TouchableOpacity
            style={[styles.toggleSection, { borderColor: dynamicStyles.border }]}
            onPress={() => setShowTaxiFuelSection(!showTaxiFuelSection)}
          >
            <View style={styles.toggleContent}>
              <Ionicons name="car" size={20} color={dynamicStyles.primary} />
              <Text style={[styles.toggleTitle, { color: dynamicStyles.text }]}>Taxi Out Fuel</Text>
            </View>
            <Ionicons 
              name={showTaxiFuelSection ? "chevron-up" : "chevron-down"} 
              size={20} 
              color={dynamicStyles.primary} 
            />
          </TouchableOpacity>

          {showTaxiFuelSection && (
            <View style={styles.collapsibleContent}>
              <Text style={[styles.sectionDescription, { color: dynamicStyles.text, opacity: 0.7 }]}>
                Manage taxi fuel amounts by airport
              </Text>
              
              {taxiFuelData.map((taxiFuel, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.aircraftRow, { borderColor: dynamicStyles.border }]}
                  onPress={() => handleTaxiFuelEdit(taxiFuel)}
                  activeOpacity={0.7}
                >
                  <View style={styles.aircraftLeft}>
                    <Text style={[styles.aircraftName, { color: dynamicStyles.text }]}>{taxiFuel.airport_code}</Text>
                    <Text style={[styles.aircraftDetails, { color: dynamicStyles.text, opacity: 0.6 }]}>
                      {taxiFuel.taxi_fuel} kg
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={dynamicStyles.primary} />
                </TouchableOpacity>
              ))}
              
              {/* Add New Taxi Fuel Entry */}
              <View style={styles.addTaxiFuelContainer}>
                <View style={styles.taxiFuelInputRow}>
                  <TextInput
                    style={[styles.airportInput, { 
                      backgroundColor: dynamicStyles.background, 
                      color: dynamicStyles.text,
                      borderColor: dynamicStyles.border 
                    }]}
                    value={newAirportCode}
                    onChangeText={setNewAirportCode}
                    placeholder="Airport Code"
                    placeholderTextColor={`${dynamicStyles.text}80`}
                    autoCapitalize="characters"
                    maxLength={4}
                  />
                  <TextInput
                    style={[styles.fuelInput, { 
                      backgroundColor: dynamicStyles.background, 
                      color: dynamicStyles.text,
                      borderColor: dynamicStyles.border 
                    }]}
                    value={newTaxiFuel}
                    onChangeText={setNewTaxiFuel}
                    placeholder="Fuel (kg)"
                    placeholderTextColor={`${dynamicStyles.text}80`}
                    keyboardType="numeric"
                  />
                  <TouchableOpacity 
                    style={[styles.addTaxiButton, { backgroundColor: dynamicStyles.primary }]}
                    onPress={handleAddNewTaxiFuel}
                  >
                    <Ionicons name="add" size={16} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Night Mode Section */}
        <View style={[styles.section, { backgroundColor: dynamicStyles.cardBg, borderColor: dynamicStyles.border }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="moon" size={24} color={dynamicStyles.primary} />
            <Text style={[styles.sectionTitle, { color: dynamicStyles.text }]}>Display Mode</Text>
          </View>
          
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Text style={[styles.settingTitle, { color: dynamicStyles.text }]}>Night Mode</Text>
              <Text style={[styles.settingDescription, { color: dynamicStyles.text, opacity: 0.7 }]}>
                Black background with gray text for low-light environments
              </Text>
            </View>
            <Switch
              value={nightMode}
              onValueChange={handleNightModeToggle}
              trackColor={{ false: '#374151', true: dynamicStyles.primary }}
              thumbColor={nightMode ? '#ffffff' : '#9ca3af'}
            />
          </View>
        </View>

        {/* Theme Colors Section */}
        <View style={[styles.section, { backgroundColor: dynamicStyles.cardBg, borderColor: dynamicStyles.border }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="color-palette" size={24} color={dynamicStyles.primary} />
            <Text style={[styles.sectionTitle, { color: dynamicStyles.text }]}>App Colors</Text>
          </View>
          
          <Text style={[styles.sectionDescription, { color: dynamicStyles.text, opacity: 0.7 }]}>
            Choose your preferred color theme
          </Text>
          
          {themes.map((theme) => (
            <TouchableOpacity
              key={theme.id}
              style={[
                styles.themeOption,
                { borderColor: dynamicStyles.border },
                selectedTheme === theme.id && { borderColor: theme.primary, backgroundColor: `${theme.primary}10` }
              ]}
              onPress={() => handleThemeSelect(theme.id)}
              activeOpacity={0.7}
            >
              <View style={styles.themeLeft}>
                <View 
                  style={[
                    styles.colorPreview, 
                    { backgroundColor: theme.primary }
                  ]} 
                />
                <Text style={[styles.themeName, { color: dynamicStyles.text }]}>{theme.name}</Text>
              </View>
              {selectedTheme === theme.id && (
                <Ionicons name="checkmark-circle" size={20} color={theme.primary} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* About Section */}
        <View style={[styles.section, { backgroundColor: dynamicStyles.cardBg, borderColor: dynamicStyles.border }]}>
          <View style={styles.sectionHeader}>
            <Ionicons name="information-circle" size={24} color={dynamicStyles.primary} />
            <Text style={[styles.sectionTitle, { color: dynamicStyles.text }]}>About</Text>
          </View>
          
          <View style={styles.aboutContent}>
            <Text style={[styles.appName, { color: dynamicStyles.text }]}>GBA Flight Planner</Text>
            <Text style={[styles.appAuthor, { color: dynamicStyles.text, opacity: 0.7 }]}>By X.M</Text>
            <Text style={[styles.appVersion, { color: dynamicStyles.text, opacity: 0.5 }]}>Version 1.0.0</Text>
            <Text style={[styles.appDescription, { color: dynamicStyles.text, opacity: 0.7 }]}>
              Professional B737NG fuel calculation and flight planning tool for aviation professionals.
            </Text>
          </View>
        </View>

        {/* Reset Settings */}
        <TouchableOpacity 
          style={[styles.resetButton, { borderColor: '#ef4444' }]}
          onPress={() => {
            Alert.alert(
              'Reset Settings',
              'Reset all settings to default values?',
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Reset', 
                  style: 'destructive',
                  onPress: () => {
                    setNightMode(false);
                    setSelectedTheme('blue');
                    setFlightPrefix('HGB');
                    setHasUnsavedChanges(true);
                    Alert.alert('Success', 'Settings reset to default values.');
                  }
                }
              ]
            );
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="refresh" size={20} color="#ef4444" />
          <Text style={styles.resetButtonText}>Reset to Defaults</Text>
        </TouchableOpacity>

        {/* Save All Settings Section - Always visible at bottom */}
        <View style={[styles.section, { backgroundColor: dynamicStyles.cardBg, borderColor: dynamicStyles.border, marginBottom: 32 }]}>
          <TouchableOpacity 
            style={[styles.saveAllButton, { 
              backgroundColor: hasUnsavedChanges ? dynamicStyles.primary : '#374151',
              opacity: hasUnsavedChanges ? 1 : 0.6
            }]}
            onPress={handleSaveAllSettings}
            disabled={!hasUnsavedChanges}
          >
            <Ionicons name="save" size={20} color="#fff" />
            <Text style={styles.saveAllButtonText}>
              {hasUnsavedChanges ? 'Save All Settings' : 'No Changes to Save'}
            </Text>
          </TouchableOpacity>
        </View>

      </ScrollView>

      {/* Aircraft Editor Modal */}
      <Modal
        visible={showAircraftEditor}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowAircraftEditor(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: dynamicStyles.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: dynamicStyles.border }]}>
            <TouchableOpacity onPress={() => setShowAircraftEditor(false)}>
              <Text style={[styles.modalCancel, { color: dynamicStyles.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: dynamicStyles.text }]}>
              Edit {selectedAircraft?.name}
            </Text>
            <TouchableOpacity onPress={handleAircraftSave}>
              <Text style={[styles.modalSave, { color: dynamicStyles.primary }]}>Save</Text>
            </TouchableOpacity>
          </View>

          {selectedAircraft && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>Max Ramp Weight (kg)</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedAircraft.max_ramp_weight.toString()}
                  onChangeText={(value) => setSelectedAircraft({
                    ...selectedAircraft,
                    max_ramp_weight: parseInt(value) || 0
                  })}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>Max Takeoff Weight (kg)</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedAircraft.max_takeoff_weight.toString()}
                  onChangeText={(value) => setSelectedAircraft({
                    ...selectedAircraft,
                    max_takeoff_weight: parseInt(value) || 0
                  })}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>Max Landing Weight (kg)</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedAircraft.max_landing_weight.toString()}
                  onChangeText={(value) => setSelectedAircraft({
                    ...selectedAircraft,
                    max_landing_weight: parseInt(value) || 0
                  })}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>Max Zero Fuel Weight (kg)</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedAircraft.max_zero_fuel_weight.toString()}
                  onChangeText={(value) => setSelectedAircraft({
                    ...selectedAircraft,
                    max_zero_fuel_weight: parseInt(value) || 0
                  })}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>Basic Weight (kg)</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedAircraft.basic_weight.toString()}
                  onChangeText={(value) => setSelectedAircraft({
                    ...selectedAircraft,
                    basic_weight: parseInt(value) || 0
                  })}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>Basic Index</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedAircraft.basic_index.toString()}
                  onChangeText={(value) => setSelectedAircraft({
                    ...selectedAircraft,
                    basic_index: parseFloat(value) || 0
                  })}
                  keyboardType="numeric"
                />
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>

      {/* Crew Editor Modal */}
      <Modal
        visible={showCrewEditor}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowCrewEditor(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: dynamicStyles.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: dynamicStyles.border }]}>
            <TouchableOpacity onPress={() => setShowCrewEditor(false)}>
              <Text style={[styles.modalCancel, { color: dynamicStyles.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: dynamicStyles.text }]}>
              {selectedCrew?.id ? 'Edit' : 'Add'} Crew Member
            </Text>
            <TouchableOpacity onPress={handleCrewSave}>
              <Text style={[styles.modalSave, { color: dynamicStyles.primary }]}>Save</Text>
            </TouchableOpacity>
          </View>

          {selectedCrew && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>Name</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedCrew.name}
                  onChangeText={(value) => setSelectedCrew({
                    ...selectedCrew,
                    name: value
                  })}
                  placeholder="Crew Member Name"
                  placeholderTextColor={`${dynamicStyles.text}80`}
                />
              </View>

              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>ID Number</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedCrew.id_number}
                  onChangeText={(value) => setSelectedCrew({
                    ...selectedCrew,
                    id_number: value
                  })}
                  placeholder="ID Number"
                  placeholderTextColor={`${dynamicStyles.text}80`}
                />
              </View>

              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>Position</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedCrew.position}
                  onChangeText={(value) => setSelectedCrew({
                    ...selectedCrew,
                    position: value
                  })}
                  placeholder="Position (e.g., Captain, Crew 1)"
                  placeholderTextColor={`${dynamicStyles.text}80`}
                />
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>

      {/* Taxi Fuel Editor Modal */}
      <Modal
        visible={showTaxiFuelEditor}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowTaxiFuelEditor(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: dynamicStyles.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: dynamicStyles.border }]}>
            <TouchableOpacity onPress={() => setShowTaxiFuelEditor(false)}>
              <Text style={[styles.modalCancel, { color: dynamicStyles.primary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: dynamicStyles.text }]}>
              Edit Taxi Fuel Data
            </Text>
            <TouchableOpacity onPress={handleTaxiFuelSave}>
              <Text style={[styles.modalSave, { color: dynamicStyles.primary }]}>Save</Text>
            </TouchableOpacity>
          </View>

          {selectedTaxiFuel && (
            <ScrollView style={styles.modalContent}>
              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>Airport Code</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedTaxiFuel.airport_code}
                  onChangeText={(value) => setSelectedTaxiFuel({
                    ...selectedTaxiFuel,
                    airport_code: value.toUpperCase()
                  })}
                  placeholder="ICAO Code"
                  placeholderTextColor={`${dynamicStyles.text}80`}
                  autoCapitalize="characters"
                  maxLength={4}
                />
              </View>

              <View style={styles.modalField}>
                <Text style={[styles.modalLabel, { color: dynamicStyles.text }]}>Taxi Fuel (kg)</Text>
                <TextInput
                  style={[styles.modalInput, { 
                    backgroundColor: dynamicStyles.cardBg, 
                    color: dynamicStyles.text,
                    borderColor: dynamicStyles.border 
                  }]}
                  value={selectedTaxiFuel.taxi_fuel.toString()}
                  onChangeText={(value) => setSelectedTaxiFuel({
                    ...selectedTaxiFuel,
                    taxi_fuel: parseInt(value) || 0
                  })}
                  placeholder="Fuel in kg"
                  placeholderTextColor={`${dynamicStyles.text}80`}
                  keyboardType="numeric"
                />
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  headerSpacer: {
    width: 40,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  section: {
    marginVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  sectionDescription: {
    fontSize: 14,
    marginBottom: 16,
    lineHeight: 20,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  settingLeft: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  prefixContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prefixInput: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginRight: 12,
  },
  saveButton: {
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  toggleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    marginBottom: 8,
  },
  toggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  collapsibleContent: {
    paddingLeft: 28,
    marginBottom: 16,
  },
  aircraftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  aircraftLeft: {
    flex: 1,
  },
  aircraftName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  aircraftDetails: {
    fontSize: 14,
  },
  deleteButton: {
    padding: 8,
    marginRight: 8,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 8,
    borderStyle: 'dashed',
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
  addTaxiFuelContainer: {
    marginTop: 16,
  },
  taxiFuelInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  airportInput: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    marginRight: 8,
  },
  fuelInput: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    marginRight: 8,
  },
  addTaxiButton: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 8,
  },
  themeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorPreview: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 12,
  },
  themeName: {
    fontSize: 16,
    fontWeight: '500',
  },
  aboutContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  appName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  appAuthor: {
    fontSize: 16,
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    marginBottom: 16,
  },
  appDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderWidth: 2,
    borderRadius: 12,
    marginVertical: 16,
  },
  resetButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  saveAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  saveAllButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  modalCancel: {
    fontSize: 16,
    fontWeight: '500',
  },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  modalField: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  modalInput: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
});