import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from "react-native";
import React, { useState } from "react";
import { Image } from "expo-image";
import { useUser } from "@clerk/clerk-expo";
import Colors from "../../Utils/Colors";
import { FontAwesome } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function Header() {
  const { user, isLoading } = useUser();
  const navigation = useNavigation();
  const [searchText, setSearchText] = useState('');

  const handleBookmarkPress = () => {
    // Navigate to favorites screen
    navigation.navigate('favorites');
  };

  const handleSearch = () => {
    if (searchText.trim().length < 2) {
      Alert.alert('Search', 'Please enter at least 2 characters to search');
      return;
    }
    
    navigation.navigate('business-list', { 
      categoryName: `Results for "${searchText}"`,
      searchQuery: searchText.trim()
    });
    setSearchText(''); // Clear search after navigation
  };

  return (
    <View style={styles.container}>
      {/* Profile Section */}
      <View style={styles.profileMainContainer}>
        <View style={styles.profileContainer}>
          <Image 
            source={user?.imageUrl} 
            style={styles.userImage} 
            placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
            contentFit="cover"
            transition={300}
          />
          <View>
            <Text style={{ color: Colors.WHITE,fontFamily: 'outfit' }}>Welcome,</Text>
            <Text style={{ color: Colors.WHITE, fontSize:20,fontFamily: 'outfit-medium'}}>{user?.fullName}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleBookmarkPress}>
          <FontAwesome name="bookmark" size={27} color={Colors.WHITE} />
        </TouchableOpacity>
      </View>
      <View style={styles.searchBarContainer}>
        <TextInput 
          placeholder="Search services..." 
          style={styles.textInput}
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          placeholderTextColor={Colors.GRAY}
        />
        <TouchableOpacity onPress={handleSearch} style={styles.searchBtnContainer}>
          <FontAwesome name="search" style={styles.searchBtn} size={24} color={Colors.PRIMARY} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: Colors.PRIMARY,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  profileMainContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  profileContainer: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  userImage: {
    width: 45,
    height: 45,
    borderRadius: 99,
  },
  textInput: {
    padding: 12,
    paddingHorizontal: 16,
    backgroundColor: Colors.WHITE,
    borderRadius: 12,
    width: '85%',
    fontSize: 16,
    fontFamily: 'outfit',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchBarContainer: {
    marginTop: 15,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  searchBtnContainer: {
    backgroundColor: Colors.WHITE,
    padding: 12,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchBtn: {
    // Remove background and padding since it's now in container
  }
});
