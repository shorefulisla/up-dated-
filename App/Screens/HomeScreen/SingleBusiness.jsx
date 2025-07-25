import React, { useState, useEffect } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../../Utils/Colors";
import { useNavigation } from "@react-navigation/native";
import { toggleFavorite, isFavorite } from "../../Utils/FavoritesStorage";

export default function SingleBusiness({ business }) {
  const navigator = useNavigation();
  const [isBusinessFavorite, setIsBusinessFavorite] = useState(false);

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
    if (business?.id) {
      await toggleFavorite(business.id);
      setIsBusinessFavorite(!isBusinessFavorite);
    }
  };

  return (
    <TouchableOpacity 
    style={styles.container}
    onPress={() =>navigator.push('business-details',{business: business})}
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
        >
          <Ionicons 
            name={isBusinessFavorite ? "heart" : "heart-outline"} 
            size={24} 
            color={isBusinessFavorite ? Colors.RED : Colors.WHITE} 
          />
        </TouchableOpacity>
      </View>
      <View style={styles.infoContainer}>
        <Text style={{ fontSize: 17, fontFamily: "outfit-medium" }}>
          {business?.name}
        </Text>
        <Text style={{ fontSize: 13, fontFamily: "outfit", color:Colors.GRAY }}>
          {business?.contactPerson}
        </Text>
        {/* Rating Display */}
        <View style={styles.ratingContainer}>
          <Ionicons name="star" size={14} color={Colors.PRIMARY} />
          <Text style={styles.ratingText}>
            {business?.rating ? business.rating.toFixed(1) : '4.5'} ({business?.reviewCount || '12'} reviews)
          </Text>
        </View>
        <Text
          style={{
            fontSize: 10,
            fontFamily: "outfit",
            padding: 3,
            color: Colors.PRIMARY,
            backgroundColor:Colors.PRIMARY_LIGHT,
            borderRadius:3,
            alignSelf:"flex-start",
            paddingHorizontal:7,
          }}
        >
          {business?.category?.name}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 10,
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
  },
  imageContainer: {
    position: 'relative',
  },
  infoContainer:{
    padding:7,
    display:'flex',
    gap:3
  },
  image: {
    width: 160,
    height: 100,
    borderRadius: 10,
  },
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 6,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontFamily: 'outfit',
    color: Colors.GRAY,
  },
});
