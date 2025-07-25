import { View, Text, FlatList, StyleSheet, TouchableOpacity } from "react-native";
import React, { useEffect, useState } from "react";
import { Image } from "expo-image";
import GlobalApi from "../../Utils/GlobalApi";
import Colors from "../../Utils/Colors";
import { useNavigation } from "@react-navigation/native";
import PageHeading from "../../Components/PageHeading";

export default function CategoriesScreen() {
  const [categories, setCategories] = useState();
  const navigation = useNavigation();
  
  useEffect(() => {
    getCategories();
  }, []);

  const getCategories = async () => {
    try {
      const response = await GlobalApi.getCategory();
      if (response.success) {
        setCategories(response.data?.categories || []);
      } else {
        console.error('Error fetching categories:', response.error);
        setCategories([]);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    }
  };

  const renderCategoryItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.categoryItem}
      onPress={() => navigation.navigate('business-list', {category: item?.name})}
    >
      <View style={styles.iconContainer}>
        <Image
          source={item?.icon?.url}
          style={styles.categoryIcon}
          placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
          contentFit="contain"
          transition={200}
        />
      </View>
      <Text style={styles.categoryName}>{item?.name}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <PageHeading title="All Categories" />
      {categories?.length > 0 ? (
        <FlatList
          data={categories}
          numColumns={3}
          style={styles.categoriesList}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <Text style={styles.noDataText}>No Categories Found!</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 30,
    backgroundColor: Colors.WHITE,
  },
  categoriesList: {
    marginTop: 15,
  },
  categoryItem: {
    flex: 1,
    alignItems: 'center',
    margin: 10,
    padding: 15,
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  iconContainer: {
    backgroundColor: Colors.LIGHT_GRAY,
    padding: 20,
    borderRadius: 50,
    marginBottom: 10,
  },
  categoryIcon: {
    width: 40,
    height: 40,
  },
  categoryName: {
    fontFamily: 'outfit-medium',
    fontSize: 14,
    textAlign: 'center',
    color: Colors.BLACK,
  },
  noDataText: {
    fontSize: 20,
    fontFamily: "outfit-medium",
    textAlign: 'center',
    color: Colors.GRAY,
    marginTop: '20%',
  },
});
