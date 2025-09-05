import React, { useState } from 'react';
import { 
  Text, 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  ScrollView,
  Switch,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function Settings() {
  const router = useRouter();
  const [nightMode, setNightMode] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('blue'); // blue, green, red, purple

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
    Alert.alert('Theme Changed', `Applied ${themes.find(t => t.id === themeId)?.name} theme. This is a preview - full theme support coming soon!`);
  };

  const handleNightModeToggle = () => {
    setNightMode(!nightMode);
    Alert.alert(
      nightMode ? 'Night Mode Disabled' : 'Night Mode Enabled', 
      nightMode ? 'Switched back to normal mode' : 'Dark mode with gray text enabled'
    );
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

      </ScrollView>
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
    padding: 16,
  },
  section: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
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
  },
  settingLeft: {
    flex: 1,
    marginRight: 16,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    lineHeight: 18,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
  },
  themeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorPreview: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 12,
  },
  themeName: {
    fontSize: 16,
    fontWeight: '500',
  },
  aboutContent: {
    alignItems: 'center',
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  appAuthor: {
    fontSize: 16,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    marginBottom: 12,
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
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 16,
    marginBottom: 32,
  },
  resetButtonText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
});