import React from 'react';
import { Text, View, StyleSheet, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function Index() {
  const router = useRouter();

  const handleStartPlanning = () => {
    router.push('/aircraft-selection');
  };

  const handleViewSavedPlans = () => {
    router.push('/saved-plans');
  };

  const handleSettings = () => {
    router.push('/settings');
  };

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#1a365d" />
      
      <View style={styles.container}>
        <View style={styles.header}>
          <Ionicons name="airplane" size={80} color="#60a5fa" />
          <Text style={styles.title}>GBA Flight Planner</Text>
          <Text style={styles.author}>By X.M</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.description}>
            Professional fuel planning tool for Boeing 737 Next Generation aircraft
          </Text>
          
          <View style={styles.features}>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              <Text style={styles.featureText}>Aircraft-specific calculations</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              <Text style={styles.featureText}>Advanced fuel planning</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              <Text style={styles.featureText}>Passenger & crew tracking</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              <Text style={styles.featureText}>Weather information</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              <Text style={styles.featureText}>Flight plan storage</Text>
            </View>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.startButton}
            onPress={handleStartPlanning}
            activeOpacity={0.8}
          >
            <Text style={styles.startButtonText}>New Flight Plan</Text>
            <Ionicons name="add-circle" size={24} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.savedButton}
            onPress={handleViewSavedPlans}
            activeOpacity={0.8}
          >
            <Text style={styles.savedButtonText}>View Saved Plans</Text>
            <Ionicons name="folder-open" size={24} color="#60a5fa" />
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          Aircraft B-KJA through B-KJH supported
        </Text>

        {/* Settings Button at Bottom */}
        <TouchableOpacity 
          style={styles.bottomSettingsButton}
          onPress={handleSettings}
          activeOpacity={0.8}
        >
          <Ionicons name="settings" size={20} color="#60a5fa" />
          <Text style={styles.bottomSettingsText}>Settings</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#1a365d',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 16,
    textAlign: 'center',
  },
  author: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 8,
    fontStyle: 'italic',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  description: {
    fontSize: 16,
    color: '#e2e8f0',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  features: {
    alignSelf: 'stretch',
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  featureText: {
    color: '#e2e8f0',
    fontSize: 16,
    marginLeft: 12,
  },
  buttonContainer: {
    marginVertical: 24,
  },
  startButton: {
    backgroundColor: '#3b82f6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginBottom: 16,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  savedButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#60a5fa',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  savedButtonText: {
    color: '#60a5fa',
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  footer: {
    color: '#64748b',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  bottomSettingsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: 'rgba(96, 165, 250, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#60a5fa',
  },
  bottomSettingsText: {
    color: '#60a5fa',
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 8,
  },
});