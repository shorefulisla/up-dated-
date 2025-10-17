import React from 'react';
import { Share, Alert, Platform } from 'react-native';

export const shareBusiness = async (business) => {
  try {
    const message = `Check out ${business?.name || 'this amazing business'}!
    
📍 Service: ${business?.category?.name || 'Professional Service'}
👤 Contact: ${business?.contactPerson || 'Available'}
⭐ Rating: ${business?.rating ? business.rating.toFixed(1) : '4.5'} stars
📧 ${business?.email || ''}
📞 ${business?.contactPerson || ''}

${business?.about ? `\n${business.about.substring(0, 100)}...` : ''}

Download HomeService Pro to find more amazing local services!`;

    const result = await Share.share({
      message: message,
      url: Platform.OS === 'ios' ? business?.website : undefined,
      title: `${business?.name} - HomeService Pro`,
    }, {
      dialogTitle: `Share ${business?.name}`,
      excludedActivityTypes: Platform.OS === 'ios' ? [
        'com.apple.UIKit.activity.PostToWeibo',
        'com.apple.UIKit.activity.Print',
        'com.apple.UIKit.activity.AssignToContact',
        'com.apple.UIKit.activity.SaveToCameraRoll',
      ] : undefined,
    });

    if (result.action === Share.sharedAction) {
      if (result.activityType) {
        // Shared via activity type
        console.log('Shared via:', result.activityType);
      } else {
        // Shared
        console.log('Content shared successfully');
      }
    } else if (result.action === Share.dismissedAction) {
      // Dismissed
      console.log('Share dismissed');
    }
  } catch (error) {
    console.error('Error sharing:', error);
    Alert.alert('Error', 'Unable to share. Please try again.');
  }
};

export const shareApp = async () => {
  try {
    const message = `🏠 HomeService Pro - Find the best local services!

🔧 Home repairs, cleaning, gardening, and more
⭐ Verified professionals with real reviews  
📅 Easy booking and scheduling
💯 Trusted by thousands of customers

Download now and get your first service booked!`;

    await Share.share({
      message: message,
      title: 'HomeService Pro - Local Services App',
    });
  } catch (error) {
    console.error('Error sharing app:', error);
    Alert.alert('Error', 'Unable to share app. Please try again.');
  }
};
