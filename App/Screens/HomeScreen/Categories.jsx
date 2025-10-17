import { 
  View, 
  Text, 
  FlatList, 
  StyleSheet, 
  TouchableOpacity, 
  RefreshControl,
  Animated,
  Dimensions,
  ScrollView
} from "react-native";
import React, { useEffect, useState, useRef } from "react";
import { Image } from "expo-image";
import GlobalApi from "../../Utils/GlobalApi";
import Heading from "../../Components/Heading";
import Colors from "../../Utils/Colors";
import { useNavigation } from "@react-navigation/native";
import { CategorySkeleton } from "../../Components/LoadingSkeleton";
import { Ionicons } from "@expo/vector-icons";

const { width } = Dimensions.get('window');

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const navigator = useNavigation();
  
  // Animation refs
  const fadeAnims = useRef([]).current;
  const scaleAnims = useRef([]).current;
  const pressAnim = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    getCategories();
  }, []);

  useEffect(() => {
    // Initialize animations for categories
    if (categories.length > 0) {
      categories.forEach((_, index) => {
        if (!fadeAnims[index]) {
          fadeAnims[index] = new Animated.Value(0);
          scaleAnims[index] = new Animated.Value(0.8);
        }
      });
      
      // Stagger animations with more dynamic timing
      const animations = categories.map((_, index) => 
        Animated.parallel([
          Animated.timing(fadeAnims[index], {
            toValue: 1,
            duration: 600,
            delay: index * 80,
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnims[index], {
            toValue: 1,
            tension: 50,
            friction: 8,
            delay: index * 80,
            useNativeDriver: true,
          }),
        ])
      );
      
      Animated.stagger(40, animations).start();
    }
  }, [categories]);

  const getCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await GlobalApi.getCategory();
      if (response.success) {
        setCategories(response.data?.categories || []);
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

  const handleViewAllCategories = () => {
    // Navigate to AllCategoriesScreen instead of showing all categories inline
    navigator.push('AllCategories');
  };

  const handleCategoryPress = (category) => {
    setSelectedCategory(category.id);
    
    // Enhanced press animation with bounce
    Animated.sequence([
      Animated.timing(pressAnim, {
        toValue: 0.92,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(pressAnim, {
        toValue: 1,
        tension: 300,
        friction: 10,
        useNativeDriver: true,
      }),
    ]).start();
    
    // Navigate after animation
    setTimeout(() => {
      navigator.push('business-list', {category: category?.name});
      setSelectedCategory(null);
    }, 250);
  };

  const displayedCategories = categories.slice(0, 8);

  const renderCategoryItem = ({ item, index }) => {
    const isSelected = selectedCategory === item.id;
    const actualIndex = Math.min(index, 7); // Always use index for animations
    
    return (
      <Animated.View 
        style={[
          styles.categoryWrapper,
          {
            opacity: fadeAnims[actualIndex] || 1,
            transform: [
              { scale: scaleAnims[actualIndex] || 1 },
              { scale: isSelected ? pressAnim : 1 }
            ]
          }
        ]}
      >
        <TouchableOpacity 
          style={[
            styles.categoryContainer,
            isSelected && styles.selectedCategory
          ]}
          onPress={() => handleCategoryPress(item)}
          activeOpacity={0.7}
        >
          <Animated.View style={[
            styles.iconContainer,
            isSelected && styles.selectedIconContainer
          ]}>
            <Image
              source={item?.icon?.url}
              style={styles.categoryIcon}
              placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
              contentFit="contain"
              transition={200}
            />
          </Animated.View>
          <Text style={[
            styles.categoryName,
            isSelected && styles.selectedCategoryName
          ]} numberOfLines={2}>
            {item?.name}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.categoriesSection}>
      <View style={styles.headerContainer}>
        <Heading 
          text={"Categories"} 
          isViewAll={false}
        />
        <TouchableOpacity
          style={styles.headerViewAllButton}
          onPress={handleViewAllCategories}
          activeOpacity={0.8}
        >
          <Text style={styles.headerViewAllText}>View All</Text>
          <Ionicons 
            name="arrow-forward" 
            size={16} 
            color={Colors.PRIMARY} 
          />
        </TouchableOpacity>
      </View>
      
      {loading && !refreshing ? (
        <View style={styles.skeletonGrid}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((item, index) => (
            <CategorySkeleton key={`category-skeleton-${index}`} />
          ))}
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Ionicons name="warning-outline" size={40} color={Colors.GRAY} />
          <Text style={styles.errorText}>Failed to load categories</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={getCategories}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Grid Layout */}
          <FlatList
            data={displayedCategories}
            numColumns={4}
            key={`categories-limited`}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
            contentContainerStyle={styles.gridContainer}
            refreshControl={
              <RefreshControl 
                refreshing={refreshing} 
                onRefresh={onRefresh}
                colors={[Colors.PRIMARY]}
                tintColor={Colors.PRIMARY}
              />
            }
            renderItem={renderCategoryItem}
            keyExtractor={(item, index) => `category-${item?.id || index}`}
            ItemSeparatorComponent={() => <View style={styles.itemSeparator} />}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  categoriesSection: {
    marginTop: 10,
    marginBottom: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerViewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.PRIMARY_LIGHT,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  headerViewAllText: {
    fontSize: 14,
    fontFamily: "outfit-medium",
    color: Colors.PRIMARY,
  },
  gridContainer: {
    paddingHorizontal: 10,
    paddingTop: 10,
    justifyContent: 'space-between',
  },
  categoryWrapper: {
    flex: 1,
    maxWidth: (width - 40) / 4,
    marginHorizontal: 2,
    marginBottom: 15,
    minWidth: 80,
  },
  categoryContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    borderRadius: 15,
    backgroundColor: Colors.WHITE,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    marginHorizontal: 2,
  },
  selectedCategory: {
    backgroundColor: Colors.PRIMARY_LIGHT,
    shadowOpacity: 0.2,
    elevation: 6,
    transform: [{ scale: 1.02 }],
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.PRIMARY_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: Colors.PRIMARY,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 4,
  },
  selectedIconContainer: {
    backgroundColor: Colors.PRIMARY,
    shadowOpacity: 0.3,
    elevation: 6,
    transform: [{ scale: 1.05 }],
  },
  categoryIcon: {
    width: 32,
    height: 32,
  },
  categoryName: {
    fontSize: 11,
    fontFamily: "outfit-medium",
    textAlign: "center",
    color: Colors.BLACK,
    lineHeight: 14,
    marginTop: 6,
    paddingHorizontal: 2,
  },
  selectedCategoryName: {
    color: Colors.PRIMARY,
    fontFamily: "outfit-bold",
    fontSize: 12,
  },
  itemSeparator: {
    height: 5,
  },
  // Skeleton styles
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
    paddingTop: 10,
    gap: 10,
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    backgroundColor: Colors.LIGHT_GRAY,
    marginHorizontal: 20,
    borderRadius: 15,
    marginTop: 10,
  },
  errorText: {
    fontSize: 16,
    fontFamily: "outfit",
    color: Colors.GRAY,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  retryBtn: {
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: {
    color: Colors.WHITE,
    fontFamily: "outfit-medium",
    fontSize: 14,
  },
});
