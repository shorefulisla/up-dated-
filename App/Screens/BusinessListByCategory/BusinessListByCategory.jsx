import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useEffect, useState, useRef } from "react";
import { FlatList, Text, View, StyleSheet, Animated, RefreshControl, TouchableOpacity, SafeAreaView, StatusBar } from "react-native";
import PageHeading from "../../Components/PageHeading";
import Colors from "../../Utils/Colors";
import GlobalApi from "../../Utils/GlobalApi";
import BusinessListItem from "./BusinessListItem";
import { BusinessCardSkeleton } from "../../Components/LoadingSkeleton";
import { Ionicons } from "@expo/vector-icons";

export default function BusinessListByCategory() {
  const [businessList, setBusinessList] = useState();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const param = useRoute().params;
  
  // Animation refs
  const fadeAnims = useRef([]).current;
  const scaleAnims = useRef([]).current;
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setLoading(true);
    if (param?.searchQuery) {
      searchBusiness();
    } else if (param?.category) {
      getBusinessByCategory();
    } else if (param?.businesses) {
      setBusinessList(param.businesses);
      setLoading(false);
    }
    
    // Animate header
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [param]);

  useEffect(() => {
    // Initialize animations for business items
    if (businessList && businessList.length > 0) {
      businessList.forEach((_, index) => {
        if (!fadeAnims[index]) {
          fadeAnims[index] = new Animated.Value(0);
          scaleAnims[index] = new Animated.Value(0.8);
        }
      });
      
      // Stagger animations
      const animations = businessList.map((_, index) => 
        Animated.parallel([
          Animated.timing(fadeAnims[index], {
            toValue: 1,
            duration: 400,
            delay: index * 50,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnims[index], {
            toValue: 1,
            tension: 60,
            friction: 8,
            delay: index * 50,
            useNativeDriver: true,
          }),
        ])
      );
      
      Animated.stagger(30, animations).start();
    }
  }, [businessList]);

  const getBusinessByCategory = async () => {
    try {
      const response = await GlobalApi.getBusinessListByCategory(param.category);
      if (response.success) {
        setBusinessList(response.data?.businessLists || []);
      } else {
        console.error('Error fetching businesses:', response.error);
        setBusinessList([]);
      }
    } catch (error) {
      console.error('Error fetching businesses:', error);
      setBusinessList([]);
    } finally {
      setLoading(false);
    }
  };

  const searchBusiness = async () => {
    try {
      // Search functionality - filter all businesses by search query
      const response = await GlobalApi.getBusinessList();
      if (response.success) {
        const filteredBusinesses = response.data?.businessLists?.filter(business => 
          business.name.toLowerCase().includes(param.searchQuery.toLowerCase()) ||
          business.about?.toLowerCase().includes(param.searchQuery.toLowerCase())
        ) || [];
        setBusinessList(filteredBusinesses);
      } else {
        setBusinessList([]);
      }
    } catch (error) {
      console.error('Error searching businesses:', error);
      setBusinessList([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (param?.searchQuery) {
      await searchBusiness();
    } else if (param?.category) {
      await getBusinessByCategory();
    }
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.WHITE} />
      
      <Animated.View style={[styles.header, { opacity: headerAnim }]}>
        <PageHeading title={param?.categoryName || param?.category || 'Business List'}/>
        {businessList && businessList.length > 0 && (
          <View style={styles.statsContainer}>
            <Text style={styles.statsText}>
              {businessList.length} {businessList.length === 1 ? 'business' : 'businesses'} found
            </Text>
          </View>
        )}
      </Animated.View>

      {loading && !refreshing ? (
        <View style={styles.skeletonContainer}>
          {[1, 2, 3, 4, 5, 6].map((_, index) => (
            <BusinessCardSkeleton key={`skeleton-${index}`} />
          ))}
        </View>
      ) : businessList?.length > 0 ? (
        <FlatList
          data={businessList}
          style={styles.listStyle}
          contentContainerStyle={styles.listContainer}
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
              <BusinessListItem business={item} />
            </Animated.View>
          )}
          keyExtractor={(item, index) => `business-${item?.id || index}`}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="business-outline" size={60} color={Colors.GRAY} />
          <Text style={styles.emptyTitle}>No Businesses Found</Text>
          <Text style={styles.emptySubtitle}>
            {param?.searchQuery 
              ? `No businesses match "${param.searchQuery}"`
              : "No businesses available in this category"
            }
          </Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRefresh}>
            <Text style={styles.retryText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
  },
  header: {
    backgroundColor: Colors.WHITE,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LIGHT_GRAY,
  },
  statsContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  statsText: {
    fontSize: 14,
    fontFamily: "outfit-medium",
    color: Colors.GRAY,
  },
  listStyle: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  businessItemWrapper: {
    marginBottom: 15,
  },
  skeletonContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 15,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "outfit-medium",
    color: Colors.BLACK,
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "outfit",
    color: Colors.GRAY,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  retryBtn: {
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  retryText: {
    color: Colors.WHITE,
    fontFamily: "outfit-medium",
    fontSize: 16,
  },
});
