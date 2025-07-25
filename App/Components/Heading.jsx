import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import React from 'react'
import Colors from '../Utils/Colors'

export default function Heading({text, isViewAll=false, onPress}) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{text}</Text>
      {isViewAll && (
        <TouchableOpacity onPress={onPress}>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
    container:{
        display: 'flex',
        flexDirection:'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    heading: {
        fontSize:20,
        fontFamily:'outfit-medium',
        marginBottom:10
    },
    viewAllText: {
        fontSize:16,
        fontFamily:'outfit',
        color: Colors.PRIMARY,
        marginBottom:10
    },
})