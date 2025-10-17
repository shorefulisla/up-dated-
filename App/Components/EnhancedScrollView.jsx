import React, { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import Colors from '../Utils/Colors';

export default function EnhancedScrollView({ 
  children, 
  onRefresh, 
  refreshing = false,
  showsVerticalScrollIndicator = false,
  contentContainerStyle,
  ...props 
}) {
  const [isRefreshing, setIsRefreshing] = useState(refreshing);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      }
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <ScrollView
      {...props}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      contentContainerStyle={contentContainerStyle}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          colors={[Colors.PRIMARY]}
          tintColor={Colors.PRIMARY}
          title="Pull to refresh..."
          titleColor={Colors.GRAY}
          progressBackgroundColor={Colors.WHITE}
        />
      }
    >
      {children}
    </ScrollView>
  );
}
