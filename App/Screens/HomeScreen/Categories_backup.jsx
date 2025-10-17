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
  const [showAll, setShowAll] = useState(false);
  const [layoutMode, setLayoutMode] = useState('grid'); // 'grid' or 'horizontal'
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

  const toggleLayoutMode = () => {
    setLayoutMode(prev => prev === 'grid' ? 'horizontal' : 'grid');
  };

  const handleViewAllCategories = () => {
    if (layoutMode === 'grid') {
      setShowAll(!showAll);
    } else {
      setLayoutMode('grid');
      setShowAll(true);
    }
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
      navigator.push('business-list', {category: category?.name});
      setSelectedCategory(null);
    }, 200);
  };

  const displayedCategories = layoutMode === 'horizontal' ? categories : (showAll ? categories : categories.slice(0, 8));

  const renderHorizontalCategories = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.horizontalContainer}
      decelerationRate="fast"
    >
      {categories.map((category, index) => {
        const isSelected = selectedCategory === category.id;
        
        return (
          <Animated.View
            key={category.id}
            style={[
              styles.horizontalCategoryItem,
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
                styles.horizontalCategoryButton,
                isSelected && styles.selectedHorizontalCategory,
              ]}
              onPress={() => handleCategoryPress(category)}
              activeOpacity={0.7}
            >
              <View style={[
                styles.horizontalIconContainer,
                isSelected && styles.selectedHorizontalIcon,
              ]}>
                <Image
                  source={category?.icon?.url}
                  style={styles.horizontalCategoryIcon}
                  placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
                  contentFit="contain"
                  transition={200}
                />
              </View>
              <Text
                style={[
                  styles.horizontalCategoryName,
                  isSelected && styles.selectedHorizontalName,
                ]}
                numberOfLines={2}
              >
                {category?.name}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        );
      })}
    </ScrollView>
  );

  const renderCategoryItem = ({ item, index }) => {
    const isSelected = selectedCategory === item.id;
    const actualIndex = showAll ? index : Math.min(index, 7);
    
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
          isViewAll={true} 
          onPress={handleViewAllCategories}
          viewAllText={layoutMode === 'horizontal' ? "Grid View" : (showAll ? "Show Less" : "View All")}
        />
        <TouchableOpacity
          style={styles.layoutToggle}
          onPress={toggleLayoutMode}
          activeOpacity={0.7}
        >
          <Ionicons 
            name={layoutMode === 'grid' ? 'list' : 'grid'} 
            size={20} 
            color={Colors.PRIMARY} 
          />
        </TouchableOpacity>
      </View>
      
      {loading && !refreshing ? (
        <View style={layoutMode === 'horizontal' ? styles.horizontalSkeletonContainer : styles.skeletonGrid}>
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
          {layoutMode === 'horizontal' ? (
            renderHorizontalCategories()
          ) : (
            <>
              {/* Dynamic Grid Layout */}
              <FlatList
                data={displayedCategories}
                numColumns={4}
                key={`categories-${showAll ? 'all' : 'limited'}`}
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
              
              {/* Show More/Less Button */}
              {categories.length > 8 && (
                <Animated.View style={[styles.showMoreContainer, { opacity: fadeAnims[0] || 1 }]}>
                  <TouchableOpacity
                    style={styles.showMoreBtn}
                    onPress={handleViewAllCategories}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.showMoreText}>
                      {showAll ? 'Show Less' : `View All (${categories.length})`}
                    </Text>
                    <Ionicons 
                      name={showAll ? 'chevron-up' : 'chevron-down'} 
                      size={16} 
                      color={Colors.PRIMARY} 
                    />
                  </TouchableOpacity>
                </Animated.View>
              )}
            </>
          )}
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
  layoutToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.PRIMARY_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  gridContainer: {
    paddingHorizontal: 15,
    paddingTop: 10,
  },
  categoryWrapper: {
    width: (width - 60) / 4,
    marginHorizontal: 5,
    marginBottom: 15,
  },
  categoryContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 15,
    backgroundColor: 'transparent',
  },
  selectedCategory: {
    backgroundColor: Colors.PRIMARY_LIGHT,
  },
  iconContainer: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: Colors.PRIMARY_LIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: Colors.PRIMARY,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  selectedIconContainer: {
    backgroundColor: Colors.PRIMARY,
    shadowOpacity: 0.4,
    elevation: 8,
    transform: [{ scale: 1.1 }],
  },
  categoryIcon: {
    width: 36,
    height: 36,
  },
  categoryName: {
    fontSize: 12,
    fontFamily: "outfit-medium",
    textAlign: "center",
    color: Colors.BLACK,
    lineHeight: 16,
    marginTop: 4,
  },
  selectedCategoryName: {
    color: Colors.PRIMARY,
    fontFamily: "outfit-bold",
  },
  itemSeparator: {
    height: 5,
  },
  showMoreContainer: {
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 10,
  },
  showMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.WHITE,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    gap: 8,
  },
  showMoreText: {
    fontSize: 14,
    fontFamily: "outfit-medium",
    color: Colors.PRIMARY,
  },
  // Horizontal layout styles
  horizontalContainer: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    gap: 15,
  },
  horizontalCategoryItem: {
    alignItems: 'center',
    width: 85,
  },
  horizontalCategoryButton: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 15,
    backgroundColor: 'transparent',
  },
  selectedHorizontalCategory: {
    backgroundColor: Colors.PRIMARY_LIGHT,
  },
  horizontalIconContainer: {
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
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  selectedHorizontalIcon: {
    backgroundColor: Colors.PRIMARY,
    shadowOpacity: 0.4,
    elevation: 6,
    transform: [{ scale: 1.1 }],
  },
  horizontalCategoryIcon: {
    width: 32,
    height: 32,
  },
  horizontalCategoryName: {
    fontSize: 12,
    fontFamily: "outfit-medium",
    textAlign: "center",
    color: Colors.BLACK,
    lineHeight: 16,
  },
  selectedHorizontalName: {
    color: Colors.PRIMARY,
    fontFamily: "outfit-bold",
  },
  // Skeleton styles
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
    paddingTop: 10,
    gap: 10,
  },
  horizontalSkeletonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingTop: 10,
    gap: 15,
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
