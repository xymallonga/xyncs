import React, { useState, useEffect } from 'react';
import { 
  Text, 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  SafeAreaView, 
  StatusBar,
  ScrollView,
  RefreshControl,
  Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface FlightPlan {
  id: string;
  aircraft_id: string;
  from_airport: string;
  to_airport: string;
  date: string;
  flight_plan_number: string;
  departure_time: string;
  arrival_time: string;
  adults: number;
  infants: number;
  total_crew: number;
  total_souls: number;
  comments: string;
  created_at: string;
  fuel_calculations?: {
    max_fuel: number;
    final_fuel: number;
  };
}

export default function SavedPlans() {
  const router = useRouter();
  const [flightPlans, setFlightPlans] = useState<FlightPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchFlightPlans();
  }, []);

  const fetchFlightPlans = async () => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/flight-plans`);
      if (response.ok) {
        const data = await response.json();
        setFlightPlans(data);
      } else {
        console.error('Failed to fetch flight plans');
      }
    } catch (error) {
      console.error('Error fetching flight plans:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchFlightPlans();
  };

  const handleBack = () => {
    router.back();
  };

  const handleDeletePlan = (planId: string, planNumber: string) => {
    Alert.alert(
      'Delete Flight Plan',
      `Are you sure you want to delete flight plan ${planNumber}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`${process.env.EXPO_PUBLIC_BACKEND_URL}/api/flight-plans/${planId}`, {
                method: 'DELETE',
              });
              
              if (response.ok) {
                setFlightPlans(prev => prev.filter(plan => plan.id !== planId));
                Alert.alert('Success', 'Flight plan deleted successfully.');
              } else {
                Alert.alert('Error', 'Failed to delete flight plan.');
              }
            } catch (error) {
              console.error('Error deleting flight plan:', error);
              Alert.alert('Error', 'Failed to delete flight plan.');
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderFlightPlanCard = (plan: FlightPlan) => (
    <View key={plan.id} style={styles.planCard}>
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.planNumber}>{plan.flight_plan_number}</Text>
          <Text style={styles.aircraft}>{plan.aircraft_id}</Text>
        </View>
        <TouchableOpacity 
          onPress={() => handleDeletePlan(plan.id, plan.flight_plan_number)}
          style={styles.deleteButton}
        >
          <Ionicons name="trash-outline" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.routeContainer}>
        <Text style={styles.airport}>{plan.from_airport}</Text>
        <View style={styles.routeArrow}>
          <Ionicons name="airplane" size={16} color="#60a5fa" />
        </View>
        <Text style={styles.airport}>{plan.to_airport}</Text>
      </View>
      
      <View style={styles.planDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Date:</Text>
          <Text style={styles.detailValue}>{plan.date}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Departure:</Text>
          <Text style={styles.detailValue}>{plan.departure_time}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Arrival:</Text>
          <Text style={styles.detailValue}>{plan.arrival_time}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Total Souls:</Text>
          <Text style={styles.detailValue}>{plan.total_souls}</Text>
        </View>
        
        {plan.fuel_calculations && (
          <View style={styles.fuelInfo}>
            <Text style={styles.fuelLabel}>Final Fuel: </Text>
            <Text style={styles.fuelValue}>{plan.fuel_calculations.final_fuel} tons</Text>
          </View>
        )}
        
        {plan.comments && (
          <View style={styles.commentsContainer}>
            <Text style={styles.commentsLabel}>Comments:</Text>
            <Text style={styles.commentsText} numberOfLines={2}>{plan.comments}</Text>
          </View>
        )}
      </View>
      
      <Text style={styles.createdAt}>Created: {formatDate(plan.created_at)}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar barStyle="light-content" backgroundColor="#1a365d" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#60a5fa" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Saved Flight Plans</Text>
        <TouchableOpacity onPress={handleRefresh} style={styles.refreshButton}>
          <Ionicons name="refresh" size={24} color="#10b981" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#60a5fa']}
            tintColor="#60a5fa"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading flight plans...</Text>
            </View>
          ) : flightPlans.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="document-outline" size={64} color="#64748b" />
              <Text style={styles.emptyTitle}>No Flight Plans</Text>
              <Text style={styles.emptyText}>
                You haven't saved any flight plans yet. Create your first flight plan to see it here.
              </Text>
              <TouchableOpacity 
                style={styles.createButton}
                onPress={() => router.push('/')}
              >
                <Text style={styles.createButtonText}>Create Flight Plan</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.planCount}>
                {flightPlans.length} flight plan{flightPlans.length !== 1 ? 's' : ''} saved
              </Text>
              {flightPlans.map(renderFlightPlanCard)}
            </>
          )}
        </View>
      </ScrollView>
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
  refreshButton: {
    padding: 8,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e2e8f0',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  createButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  planCount: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 16,
    textAlign: 'center',
  },
  planCard: {
    backgroundColor: '#334155',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#475569',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flex: 1,
  },
  planNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  aircraft: {
    fontSize: 14,
    color: '#60a5fa',
    marginTop: 2,
  },
  deleteButton: {
    padding: 8,
  },
  routeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  airport: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e2e8f0',
  },
  routeArrow: {
    marginHorizontal: 16,
  },
  planDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: '#94a3b8',
  },
  detailValue: {
    fontSize: 14,
    color: '#e2e8f0',
    fontWeight: '500',
  },
  fuelInfo: {
    flexDirection: 'row',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#475569',
  },
  fuelLabel: {
    fontSize: 14,
    color: '#94a3b8',
  },
  fuelValue: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  commentsContainer: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#475569',
  },
  commentsLabel: {
    fontSize: 12,
    color: '#94a3b8',
    marginBottom: 4,
  },
  commentsText: {
    fontSize: 14,
    color: '#e2e8f0',
    fontStyle: 'italic',
  },
  createdAt: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'right',
    marginTop: 8,
  },
});