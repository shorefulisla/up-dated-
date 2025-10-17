import React, { useState, useEffect, useRef } from "react";
import { StyleSheet, Text, TouchableOpacity, View, Animated, Alert, Vibration } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../../Utils/Colors";
import { useNavigation } from "@react-navigation/native";
import { toggleFavorite, isFavorite } from "../../Utils/FavoritesStorage";

export default function SingleBusiness({ business }) {
  const navigator = useNavigation();
  const [isBusinessFavorite, setIsBusinessFavorite] = useState(false);
  const scaleAnimation = useRef(new Animated.Value(1)).current;
  const heartAnimation = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    checkFavoriteStatus();
  }, [business?.id]);

  const checkFavoriteStatus = async () => {
    if (business?.id) {
      const favoriteStatus = await isFavorite(business.id);
      setIsBusinessFavorite(favoriteStatus);
    }
  };

  const handleFavoritePress = async () => {
    try {
      if (business?.id) {
        // Haptic feedback
        Vibration.vibrate(50);
        
        // Heart animation
        Animated.sequence([
          Animated.timing(heartAnimation, {
            toValue: 1.3,
            duration: 150,
            useNativeDriver: true,
          }),
          Animated.timing(heartAnimation, {
            toValue: 1,
            duration: 150,
            useNativeDriver: true,
          }),
        ]).start();

        await toggleFavorite(business.id);
        setIsBusinessFavorite(!isBusinessFavorite);
      }
    } catch (error) {
      Alert.alert('Error', 'Unable to update favorites. Please try again.');
    }
  };

  const handleCardPress = () => {
    // Scale animation on press
    Animated.sequence([
      Animated.timing(scaleAnimation, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnimation, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    navigator.push('business-details', { business: business });
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleAnimation }] }]}>
      <TouchableOpacity 
        style={styles.touchableContainer}
        onPress={handleCardPress}
        activeOpacity={0.9}
      >
        <View style={styles.imageContainer}>
          <Image 
            source={business?.images[0]?.url} 
            style={styles.image} 
            placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
            contentFit="cover"
            transition={300}
          />
          <TouchableOpacity 
            style={styles.favoriteButton}
            onPress={handleFavoritePress}
            activeOpacity={0.8}
          >
            <Animated.View style={{ transform: [{ scale: heartAnimation }] }}>
              <Ionicons 
                name={isBusinessFavorite ? "heart" : "heart-outline"} 
                size={24} 
                color={isBusinessFavorite ? Colors.RED : Colors.WHITE} 
              />
            </Animated.View>
          </TouchableOpacity>
        </View>
        <View style={styles.infoContainer}>
          <Text style={styles.businessName} numberOfLines={1}>
            {business?.name}
          </Text>
          <Text style={styles.contactPerson} numberOfLines={1}>
            {business?.contactPerson}
          </Text>
          {/* Enhanced Rating Display */}
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={14} color={Colors.PRIMARY} />
            <Text style={styles.ratingText}>
              {business?.rating ? business.rating.toFixed(1) : '4.5'} ({business?.reviewCount || '12'} reviews)
            </Text>
          </View>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>
              {business?.category?.name}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.WHITE,
    borderRadius: 20,
    marginVertical: 5,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    overflow: 'hidden',
    width: 180,
  },
  touchableContainer: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
  },
  infoContainer: {
    padding: 15,
    gap: 8,
  },
  image: {
    width: '100%',
    height: 120,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 25,
    padding: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  businessName: {
    fontSize: 16,
    fontFamily: "outfit-bold",
    color: Colors.BLACK,
    lineHeight: 20,
  },
  contactPerson: {
    fontSize: 13,
    fontFamily: "outfit-medium",
    color: Colors.GRAY,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    backgroundColor: Colors.PRIMARY_LIGHT,
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: 'outfit-medium',
    color: Colors.PRIMARY,
  },
  categoryBadge: {
    backgroundColor: Colors.LIGHT_GRAY,
    borderRadius: 10,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 6,
  },
  categoryText: {
    fontSize: 11,
    fontFamily: "outfit-medium",
    color: Colors.BLACK,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
