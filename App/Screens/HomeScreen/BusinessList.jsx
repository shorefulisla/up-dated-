import { View, Text, FlatList, StyleSheet, RefreshControl } from "react-native";
import React, { useEffect, useState } from "react";
import GlobalApi from "../../Utils/GlobalApi";
import Heading from "../../Components/Heading";
import Colors from "../../Utils/Colors";
import SingleBusiness from "./SingleBusiness";
import { useNavigation } from "@react-navigation/native";

export default function BusinessList() {
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();

  useEffect(() => {
    getBusiness();
  }, []);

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
    <View style={{ marginTop: 10 }}>
      <Heading text={"Latest Business"} isViewAll={true} onPress={handleViewAll} />
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading businesses...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
        </View>
      ) : (
        <FlatList
          data={business}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item, index }) => index <= 3 && (
            <View style={styles.container}>
              <SingleBusiness business={item}/>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
    container: {
    flex: 1,
    alignItems: 'center',
    marginRight: 10
  },
  iconContainer: {
    backgroundColor: Colors.LIGHT_GRAY,
    padding: 17,
    borderRadius: 99,
  },
  loadingContainer: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'outfit',
    color: Colors.GRAY,
  },
  errorContainer: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 14,
    fontFamily: 'outfit',
    color: Colors.RED,
    textAlign: 'center',
  },
});
