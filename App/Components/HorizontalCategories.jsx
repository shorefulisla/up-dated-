import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../../Utils/Colors";

const { width } = Dimensions.get('window');

export default function HorizontalCategories({ categories, onCategoryPress, loading = false }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const fadeAnims = useRef([]).current;
  const scrollViewRef = useRef(null);

  useEffect(() => {
    if (categories.length > 0) {
      // Initialize animations
      categories.forEach((_, index) => {
        if (!fadeAnims[index]) {
          fadeAnims[index] = new Animated.Value(0);
        }
      });

      // Stagger entrance animations
      const animations = categories.map((_, index) =>
        Animated.timing(fadeAnims[index], {
          toValue: 1,
          duration: 500,
          delay: index * 100,
          useNativeDriver: true,
        })
      );

      Animated.stagger(50, animations).start();
    }
  }, [categories]);

  const handleCategoryPress = (category, index) => {
    setSelectedCategory(category.id);
    onCategoryPress?.(category);
    
    // Auto-scroll to center the selected item
    const itemWidth = 100;
    const scrollToX = Math.max(0, index * itemWidth - width / 2 + itemWidth / 2);
    scrollViewRef.current?.scrollTo({ x: scrollToX, animated: true });
    
    setTimeout(() => setSelectedCategory(null), 200);
  };

  if (loading) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {[1, 2, 3, 4, 5, 6, 7, 8].map((_, index) => (
          <View key={index} style={styles.skeletonItem}>
            <View style={styles.skeletonIcon} />
            <View style={styles.skeletonText} />
          </View>
        ))}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      ref={scrollViewRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContainer}
      decelerationRate="fast"
      snapToInterval={100}
      snapToAlignment="start"
    >
      {categories.map((category, index) => {
        const isSelected = selectedCategory === category.id;
        
        return (
          <Animated.View
            key={category.id}
            style={[
              styles.categoryItem,
              {
                opacity: fadeAnims[index] || 1,
                transform: [
                  {
                    scale: fadeAnims[index]?.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.8, 1],
                    }) || 1,
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.categoryButton,
                isSelected && styles.selectedButton,
              ]}
              onPress={() => handleCategoryPress(category, index)}
              activeOpacity={0.8}
            >
              <View style={[
                styles.iconWrapper,
                isSelected && styles.selectedIconWrapper,
              ]}>
                <Image
                  source={category?.icon?.url}
                  style={styles.categoryIcon}
                  placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
                  contentFit="contain"
                  transition={200}
                />
              </View>
              <Text
                style={[
                  styles.categoryLabel,
                  isSelected && styles.selectedLabel,
                ]}
                numberOfLines={2}
              >
                {category?.name}
              </Text>
              {isSelected && (
                <View style={styles.selectionIndicator} />
              )}
            </TouchableOpacity>
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    gap: 15,
  },
  categoryItem: {
    alignItems: 'center',
    width: 85,
  },
  categoryButton: {
    alignItems: 'center',
    padding: 8,
    borderRadius: 15,
    backgroundColor: 'transparent',
    position: 'relative',
  },
  selectedButton: {
    backgroundColor: Colors.PRIMARY_LIGHT,
  },
  iconWrapper: {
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
  selectedIconWrapper: {
    backgroundColor: Colors.PRIMARY,
    shadowOpacity: 0.4,
    elevation: 6,
    transform: [{ scale: 1.1 }],
  },
  categoryIcon: {
    width: 32,
    height: 32,
  },
  categoryLabel: {
    fontSize: 12,
    fontFamily: "outfit-medium",
    textAlign: "center",
    color: Colors.BLACK,
    lineHeight: 16,
  },
  selectedLabel: {
    color: Colors.PRIMARY,
    fontFamily: "outfit-bold",
  },
  selectionIndicator: {
    position: 'absolute',
    bottom: -5,
    width: 20,
    height: 3,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 2,
  },
  // Skeleton styles
  skeletonItem: {
    alignItems: 'center',
    width: 85,
  },
  skeletonIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.LIGHT_GRAY,
    marginBottom: 8,
  },
  skeletonText: {
    width: 50,
    height: 12,
    backgroundColor: Colors.LIGHT_GRAY,
    borderRadius: 6,
  },
});
