import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Colors from '../../Utils/Colors';
import PageHeading from '../../Components/PageHeading';
import { getFavorites, removeFavorite } from '../../Utils/FavoritesStorage';
import GlobalApi from '../../Utils/GlobalApi';

export default function FavoritesScreen() {
  const [favoriteBusinesses, setFavoriteBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useFocusEffect(
    React.useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const favoriteIds = await getFavorites();
      
      if (favoriteIds.length === 0) {
        setFavoriteBusinesses([]);
        setLoading(false);
        return;
      }

      // Fetch all businesses and filter favorites
      const response = await GlobalApi.getBusinessList();
      if (response.success) {
        const allBusinesses = response.data?.businessLists || [];
        const favorites = allBusinesses.filter(business => 
          favoriteIds.includes(business.id)
        );
        setFavoriteBusinesses(favorites);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (businessId) => {
    await removeFavorite(businessId);
    setFavoriteBusinesses(prev => prev.filter(business => business.id !== businessId));
  };

  const renderFavoriteItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.businessCard}
      onPress={() => navigation.navigate('business-details', { business: item })}
    >
      <Image 
        source={item?.images[0]?.url}
        style={styles.businessImage}
        placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
        contentFit="cover"
        transition={300}
      />
      <View style={styles.businessInfo}>
        <Text style={styles.businessName}>{item?.name}</Text>
        <Text style={styles.businessContact}>{item?.contactPerson}</Text>
        <Text style={styles.businessCategory}>{item?.category?.name}</Text>
      </View>
      <TouchableOpacity 
        style={styles.removeButton}
        onPress={() => handleRemoveFavorite(item.id)}
      >
        <Ionicons name="heart" size={24} color={Colors.RED} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <PageHeading title="My Favorites" />
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading favorites...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <PageHeading title="My Favorites" />
      {favoriteBusinesses.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="heart-outline" size={80} color={Colors.GRAY} />
          <Text style={styles.emptyTitle}>No Favorites Yet</Text>
          <Text style={styles.emptySubtitle}>
            Start adding businesses to your favorites by tapping the heart icon
          </Text>
        </View>
      ) : (
        <FlatList
          data={favoriteBusinesses}
          renderItem={renderFavoriteItem}
          keyExtractor={(item) => item.id}
          style={styles.list}
          showsVerticalScrollIndicator={false}
        />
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
  list: {
    marginTop: 15,
  },
  businessCard: {
    flexDirection: 'row',
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  businessImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },
  businessInfo: {
    flex: 1,
    marginLeft: 15,
    justifyContent: 'center',
  },
  businessName: {
    fontSize: 16,
    fontFamily: 'outfit-medium',
    color: Colors.BLACK,
    marginBottom: 5,
  },
  businessContact: {
    fontSize: 14,
    fontFamily: 'outfit',
    color: Colors.GRAY,
    marginBottom: 5,
  },
  businessCategory: {
    fontSize: 12,
    fontFamily: 'outfit',
    color: Colors.PRIMARY,
    backgroundColor: Colors.PRIMARY_LIGHT,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  removeButton: {
    padding: 10,
    justifyContent: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    fontFamily: 'outfit',
    color: Colors.GRAY,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontFamily: 'outfit-bold',
    color: Colors.BLACK,
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 16,
    fontFamily: 'outfit',
    color: Colors.GRAY,
    textAlign: 'center',
    lineHeight: 24,
  },
});
