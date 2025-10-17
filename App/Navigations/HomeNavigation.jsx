import { View, Text } from 'react-native'
import React from 'react'
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../Screens/HomeScreen/HomeScreen';
import BusinessListByCategory from '../Screens/BusinessListByCategory/BusinessListByCategory';
import BusinessDetailsScreen from '../Screens/BusinessDetailsScreen/BusinessDetailsScreen';
import CategoriesScreen from '../Screens/CategoriesScreen/CategoriesScreen';
import FavoritesScreen from '../Screens/FavoritesScreen/FavoritesScreen';
import AllCategoriesScreen from '../Screens/AllCategoriesScreen/AllCategoriesScreen';

const Stack = createStackNavigator();
export default function HomeNavigation() {
  return (
    <Stack.Navigator screenOptions={{headerShown:false}}>
      <Stack.Screen name="home-main" component={HomeScreen} />
      <Stack.Screen name="business-list" component={BusinessListByCategory} />
      <Stack.Screen name="business-details" component={BusinessDetailsScreen} />
      <Stack.Screen name="all-categories" component={CategoriesScreen} />
      <Stack.Screen name="AllCategories" component={AllCategoriesScreen} />
      <Stack.Screen name="favorites" component={FavoritesScreen} />
    </Stack.Navigator>
  )
}