import { View, Text, FlatList, StyleSheet, RefreshControl, Animated, Dimensions, TouchableOpacity } from "react-native";
import React, { useEffect, useState, useRef } from "react";
import GlobalApi from "../../Utils/GlobalApi";
import Heading from "../../Components/Heading";
import Colors from "../../Utils/Colors";
import SingleBusiness from "./SingleBusiness";
import { useNavigation } from "@react-navigation/native";
import { BusinessCardSkeleton } from "../../Components/LoadingSkeleton";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get('window');

export default function BusinessList() {
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  
  // Animation refs
  const fadeAnims = useRef([]).current;
  const scaleAnims = useRef([]).current;

  useEffect(() => {
    getBusiness();
  }, []);

  useEffect(() => {
    // Initialize animations for businesses
    if (business.length > 0) {
      business.slice(0, 4).forEach((_, index) => {
        if (!fadeAnims[index]) {
          fadeAnims[index] = new Animated.Value(0);
          scaleAnims[index] = new Animated.Value(0.8);
        }
      });
      
      // Stagger animations
      const animations = business.slice(0, 4).map((_, index) => 
        Animated.parallel([
          Animated.timing(fadeAnims[index], {
            toValue: 1,
            duration: 500,
            delay: index * 100,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnims[index], {
            toValue: 1,
            tension: 60,
            friction: 8,
            delay: index * 100,
            useNativeDriver: true,
          }),
        ])
      );
      
      Animated.stagger(50, animations).start();
    }
  }, [business]);

  const getBusiness = async () => {   // this function is used to get the business list from the API
    try {
      setLoading(true);
      setError(null);
      const response = await GlobalApi.getBusinessList();
      if (response.success) {
        setBusiness(response.data?.businessLists || []);
      } else {
        setError(response.error);
      }
    } catch (err) {
      setError('Failed to load businesses');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await getBusiness();
    setRefreshing(false);
  };

  const handleViewAll = () => {
    navigation.navigate('business-list', { 
      categoryName: 'All Businesses',
      businesses: business 
    });
  };

  return (
    <View style={styles.businessSection}>
      <View style={styles.headerContainer}>
        <Heading text={"Latest Business"} isViewAll={false} />
        <TouchableOpacity
          style={styles.viewAllButton}
          onPress={handleViewAll}
          activeOpacity={0.8}
        >
          <Text style={styles.viewAllText}>View All</Text>
          <Ionicons name="arrow-forward" size={16} color={Colors.PRIMARY} />
        </TouchableOpacity>
      </View>
      
      {loading && !refreshing ? (
        <View style={styles.skeletonContainer}>
          {[1, 2, 3, 4].map((_, index) => (
            <BusinessCardSkeleton key={`skeleton-${index}`} />
          ))}
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="warning-outline" size={40} color={Colors.GRAY} />
          <Text style={styles.errorText}>Failed to load businesses</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={getBusiness}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={business.slice(0, 4)}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          scrollEnabled={true}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={[Colors.PRIMARY]}
              tintColor={Colors.PRIMARY}
            />
          }
          renderItem={({ item, index }) => (
            <Animated.View
              style={[
                styles.businessItemWrapper,
                {
                  opacity: fadeAnims[index] || 1,
                  transform: [{ scale: scaleAnims[index] || 1 }]
                }
              ]}
            >
              <SingleBusiness business={item}/>
            </Animated.View>
          )}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  businessSection: {
    marginTop: 10,
    marginBottom: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.PRIMARY_LIGHT,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  viewAllText: {
    fontSize: 14,
    fontFamily: "outfit-medium",
    color: Colors.PRIMARY,
  },
  businessItemWrapper: {
    marginRight: 15,
  },
  listContainer: {
    paddingHorizontal: 20,
  },
  skeletonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 15,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: Colors.LIGHT_GRAY,
    marginHorizontal: 20,
    borderRadius: 15,
  },
  errorText: {
    fontSize: 16,
    fontFamily: "outfit-medium",
    color: Colors.GRAY,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  retryBtn: {
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: {
    color: Colors.WHITE,
    fontFamily: "outfit-medium",
    fontSize: 14,
  },
});
