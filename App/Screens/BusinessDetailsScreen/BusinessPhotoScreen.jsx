import { View, Text, FlatList } from "react-native";
import React from "react";
import { Image } from "expo-image";
import Heading from "../../Components/Heading";

export default function BusinessPhotoScreen({ business }) {
  return (
    <View>
      <Heading text={"Photos"} />
      <FlatList
        data={business.images}
        numColumns={2}
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false} 
        renderItem={({ item, index }) => (
          <Image
            source={item?.url}
            style={{ width: "100%", flex:1,borderRadius:15,margin:7, height: 120 }}
            placeholder={{ blurHash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
            contentFit="cover"
            transition={300}
          />
        )}
      />
    </View>
  );
}
