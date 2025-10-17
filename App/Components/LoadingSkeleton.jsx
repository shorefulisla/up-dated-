import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import Colors from '../Utils/Colors';

const { width } = Dimensions.get('window');

export default function LoadingSkeleton({ height = 100, width: customWidth = width - 40, borderRadius = 10 }) {
  const shimmerAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnimation, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnimation, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const translateX = shimmerAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [-customWidth, customWidth],
  });

  return (
    <View style={[styles.container, { height, width: customWidth, borderRadius }]}>
      <Animated.View
        style={[
          styles.shimmer,
          {
            transform: [{ translateX }],
          },
        ]}
      />
    </View>
  );
}

// Business Card Skeleton
export function BusinessCardSkeleton() {
  return (
    <View style={styles.businessCard}>
      <LoadingSkeleton height={100} width={160} borderRadius={10} />
      <View style={styles.businessInfo}>
        <LoadingSkeleton height={20} width={140} borderRadius={4} />
        <LoadingSkeleton height={15} width={100} borderRadius={4} />
        <LoadingSkeleton height={15} width={80} borderRadius={4} />
        <LoadingSkeleton height={25} width={60} borderRadius={12} />
      </View>
    </View>
  );
}

// Category Skeleton
export function CategorySkeleton() {
  return (
    <View style={styles.categoryItem}>
      <LoadingSkeleton height={50} width={50} borderRadius={25} />
      <LoadingSkeleton height={15} width={60} borderRadius={4} />
    </View>
  );
}

// Slider Skeleton
export function SliderSkeleton() {
  return (
    <View style={styles.sliderContainer}>
      <LoadingSkeleton height={150} width={width - 40} borderRadius={15} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.LIGHT_GRAY,
    overflow: 'hidden',
    marginVertical: 4,
  },
  shimmer: {
    width: '30%',
    height: '100%',
    backgroundColor: Colors.WHITE,
    opacity: 0.7,
  },
  businessCard: {
    padding: 10,
    backgroundColor: Colors.WHITE,
    borderRadius: 10,
    marginRight: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  businessInfo: {
    padding: 7,
    gap: 6,
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: 15,
    gap: 8,
  },
  sliderContainer: {
    marginHorizontal: 20,
    marginVertical: 10,
  },
});
