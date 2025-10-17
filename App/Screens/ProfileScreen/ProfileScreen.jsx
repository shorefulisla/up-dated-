import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet, StatusBar } from "react-native";
import React from "react";
import { Image } from "expo-image";
import { useUser, useAuth } from "@clerk/clerk-expo";
import { useNavigation } from "@react-navigation/native";
import Colors from "../../Utils/Colors";
import { Ionicons } from "@expo/vector-icons";

export default function ProfileScreen() {
  const { user } = useUser();
  const { signOut } = useAuth();
  const navigation = useNavigation();

  const profileMenu = [
    { 
      name: "Home", 
      icon: "home-outline", 
      action: "home",
      description: "Go to home screen"
    },
    { 
      name: "My Bookings", 
      icon: "calendar-outline", 
      action: "booking",
      description: "View your appointments"
    },
    { 
      name: "Contact Us", 
      icon: "mail-outline", 
      action: "contact",
      description: "Get in touch with support"
    },
    { 
      name: "Logout", 
      icon: "log-out-outline", 
      action: "logout",
      description: "Sign out of your account",
      isDestructive: true
    },
  ];

  const handleMenuPress = async (action) => {
    switch (action) {
      case "home":
        navigation.getParent()?.navigate("home");
        break;
      case "booking":
        navigation.getParent()?.navigate("booking");
        break;
      case "contact":
        navigation.navigate("contact-us");
        break;
      case "logout":
        Alert.alert(
          "Logout",
          "Are you sure you want to logout?",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Logout",
              style: "destructive",
              onPress: async () => {
                try {
                  await signOut();
                  // The app will automatically navigate to login screen
                  // because of the SignedIn/SignedOut logic in App.js
                } catch (error) {
                  Alert.alert("Error", "Failed to logout. Please try again.");
                  console.error("Logout error:", error);
                }
              },
            },
          ]
        );
        break;
      default:
        break;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.PRIMARY} />
      
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <Text style={styles.pageTitle}>Profile</Text>
        <View style={styles.profileInfo}>
          <View style={styles.profileImageContainer}>
            <Image
              source={user?.imageUrl}
              style={styles.profileImage}
              placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
              contentFit="cover"
              transition={300}
            />
          </View>
          <Text style={styles.userName}>{user?.fullName}</Text>
          <Text style={styles.userEmail}>{user?.primaryEmailAddress?.emailAddress}</Text>
        </View>
      </View>

      {/* Menu List */}
      <View style={styles.menuContainer}>
        <FlatList
          data={profileMenu}
          keyExtractor={(item) => item.action}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.menuItem,
                item.isDestructive && styles.menuItemDestructive
              ]}
              onPress={() => handleMenuPress(item.action)}
              activeOpacity={0.7}
            >
              <View style={styles.menuItemLeft}>
                <View style={[
                  styles.iconContainer,
                  item.isDestructive && styles.iconContainerDestructive
                ]}>
                  <Ionicons
                    name={item.icon}
                    size={22}
                    color={item.isDestructive ? Colors.RED : Colors.PRIMARY}
                  />
                </View>
                <View style={styles.menuTextContainer}>
                  <Text style={[
                    styles.menuTitle,
                    item.isDestructive && styles.menuTitleDestructive
                  ]}>
                    {item.name}
                  </Text>
                  <Text style={styles.menuDescription}>{item.description}</Text>
                </View>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={Colors.GRAY}
              />
            </TouchableOpacity>
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.menuList}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
  },
  profileHeader: {
    backgroundColor: Colors.PRIMARY,
    paddingBottom: 40,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  pageTitle: {
    fontSize: 28,
    fontFamily: 'outfit-medium',
    color: Colors.WHITE,
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 20,
  },
  profileInfo: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  profileImageContainer: {
    backgroundColor: Colors.WHITE,
    borderRadius: 60,
    padding: 4,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  userName: {
    fontSize: 22,
    fontFamily: 'outfit-medium',
    color: Colors.WHITE,
    marginTop: 15,
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    fontFamily: 'outfit',
    color: Colors.WHITE,
    opacity: 0.9,
  },
  menuContainer: {
    flex: 1,
    paddingTop: 30,
  },
  menuList: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.WHITE,
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  menuItemDestructive: {
    borderColor: Colors.LIGHT_RED,
    borderWidth: 1,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    backgroundColor: Colors.PRIMARY_LIGHT,
    borderRadius: 12,
    padding: 12,
    marginRight: 15,
  },
  iconContainerDestructive: {
    backgroundColor: Colors.LIGHT_RED,
  },
  menuTextContainer: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontFamily: 'outfit-medium',
    color: Colors.BLACK,
    marginBottom: 2,
  },
  menuTitleDestructive: {
    color: Colors.RED,
  },
  menuDescription: {
    fontSize: 12,
    fontFamily: 'outfit',
    color: Colors.GRAY,
  },
});
