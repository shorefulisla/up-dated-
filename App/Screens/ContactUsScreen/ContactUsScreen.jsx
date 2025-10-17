import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Linking, 
  Alert,
  TextInput,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Colors from '../../Utils/Colors';
import PageHeading from '../../Components/PageHeading';

export default function ContactUsScreen() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const contactOptions = [
    {
      id: 1,
      title: 'Call Us',
      description: '+1 (555) 123-4567',
      icon: 'call',
      color: '#4CAF50',
      action: () => Linking.openURL('tel:+15551234567'),
    },
    {
      id: 2,
      title: 'Email Us',
      description: 'support@homeserviceapp.com',
      icon: 'mail',
      color: '#2196F3',
      action: () => Linking.openURL('mailto:support@homeserviceapp.com'),
    },
    {
      id: 3,
      title: 'Visit Website',
      description: 'www.homeserviceapp.com',
      icon: 'globe',
      color: '#FF9800',
      action: () => Linking.openURL('https://www.homeserviceapp.com'),
    },
    {
      id: 4,
      title: 'Live Chat',
      description: 'Chat with our support team',
      icon: 'chatbubbles',
      color: '#9C27B0',
      action: () => Alert.alert('Coming Soon', 'Live chat feature will be available soon!'),
    },
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.email || !formData.message) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      Alert.alert(
        'Success', 
        'Your message has been sent successfully! We\'ll get back to you soon.',
        [
          {
            text: 'OK',
            onPress: () => {
              setFormData({
                name: '',
                email: '',
                subject: '',
                message: ''
              });
            }
          }
        ]
      );
    }, 2000);
  };

  const handleContactPress = (action) => {
    action();
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.WHITE} />
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <PageHeading title="Contact Us" />
        
        <ScrollView 
          style={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View 
            style={[
              styles.headerSection,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }]
              }
            ]}
          >
            <Text style={styles.headerTitle}>Get in Touch</Text>
            <Text style={styles.headerSubtitle}>
              We're here to help! Reach out to us through any of the following methods or fill out the contact form below.
            </Text>
          </Animated.View>

          {/* Contact Options */}
          <Animated.View 
            style={[
              styles.contactOptionsContainer,
              { opacity: fadeAnim }
            ]}
          >
            {contactOptions.map((option, index) => (
              <Animated.View
                key={option.id}
                style={{
                  opacity: fadeAnim,
                  transform: [{
                    translateY: slideAnim.interpolate({
                      inputRange: [0, 50],
                      outputRange: [0, 50 + (index * 20)],
                    })
                  }]
                }}
              >
                <TouchableOpacity
                  style={styles.contactOption}
                  onPress={() => handleContactPress(option.action)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.iconContainer, { backgroundColor: option.color + '15' }]}>
                    <Ionicons name={option.icon} size={24} color={option.color} />
                  </View>
                  <View style={styles.contactInfo}>
                    <Text style={styles.contactTitle}>{option.title}</Text>
                    <Text style={styles.contactDescription}>{option.description}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={Colors.GRAY} />
                </TouchableOpacity>
              </Animated.View>
            ))}
          </Animated.View>

          {/* Contact Form */}
          <Animated.View 
            style={[
              styles.formContainer,
              { opacity: fadeAnim }
            ]}
          >
            <Text style={styles.formTitle}>Send us a Message</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name *</Text>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(value) => handleInputChange('name', value)}
                placeholder="Enter your full name"
                placeholderTextColor={Colors.GRAY}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email Address *</Text>
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                placeholder="Enter your email address"
                placeholderTextColor={Colors.GRAY}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Subject</Text>
              <TextInput
                style={styles.input}
                value={formData.subject}
                onChangeText={(value) => handleInputChange('subject', value)}
                placeholder="What is this regarding?"
                placeholderTextColor={Colors.GRAY}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Message *</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.message}
                onChangeText={(value) => handleInputChange('message', value)}
                placeholder="Tell us how we can help you..."
                placeholderTextColor={Colors.GRAY}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              {isSubmitting ? (
                <Text style={styles.submitBtnText}>Sending...</Text>
              ) : (
                <>
                  <Ionicons name="send" size={18} color={Colors.WHITE} />
                  <Text style={styles.submitBtnText}>Send Message</Text>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* Business Info */}
          <Animated.View 
            style={[
              styles.businessInfo,
              { opacity: fadeAnim }
            ]}
          >
            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Business Hours</Text>
              <View style={styles.hoursContainer}>
                <View style={styles.hourRow}>
                  <Text style={styles.dayText}>Monday - Friday</Text>
                  <Text style={styles.timeText}>9:00 AM - 6:00 PM</Text>
                </View>
                <View style={styles.hourRow}>
                  <Text style={styles.dayText}>Saturday</Text>
                  <Text style={styles.timeText}>10:00 AM - 4:00 PM</Text>
                </View>
                <View style={styles.hourRow}>
                  <Text style={styles.dayText}>Sunday</Text>
                  <Text style={styles.timeText}>Closed</Text>
                </View>
              </View>
            </View>

            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Office Address</Text>
              <TouchableOpacity
                style={styles.addressContainer}
                onPress={() => Linking.openURL('https://maps.google.com/?q=123+Service+Street')}
              >
                <Ionicons name="location" size={20} color={Colors.PRIMARY} />
                <Text style={styles.addressText}>
                  123 Service Street{'\n'}
                  Business District{'\n'}
                  Your City, State 12345
                </Text>
                <Ionicons name="external-link" size={16} color={Colors.GRAY} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  headerSection: {
    marginVertical: 25,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: 'outfit-bold',
    color: Colors.PRIMARY,
    marginBottom: 12,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 16,
    fontFamily: 'outfit',
    color: Colors.GRAY,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 10,
  },
  contactOptionsContainer: {
    marginBottom: 30,
  },
  contactOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.WHITE,
    padding: 20,
    marginBottom: 15,
    borderRadius: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  iconContainer: {
    width: 55,
    height: 55,
    borderRadius: 27.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    fontSize: 18,
    fontFamily: 'outfit-bold',
    color: Colors.BLACK,
    marginBottom: 4,
  },
  contactDescription: {
    fontSize: 14,
    fontFamily: 'outfit',
    color: Colors.GRAY,
  },
  formContainer: {
    backgroundColor: Colors.WHITE,
    borderRadius: 20,
    padding: 25,
    marginBottom: 25,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  formTitle: {
    fontSize: 24,
    fontFamily: 'outfit-bold',
    color: Colors.PRIMARY,
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontFamily: 'outfit-medium',
    color: Colors.BLACK,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.LIGHT_GRAY,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'outfit',
    backgroundColor: Colors.WHITE,
    color: Colors.BLACK,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  submitBtn: {
    backgroundColor: Colors.PRIMARY,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 10,
    ...Platform.select({
      ios: {
        shadowColor: Colors.PRIMARY,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  submitBtnDisabled: {
    backgroundColor: Colors.GRAY,
    opacity: 0.7,
  },
  submitBtnText: {
    color: Colors.WHITE,
    fontSize: 18,
    fontFamily: 'outfit-bold',
  },
  businessInfo: {
    marginBottom: 30,
  },
  infoCard: {
    backgroundColor: Colors.WHITE,
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  infoTitle: {
    fontSize: 20,
    fontFamily: 'outfit-bold',
    color: Colors.PRIMARY,
    marginBottom: 15,
    textAlign: 'center',
  },
  hoursContainer: {
    gap: 8,
  },
  hourRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  dayText: {
    fontSize: 16,
    fontFamily: 'outfit',
    color: Colors.BLACK,
  },
  timeText: {
    fontSize: 16,
    fontFamily: 'outfit-medium',
    color: Colors.PRIMARY,
  },
  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  addressText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'outfit',
    color: Colors.BLACK,
    lineHeight: 22,
  },
});
