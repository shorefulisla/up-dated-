import { useNavigation, useRoute } from "@react-navigation/native";
import React, { useEffect, useState } from "react";
import { FlatList, Text, View } from "react-native";
import PageHeading from "../../Components/PageHeading";
import Colors from "../../Utils/Colors";
import GlobalApi from "../../Utils/GlobalApi";
import BusinessListItem from "./BusinessListItem";

export default function BusinessListByCategory() {
  const [businessList, setBusinessList] = useState();
  const param = useRoute().params;

  useEffect(() => {
    if (param?.searchQuery) {
      searchBusiness();
    } else if (param?.category) {
      getBusinessByCategory();
    } else if (param?.businesses) {
      setBusinessList(param.businesses);
    }
  }, [param]);

  const getBusinessByCategory = async () => {
    try {
      const response = await GlobalApi.getBusinessListByCategory(param.category);
      if (response.success) {
        setBusinessList(response.data?.businessLists || []);
      } else {
        console.error('Error fetching businesses:', response.error);
        setBusinessList([]);
      }
    } catch (error) {
      console.error('Error fetching businesses:', error);
      setBusinessList([]);
    }
  };

  const searchBusiness = async () => {
    try {
      // Search functionality - filter all businesses by search query
      const response = await GlobalApi.getBusinessList();
      if (response.success) {
        const filteredBusinesses = response.data?.businessLists?.filter(business => 
          business.name.toLowerCase().includes(param.searchQuery.toLowerCase()) ||
          business.about?.toLowerCase().includes(param.searchQuery.toLowerCase())
        ) || [];
        setBusinessList(filteredBusinesses);
      } else {
        setBusinessList([]);
      }
    } catch (error) {
      console.error('Error searching businesses:', error);
      setBusinessList([]);
    }
  };

  return (
    <View style={{ padding: 20, paddingTop: 30 }}>
      <PageHeading title={param?.categoryName || param?.category || 'Business List'}/>
      {businessList?.length > 0 ? (
        <FlatList
          data={businessList}
          style={{ marginTop: 15 }}
          renderItem={({ item, index }) => <BusinessListItem business={item} />}
        />
      ) : (
        <Text style={{ fontSize: 20, fontFamily: "outfit-medium", textAlign:'center', color:Colors.GRAY, marginTop: '20%' }}>No Business Found!</Text>
      )}
    </View>
  );
}
