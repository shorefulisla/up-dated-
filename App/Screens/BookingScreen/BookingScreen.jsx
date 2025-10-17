import { View, Text, FlatList, StyleSheet, RefreshControl, StatusBar } from "react-native";
import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-expo";
import GlobalApi from "../../Utils/GlobalApi";
import BusinessListItem from "../BusinessListByCategory/BusinessListItem";
import BookingListItem from "../BusinessListByCategory/BookingListItem";
import Colors from "../../Utils/Colors";
import { Ionicons } from "@expo/vector-icons";
import { BusinessCardSkeleton } from "../../Components/LoadingSkeleton";

export default function BookingScreen() {
  const { user } = useUser();
  const [bookingList, setBookingList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    user && getUserBookings();
  }, [user]);

  const getUserBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await GlobalApi.getUserBookings(user?.primaryEmailAddress?.emailAddress);
      setBookingList(res?.bookings || []);
    } catch (err) {
      setError('Failed to load bookings');
      console.error('Booking fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="calendar-outline" size={80} color={Colors.GRAY} />
      <Text style={styles.emptyTitle}>No Bookings Yet</Text>
      <Text style={styles.emptySubtitle}>
        Your bookings will appear here once you start scheduling services
      </Text>
    </View>
  );

  const renderError = () => (
    <View style={styles.errorContainer}>
      <Ionicons name="alert-circle-outline" size={60} color={Colors.RED} />
      <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
      <Text style={styles.errorSubtitle}>{error}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.WHITE} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <Text style={styles.headerSubtitle}>
          {bookingList.length} {bookingList.length === 1 ? 'booking' : 'bookings'}
        </Text>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          {[1, 2, 3].map((item, index) => (
            <BusinessCardSkeleton key={`booking-skeleton-${index}`} />
          ))}
        </View>
      ) : error ? (
        renderError()
      ) : (
        <FlatList
          data={bookingList}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          onRefresh={getUserBookings}
          refreshing={loading}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={getUserBookings}
              colors={[Colors.PRIMARY]}
              tintColor={Colors.PRIMARY}
            />
          }
          renderItem={({ item, index }) => (
            <BookingListItem business={item?.businessList} booking={item} />
          )}
          ListEmptyComponent={renderEmptyState}
          contentContainerStyle={bookingList.length === 0 ? styles.emptyList : styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: Colors.WHITE,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LIGHT_GRAY,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: 'outfit-medium',
    color: Colors.BLACK,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    fontFamily: 'outfit',
    color: Colors.GRAY,
  },
  loadingContainer: {
    padding: 20,
    gap: 15,
  },
  list: {
    padding: 20,
    paddingBottom: 100,
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'outfit-medium',
    color: Colors.BLACK,
    marginTop: 20,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: 'outfit',
    color: Colors.GRAY,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 40,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  errorTitle: {
    fontSize: 18,
    fontFamily: 'outfit-medium',
    color: Colors.RED,
    marginTop: 20,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 14,
    fontFamily: 'outfit',
    color: Colors.GRAY,
    textAlign: 'center',
  },
});
