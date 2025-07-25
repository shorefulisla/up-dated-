import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_KEY = 'user_favorites';

export const getFavorites = async () => {
  try {
    const favorites = await AsyncStorage.getItem(FAVORITES_KEY);
    return favorites ? JSON.parse(favorites) : [];
  } catch (error) {
    console.error('Error getting favorites:', error);
    return [];
  }
};

export const addFavorite = async (businessId) => {
  try {
    const favorites = await getFavorites();
    if (!favorites.includes(businessId)) {
      favorites.push(businessId);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    }
    return favorites;
  } catch (error) {
    console.error('Error adding favorite:', error);
    return [];
  }
};

export const removeFavorite = async (businessId) => {
  try {
    const favorites = await getFavorites();
    const updatedFavorites = favorites.filter(id => id !== businessId);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
    return updatedFavorites;
  } catch (error) {
    console.error('Error removing favorite:', error);
    return [];
  }
};

export const toggleFavorite = async (businessId) => {
  try {
    const favorites = await getFavorites();
    if (favorites.includes(businessId)) {
      return await removeFavorite(businessId);
    } else {
      return await addFavorite(businessId);
    }
  } catch (error) {
    console.error('Error toggling favorite:', error);
    return [];
  }
};

export const isFavorite = async (businessId) => {
  try {
    const favorites = await getFavorites();
    return favorites.includes(businessId);
  } catch (error) {
    console.error('Error checking favorite:', error);
    return false;
  }
};
