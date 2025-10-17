import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  StatusBar,
  Platform,
  Share,
  Animated,
  Linking as RNLinking,
} from "react-native";
import React, { useEffect, useState, useRef } from "react";
import { Image } from "expo-image";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import Colors from "../../Utils/Colors";
import Heading from "../../Components/Heading";
import BusinessPhotoScreen from "./BusinessPhotoScreen";
import BookingModal from "./BookingModal";
import * as Linking from 'expo-linking';

export default function BusinessDetailsScreen() {
  const param = useRoute().params;
  const navigation = useNavigation();
  const [business, setBusiness] = useState();
  const [isReadMore, setIsReadMore] = useState(false);
  const [showModal, setShowModal] = useState(false);
  
  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    param && setBusiness(param?.business);
    
    // Entrance animations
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
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();
  }, [param]);

  const onMessageBtnClick = () => {
    RNLinking.openURL('mailto:'+business?.email+"?subject=I am looking your service&body=Hi there,");
  }

  const onShareBtnClick = async () => {
    try {
      await Share.share({
        message: `Check out ${business?.name} - ${business?.about}`,
        title: business?.name,
      });
    } catch (error) {
      console.log('Error sharing:', error);
    }
  };

  const onCallBtnClick = () => {
    RNLinking.openURL(`tel:${business?.contactPerson}`);
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      {business && (
        <View style={styles.container}>
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            {/* Enhanced Header with Actions */}
            <View style={styles.headerContainer}>
              <TouchableOpacity
                style={styles.backBtnContainer}
                onPress={() => navigation.goBack()}
                activeOpacity={0.8}
              >
                <Ionicons name="arrow-back-outline" size={24} color="white" />
              </TouchableOpacity>
              
              <View style={styles.headerActions}>
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={onShareBtnClick}
                  activeOpacity={0.8}
                >
                  <Ionicons name="share-outline" size={22} color="white" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Hero Image with Overlay */}
            <View style={styles.imageContainer}>
              <Image
                source={business?.images[0]?.url}
                style={styles.heroImage}
                placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
                contentFit="cover"
                transition={300}
              />
              <View style={styles.imageOverlay} />
            </View>

            {/* Business Info Card */}
            <Animated.View style={[
              styles.infoCard,
              {
                opacity: fadeAnim,
                transform: [
                  { translateY: slideAnim },
                  { scale: scaleAnim }
                ]
              }
            ]}>
              <View style={styles.businessHeader}>
                <Text style={styles.businessName}>{business?.name}</Text>
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={16} color="#FFD700" />
                  <Text style={styles.ratingText}>4.8</Text>
                </View>
              </View>

              <View style={styles.subContainer}>
                <View style={styles.contactPersonContainer}>
                  <Ionicons name="person-outline" size={16} color={Colors.PRIMARY} />
                  <Text style={styles.contactPersonText}>
                    {business?.contactPerson}
                  </Text>
                </View>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>
                    {business?.category?.name}
                  </Text>
                </View>
              </View>

              <View style={styles.locationContainer}>
                <Ionicons name="location-outline" size={18} color={Colors.GRAY} />
                <Text style={styles.locationText}>{business?.address}</Text>
              </View>

              {/* Professional Divider */}
              <View style={styles.divider} />

              {/* About Section */}
              <View style={styles.aboutSection}>
                <Heading text={"About Me"} />
                <Text
                  style={styles.aboutText}
                  numberOfLines={isReadMore ? 20 : 5}
                >
                  {business?.about}
                </Text>
                <TouchableOpacity 
                  onPress={() => setIsReadMore(!isReadMore)}
                  style={styles.readMoreBtn}
                >
                  <Text style={styles.readMoreText}>
                    {isReadMore ? "Read Less" : "Read More"}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.divider} />
              
              {/* Business Photos */}
              <BusinessPhotoScreen business={business} />
            </Animated.View>
          </ScrollView>

          {/* Enhanced Action Buttons */}
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity 
              style={styles.callBtn} 
              onPress={onCallBtnClick}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={20} color={Colors.PRIMARY} />
              <Text style={styles.callBtnText}>Call</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.messageBtn} 
              onPress={onMessageBtnClick}
              activeOpacity={0.8}
            >
              <Ionicons name="mail-outline" size={20} color={Colors.PRIMARY} />
              <Text style={styles.messageBtnText}>Message</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.bookingBtn}
              onPress={() => setShowModal(true)}
              activeOpacity={0.8}
            >
              <Ionicons name="calendar" size={20} color={Colors.WHITE} />
              <Text style={styles.bookingBtnText}>Book Now</Text>
            </TouchableOpacity>
          </View>

          {/* Enhanced Modal */}
          <Modal 
            animationType="slide" 
            visible={showModal}
            presentationStyle="pageSheet"
          >
            <BookingModal 
              businessId={business?.id}
              hideModal={() => setShowModal(false)}
            />
          </Modal>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
  },
  scrollView: {
    flex: 1,
  },
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: Platform.OS === 'ios' ? 50 : StatusBar.currentHeight + 10,
    paddingHorizontal: 20,
  },
  backBtnContainer: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  imageContainer: {
    position: 'relative',
  },
  heroImage: {
    width: "100%",
    height: 350,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    background: 'linear-gradient(to top, rgba(0,0,0,0.3), transparent)',
  },
  infoCard: {
    backgroundColor: Colors.WHITE,
    marginTop: -30,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 25,
    paddingBottom: 100,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  businessHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  businessName: {
    fontFamily: "outfit-bold",
    fontSize: 28,
    color: Colors.BLACK,
    flex: 1,
    marginRight: 10,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  ratingText: {
    fontFamily: "outfit-medium",
    fontSize: 14,
    color: '#FF8C00',
  },
  subContainer: {
    flexDirection: "row",
    justifyContent: 'space-between',
    alignItems: "center",
    marginBottom: 15,
  },
  contactPersonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  contactPersonText: {
    fontFamily: "outfit-medium",
    color: Colors.PRIMARY,
    fontSize: 18,
  },
  categoryBadge: {
    backgroundColor: Colors.PRIMARY_LIGHT,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  categoryText: {
    fontFamily: "outfit-medium",
    color: Colors.PRIMARY,
    fontSize: 14,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  locationText: {
    fontFamily: "outfit",
    fontSize: 16,
    color: Colors.GRAY,
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.LIGHT_GRAY,
    marginVertical: 25,
  },
  aboutSection: {
    marginBottom: 10,
  },
  aboutText: {
    fontFamily: "outfit",
    lineHeight: 26,
    color: Colors.BLACK,
    fontSize: 16,
    marginTop: 10,
  },
  readMoreBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
  },
  readMoreText: {
    color: Colors.PRIMARY,
    fontSize: 16,
    fontFamily: "outfit-medium",
  },
  actionButtonsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.WHITE,
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingBottom: Platform.OS === 'ios' ? 30 : 15,
    gap: 10,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.WHITE,
    borderWidth: 2,
    borderColor: Colors.PRIMARY,
    borderRadius: 15,
    paddingVertical: 15,
    paddingHorizontal: 15,
    gap: 8,
    flex: 1,
  },
  callBtnText: {
    fontFamily: "outfit-medium",
    color: Colors.PRIMARY,
    fontSize: 16,
  },
  messageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.WHITE,
    borderWidth: 2,
    borderColor: Colors.PRIMARY,
    borderRadius: 15,
    paddingVertical: 15,
    paddingHorizontal: 15,
    gap: 8,
    flex: 1,
  },
  messageBtnText: {
    fontFamily: "outfit-medium",
    color: Colors.PRIMARY,
    fontSize: 16,
  },
  bookingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.PRIMARY,
    borderRadius: 15,
    paddingVertical: 15,
    paddingHorizontal: 15,
    gap: 8,
    flex: 1.5,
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
  bookingBtnText: {
    fontFamily: "outfit-bold",
    color: Colors.WHITE,
    fontSize: 16,
  },
});
