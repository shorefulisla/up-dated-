import { View, Text, StyleSheet, TouchableOpacity, Animated } from "react-native";
import React, { useRef } from "react";
import { Image } from "expo-image";
import Colors from "../../Utils/Colors";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

export default function BusinessListItem({ business }) {
  const navigator = useNavigation();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    // Press animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.96,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate after animation
    setTimeout(() => {
      navigator.push('business-details', { business: business });
    }, 150);
  };

  return (
    <Animated.View style={[styles.animatedContainer, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.container}
        onPress={handlePress}
        activeOpacity={0.9}
      >
        <View style={styles.imageContainer}>
          <Image 
            source={business?.images?.[0]?.url} 
            style={styles.image} 
            placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
            contentFit="cover"
            transition={300}
          />
          {business?.category?.name && (
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{business.category.name}</Text>
            </View>
          )}
        </View>
        
        <View style={styles.contentContainer}>
          <View style={styles.headerRow}>
            <Text style={styles.businessName} numberOfLines={1}>
              {business?.name}
            </Text>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color={Colors.PRIMARY} />
              <Text style={styles.ratingText}>
                {business?.rating ? business.rating.toFixed(1) : '4.5'}
              </Text>
            </View>
          </View>
          
          <Text style={styles.contactPerson} numberOfLines={1}>
            <Ionicons name="person-outline" size={14} color={Colors.GRAY} />
            {' '}{business?.contactPerson}
          </Text>
          
          <Text style={styles.address} numberOfLines={2}>
            <Ionicons name="location-outline" size={14} color={Colors.PRIMARY} />
            {' '}{business?.address}
          </Text>
          
          <View style={styles.footer}>
            <Text style={styles.viewMore}>View Details</Text>
            <Ionicons name="arrow-forward" size={16} color={Colors.PRIMARY} />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  animatedContainer: {
    marginBottom: 2,
  },
  container: {
    backgroundColor: Colors.WHITE,
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    flexDirection: 'row',
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: 120,
    height: 120,
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  categoryBadgeText: {
    fontSize: 10,
    fontFamily: "outfit-bold",
    color: Colors.WHITE,
    textTransform: 'uppercase',
  },
  contentContainer: {
    flex: 1,
    padding: 15,
    justifyContent: 'space-between',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  businessName: {
    fontSize: 18,
    fontFamily: "outfit-bold",
    color: Colors.BLACK,
    flex: 1,
    marginRight: 10,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.PRIMARY_LIGHT,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 2,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: 'outfit-bold',
    color: Colors.PRIMARY,
  },
  contactPerson: {
    fontSize: 14,
    fontFamily: "outfit-medium",
    color: Colors.GRAY,
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  address: {
    fontSize: 13,
    fontFamily: "outfit",
    color: Colors.GRAY,
    lineHeight: 18,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  viewMore: {
    fontSize: 14,
    fontFamily: "outfit-medium",
    color: Colors.PRIMARY,
  },
});
