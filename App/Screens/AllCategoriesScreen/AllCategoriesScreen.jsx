import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Animated,
  Dimensions,
  TextInput,
  SafeAreaView,
  StatusBar,
} from "react-native";
import React, { useEffect, useState, useRef } from "react";
import { Image } from "expo-image";
import GlobalApi from "../../Utils/GlobalApi";
import Colors from "../../Utils/Colors";
import { useNavigation } from "@react-navigation/native";
import { CategorySkeleton } from "../../Components/LoadingSkeleton";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get('window');
const ITEM_WIDTH = (width - 60) / 3; // 3 columns for better display

export default function AllCategoriesScreen() {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [layoutMode, setLayoutMode] = useState('grid'); // 'grid' or 'list'
  const navigator = useNavigation();

  // Animation refs
  const fadeAnims = useRef([]).current;
  const scaleAnims = useRef([]).current;
  const pressAnim = useRef(new Animated.Value(1)).current;
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    getCategories();
    // Animate header
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    // Filter categories based on search text
    if (searchText.trim() === '') {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter(category =>
        category.name.toLowerCase().includes(searchText.toLowerCase())
      );
      setFilteredCategories(filtered);
    }
  }, [searchText, categories]);

  useEffect(() => {
    // Initialize animations for categories
    if (filteredCategories.length > 0) {
      filteredCategories.forEach((_, index) => {
        if (!fadeAnims[index]) {
          fadeAnims[index] = new Animated.Value(0);
          scaleAnims[index] = new Animated.Value(0.8);
        }
      });

      // Stagger animations
      const animations = filteredCategories.map((_, index) =>
        Animated.parallel([
          Animated.timing(fadeAnims[index], {
            toValue: 1,
            duration: 400,
            delay: index * 50,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnims[index], {
            toValue: 1,
            tension: 60,
            friction: 8,
            delay: index * 50,
            useNativeDriver: true,
          }),
        ])
      );

      Animated.stagger(30, animations).start();
    }
  }, [filteredCategories]);

  const getCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await GlobalApi.getCategory();
      if (response.success) {
        const categoriesData = response.data?.categories || [];
        setCategories(categoriesData);
        setFilteredCategories(categoriesData);
      } else {
        setError(response.error);
      }
    } catch (err) {
      setError('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await getCategories();
    setRefreshing(false);
  };

  const handleCategoryPress = (category) => {
    setSelectedCategory(category.id);

    // Press animation
    Animated.sequence([
      Animated.timing(pressAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(pressAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // Navigate after animation
    setTimeout(() => {
      navigator.push('business-list', { category: category?.name });
      setSelectedCategory(null);
    }, 200);
  };

  const toggleLayoutMode = () => {
    setLayoutMode(prev => prev === 'grid' ? 'list' : 'grid');
  };

  const renderGridItem = ({ item, index }) => {
    const isSelected = selectedCategory === item.id;

    return (
      <Animated.View
        style={[
          styles.gridCategoryWrapper,
          {
            opacity: fadeAnims[index] || 1,
            transform: [
              { scale: scaleAnims[index] || 1 },
              { scale: isSelected ? pressAnim : 1 }
            ]
          }
        ]}
      >
        <TouchableOpacity
          style={[
            styles.gridCategoryContainer,
            isSelected && styles.selectedCategory
          ]}
          onPress={() => handleCategoryPress(item)}
          activeOpacity={0.7}
        >
          <Animated.View style={[
            styles.gridIconContainer,
            isSelected && styles.selectedIconContainer
          ]}>
            <Image
              source={item?.icon?.url}
              style={styles.gridCategoryIcon}
              placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
              contentFit="contain"
              transition={200}
            />
          </Animated.View>
          <Text style={[
            styles.gridCategoryName,
            isSelected && styles.selectedCategoryName
          ]} numberOfLines={2}>
            {item?.name}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderListItem = ({ item, index }) => {
    const isSelected = selectedCategory === item.id;

    return (
      <Animated.View
        style={[
          styles.listCategoryWrapper,
          {
            opacity: fadeAnims[index] || 1,
            transform: [
              { scale: scaleAnims[index] || 1 },
              { scale: isSelected ? pressAnim : 1 }
            ]
          }
        ]}
      >
        <TouchableOpacity
          style={[
            styles.listCategoryContainer,
            isSelected && styles.selectedListCategory
          ]}
          onPress={() => handleCategoryPress(item)}
          activeOpacity={0.7}
        >
          <View style={[
            styles.listIconContainer,
            isSelected && styles.selectedListIcon
          ]}>
            <Image
              source={item?.icon?.url}
              style={styles.listCategoryIcon}
              placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
              contentFit="contain"
              transition={200}
            />
          </View>
          <View style={styles.listCategoryContent}>
            <Text style={[
              styles.listCategoryName,
              isSelected && styles.selectedListName
            ]}>
              {item?.name}
            </Text>
            <Text style={styles.listCategoryDescription}>
              Explore {item?.name.toLowerCase()} services
            </Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={20}
            color={isSelected ? Colors.PRIMARY : Colors.GRAY}
          />
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderHeader = () => (
    <Animated.View style={[styles.header, { opacity: headerAnim }]}>
      <View style={styles.headerTop}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigator.goBack()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={Colors.BLACK} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Categories</Text>
        <TouchableOpacity
          style={styles.layoutToggleBtn}
          onPress={toggleLayoutMode}
          activeOpacity={0.7}
        >
          <Ionicons
            name={layoutMode === 'grid' ? 'list' : 'grid'}
            size={22}
            color={Colors.PRIMARY}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={Colors.GRAY} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search categories..."
          placeholderTextColor={Colors.GRAY}
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchText('')}
            style={styles.clearButton}
          >
            <Ionicons name="close-circle" size={20} color={Colors.GRAY} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          {filteredCategories.length} {filteredCategories.length === 1 ? 'category' : 'categories'}
          {searchText.length > 0 && (
            <Text style={styles.searchResults}> found for "{searchText}"</Text>
          )}
        </Text>
      </View>
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.WHITE} />
      
      {renderHeader()}

      {loading && !refreshing ? (
        <View style={layoutMode === 'grid' ? styles.skeletonGrid : styles.skeletonList}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((_, index) => (
            <CategorySkeleton key={`skeleton-${index}`} />
          ))}
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="warning-outline" size={50} color={Colors.GRAY} />
          <Text style={styles.errorText}>Failed to load categories</Text>
          <Text style={styles.errorSubText}>Please check your connection and try again</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={getCategories}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredCategories}
          numColumns={layoutMode === 'grid' ? 3 : 1}
          key={`categories-${layoutMode}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            layoutMode === 'grid' ? styles.gridContainer : styles.listContainer,
            { paddingBottom: 100 }
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.PRIMARY]}
              tintColor={Colors.PRIMARY}
            />
          }
          renderItem={layoutMode === 'grid' ? renderGridItem : renderListItem}
          keyExtractor={(item, index) => `category-${item?.id || index}`}
          ItemSeparatorComponent={() => 
            layoutMode === 'list' ? <View style={styles.listSeparator} /> : null
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={60} color={Colors.GRAY} />
              <Text style={styles.emptyTitle}>No categories found</Text>
              <Text style={styles.emptySubtitle}>
                {searchText.length > 0 
                  ? `No categories match "${searchText}"`
                  : "Categories will appear here when available"
                }
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
  },
  header: {
    backgroundColor: Colors.WHITE,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: Colors.LIGHT_GRAY,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.LIGHT_GRAY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: "outfit-bold",
    color: Colors.BLACK,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 20,
  },
  layoutToggleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.PRIMARY_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.LIGHT_GRAY,
    borderRadius: 25,
    paddingHorizontal: 15,
    marginBottom: 15,
    height: 50,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: "outfit",
    color: Colors.BLACK,
  },
  clearButton: {
    padding: 5,
  },
  statsContainer: {
    alignItems: 'center',
  },
  statsText: {
    fontSize: 14,
    fontFamily: "outfit-medium",
    color: Colors.GRAY,
  },
  searchResults: {
    color: Colors.PRIMARY,
  },
  // Grid Layout Styles
  gridContainer: {
    paddingHorizontal: 15,
    paddingTop: 20,
  },
  gridCategoryWrapper: {
    width: ITEM_WIDTH,
    marginHorizontal: 5,
    marginBottom: 20,
  },
  gridCategoryContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 20,
    backgroundColor: Colors.WHITE,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  selectedCategory: {
    backgroundColor: Colors.PRIMARY_LIGHT,
    shadowOpacity: 0.2,
    elevation: 6,
  },
  gridIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.PRIMARY_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  selectedIconContainer: {
    backgroundColor: Colors.PRIMARY,
    transform: [{ scale: 1.1 }],
  },
  gridCategoryIcon: {
    width: 40,
    height: 40,
  },
  gridCategoryName: {
    fontSize: 13,
    fontFamily: "outfit-medium",
    textAlign: "center",
    color: Colors.BLACK,
    lineHeight: 18,
  },
  selectedCategoryName: {
    color: Colors.PRIMARY,
    fontFamily: "outfit-bold",
  },
  // List Layout Styles
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  listCategoryWrapper: {
    marginBottom: 2,
  },
  listCategoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 15,
    backgroundColor: Colors.WHITE,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  selectedListCategory: {
    backgroundColor: Colors.PRIMARY_LIGHT,
    shadowOpacity: 0.2,
    elevation: 4,
  },
  listIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.PRIMARY_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  selectedListIcon: {
    backgroundColor: Colors.PRIMARY,
  },
  listCategoryIcon: {
    width: 32,
    height: 32,
  },
  listCategoryContent: {
    flex: 1,
  },
  listCategoryName: {
    fontSize: 16,
    fontFamily: "outfit-medium",
    color: Colors.BLACK,
    marginBottom: 4,
  },
  selectedListName: {
    color: Colors.PRIMARY,
    fontFamily: "outfit-bold",
  },
  listCategoryDescription: {
    fontSize: 14,
    fontFamily: "outfit",
    color: Colors.GRAY,
  },
  listSeparator: {
    height: 12,
  },
  // Skeleton Styles
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
    paddingTop: 20,
    gap: 10,
  },
  skeletonList: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 15,
  },
  // Error & Empty States
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  errorText: {
    fontSize: 18,
    fontFamily: "outfit-medium",
    color: Colors.BLACK,
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  errorSubText: {
    fontSize: 14,
    fontFamily: "outfit",
    color: Colors.GRAY,
    textAlign: 'center',
    marginBottom: 30,
  },
  retryBtn: {
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  retryText: {
    color: Colors.WHITE,
    fontFamily: "outfit-medium",
    fontSize: 16,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 100,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "outfit-medium",
    color: Colors.BLACK,
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "outfit",
    color: Colors.GRAY,
    textAlign: 'center',
    lineHeight: 20,
  },
});
