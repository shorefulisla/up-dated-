import { View, Text, StatusBar, ScrollView, RefreshControl } from "react-native";
import React, { useState } from "react";
import Header from "./Header";
import Slider from "./Slider";
import Categories from "./Categories";
import BusinessList from "./BusinessList";
import Colors from "../../Utils/Colors";

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Add any global refresh logic here if needed
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate refresh
    setRefreshing(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: Colors.WHITE }}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.WHITE} />
      {/* Header */}
      <Header />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.PRIMARY]}
            tintColor={Colors.PRIMARY}
          />
        }
      >
        <View style={{padding:20}}>
          {/* Slider */}
          <Slider />
          {/* Categories */}
          <Categories/>
          {/* BusinessList */}
          <BusinessList/>
        </View>
      </ScrollView>
    </View>
  );
}
