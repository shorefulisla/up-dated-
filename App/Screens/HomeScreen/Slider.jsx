import { View, Text, StyleSheet, FlatList } from 'react-native'
import React, { useEffect, useState } from 'react'
import { Image } from 'expo-image'
import GlobalApi from '../../Utils/GlobalApi'
import Header from './Header';
import Heading from '../../Components/Heading';
import Colors from '../../Utils/Colors';
import { SliderSkeleton } from '../../Components/LoadingSkeleton';

export default function Slider() {
    const [slider, setSlider] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    useEffect(() => {
        getSliders();
    }, [])
    
    const getSliders = async () => {   // this function is used to get the sliders from the API
        try {
            setLoading(true);
            setError(null);
            const response = await GlobalApi.getSlider();
            if (response.success) {
                setSlider(response.data?.sliders || []);
            } else {
                setError(response.error);
            }
        } catch (err) {
            setError('Failed to load offers');
        } finally {
            setLoading(false);
        }
    }
  return (
    <View>
      <Heading text={'Offers For You'}/>
      {loading ? (
        <FlatList
          data={[1, 2, 3]}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          renderItem={() => <SliderSkeleton />}
          keyExtractor={(item, index) => `slider-skeleton-${index}`}
        />
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
        </View>
      ) : (
        <FlatList
          data={slider}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          renderItem={({item, index}) => (
              <View style={styles.sliderContainer}>
                  <Image 
                  source={item?.image?.url}
                  style={styles.sliderImage}
                  placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
                  contentFit="cover"
                  transition={300}
                />
            </View>
        )}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
    heading: {
        fontSize:20,
        fontFamily:'outfit-medium',
        marginBottom:10
    },
    sliderContainer: {
        marginRight: 20,
        borderRadius: 20,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    sliderImage: {
        width:270,
        height:150,
        borderRadius:20,
        objectFit:'contain'
    },
    loadingContainer: {
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        fontSize: 16,
        fontFamily: 'outfit',
        color: Colors.GRAY,
    },
    errorContainer: {
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 14,
        fontFamily: 'outfit',
        color: Colors.RED,
        textAlign: 'center',
    },
})