import { View, Text, StyleSheet, ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { getPartnerOrderById } from "../services/orderService";
import { Colors } from "../constants/theme";

export default function Invoice() {
  const { orderId } = useLocalSearchParams();
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    (async () => {
       if (orderId) {
         try {
           const data = await getPartnerOrderById(orderId as string);
           setOrder(data);
         } catch (e) {
           console.error("Failed fetching invoice", e);
         }
       }
    })();
  }, [orderId]);

  if (!order) {
     return <View style={styles.centered}><ActivityIndicator size="large" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Invoice #{order.order_id}</Text>

      <View style={styles.card}>
        <Text style={styles.bold}>Items Collected:</Text>
        {order.items?.map((item: any, i: number) => (
           <View key={i} style={styles.row}>
             <Text>{item.scrap_type} ({item.weight}kg)</Text>
             <Text>₹{item.total_price}</Text>
           </View>
        ))}
        
        <View style={styles.divider} />

        <View style={styles.row}>
           <Text style={styles.bold}>Customer Payout:</Text>
           <Text style={styles.bold}>₹{order.customer_amount}</Text>
        </View>
        <View style={styles.row}>
           <Text style={styles.bold}>Partner Earnings:</Text>
           <Text style={styles.bold}>₹{order.partner_amount}</Text>
        </View>
        <View style={styles.row}>
           <Text style={{color: Colors.light.primary, fontWeight: "600"}}>Your Commission:</Text>
           <Text style={{color: Colors.light.primary, fontWeight: "600"}}>₹{order.commission}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  container: { flex: 1, padding: 16, backgroundColor: Colors.light.background },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 16 },
  card: { backgroundColor: "#fff", padding: 16, borderRadius: 12 },
  bold: { fontWeight: "700", fontSize: 16 },
  row: { flexDirection: "row", justifyContent: "space-between", marginVertical: 4 },
  divider: { height: 1, backgroundColor: "#eee", marginVertical: 12 }
});
