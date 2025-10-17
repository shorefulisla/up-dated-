import { Linking, Alert, Platform } from 'react-native';

export const makePhoneCall = (phoneNumber) => {
  if (!phoneNumber) {
    Alert.alert('Error', 'Phone number not available');
    return;
  }

  const url = `tel:${phoneNumber}`;
  
  Linking.canOpenURL(url)
    .then((supported) => {
      if (supported) {
        return Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Phone calls are not supported on this device');
      }
    })
    .catch((err) => {
      console.error('Error making phone call:', err);
      Alert.alert('Error', 'Unable to make phone call');
    });
};

export const sendEmail = (email, subject = '', body = '') => {
  if (!email) {
    Alert.alert('Error', 'Email address not available');
    return;
  }

  const url = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  
  Linking.canOpenURL(url)
    .then((supported) => {
      if (supported) {
        return Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Email is not supported on this device');
      }
    })
    .catch((err) => {
      console.error('Error sending email:', err);
      Alert.alert('Error', 'Unable to send email');
    });
};

export const sendWhatsApp = (phoneNumber, message = '') => {
  if (!phoneNumber) {
    Alert.alert('Error', 'WhatsApp number not available');
    return;
  }

  // Remove any non-digit characters from phone number
  const cleanNumber = phoneNumber.replace(/[^\d]/g, '');
  const url = `whatsapp://send?phone=${cleanNumber}&text=${encodeURIComponent(message)}`;
  
  Linking.canOpenURL(url)
    .then((supported) => {
      if (supported) {
        return Linking.openURL(url);
      } else {
        Alert.alert(
          'WhatsApp Not Available', 
          'WhatsApp is not installed on this device. Would you like to call instead?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Call', onPress: () => makePhoneCall(phoneNumber) }
          ]
        );
      }
    })
    .catch((err) => {
      console.error('Error opening WhatsApp:', err);
      Alert.alert('Error', 'Unable to open WhatsApp');
    });
};

export const openMaps = (address) => {
  if (!address) {
    Alert.alert('Error', 'Address not available');
    return;
  }

  const encodedAddress = encodeURIComponent(address);
  
  const url = Platform.select({
    ios: `maps://app?q=${encodedAddress}`,
    android: `geo:0,0?q=${encodedAddress}`,
  });

  const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

  Linking.canOpenURL(url)
    .then((supported) => {
      if (supported) {
        return Linking.openURL(url);
      } else {
        return Linking.openURL(fallbackUrl);
      }
    })
    .catch((err) => {
      console.error('Error opening maps:', err);
      Linking.openURL(fallbackUrl);
    });
};
