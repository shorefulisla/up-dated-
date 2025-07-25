import { View, Text, FlatList, StyleSheet, Touchable, TouchableOpacity, RefreshControl } from "react-native";
import React, { useEffect, useState } from "react";
import { Image } from "expo-image";
import GlobalApi from "../../Utils/GlobalApi";
import Heading from "../../Components/Heading";
import Colors from "../../Utils/Colors";
import { useNavigation } from "@react-navigation/native";

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const navigator = useNavigation();
  
  useEffect(() => {
    getCategories();
  }, []);

  const getCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await GlobalApi.getCategory();
      if (response.success) {
        setCategories(response.data?.categories || []);
      } else {
        setError(response.error);
      }
    } catch (err) {
      setError('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await getCategories();
    setRefreshing(false);
  };

  const handleViewAllCategories = () => {
    navigator.navigate('all-categories');
  };

  return (
    <View style={{ marginTop: 10 }}>
      <Heading text={"Categories"} isViewAll={true} onPress={handleViewAllCategories} />
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading categories...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
        </View>
      ) : (
        <FlatList
          data={categories}
          numColumns={4}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          renderItem={({ item, index }) => index <= 7 && (
            <TouchableOpacity 
            style={styles.container}
            onPress={() =>navigator.push('business-list',{category: item?.name})}
            >
              <View style={styles.iconContainer}>
                <Image
                  source={item?.icon?.url}
                  style={{ width: 30, height: 30 }}
                  placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
                  contentFit="contain"
                  transition={200}
                />
              </View>
              <Text style={{fontFamily:'outfit-medium',marginTop:5}}>{item?.name}</Text>
            </TouchableOpacity>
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
