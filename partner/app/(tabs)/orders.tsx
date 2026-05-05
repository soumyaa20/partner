import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Colors } from "../../constants/theme";
import { useRouter } from "expo-router";
import { partnerService } from "../../services/partnerService";

type TabKey = "active" | "done" | "cancelled";

export default function OrdersScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("active");
  const [activeOrders, setActiveOrders] = useState<any[]>([]);
  const [doneOrders, setDoneOrders] = useState<any[]>([]);
  const [cancelledOrders, setCancelledOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const [active, done, cancelled] = await Promise.all([
        partnerService.getMyOrders(),
        partnerService.getOrderHistory("completed"),
        partnerService.getOrderHistory("cancelled"),
      ]);
      setActiveOrders(active || []);
      setDoneOrders(done || []);
      setCancelledOrders(cancelled || []);
    } catch (error) {
      console.error("Failed to load orders:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  }, [loadOrders]);

  const getOrdersForTab = (): any[] => {
    if (tab === "active") return activeOrders;
    if (tab === "done") return doneOrders;
    return cancelledOrders;
  };

  const getCountForTab = (t: TabKey): number => {
    if (t === "active") return activeOrders.length;
    if (t === "done") return doneOrders.length;
    return cancelledOrders.length;
  };

  const renderOrder = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push({
          pathname: "/order-details",
          params: { id: item.order_id },
        })
      }
    >
      <View style={styles.rowBetween}>
        <Text style={styles.orderId}>
          #{String(item.order_id).slice(-4)}
        </Text>
        <View style={[styles.badge, getStatusStyle(item.status)]}>
          <Text style={styles.badgeText}>{formatStatus(item.status)}</Text>
        </View>
      </View>

      <Text style={styles.name}>
        👤 {item.customer_name || "Customer"}
      </Text>
      <Text style={styles.detail}>
        ♻️ {item.scrap_types?.join(", ") || "Mixed Scrap"}
      </Text>
      <Text style={styles.detail}>
        📅 {item.pickup_date || "Not scheduled"} • {item.time_slot || "Flexible"}
      </Text>
      <Text style={styles.time}>
        🕒{" "}
        {new Date(item.created_at).toLocaleDateString()} •{" "}
        {new Date(item.created_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabs}>
        {(["active", "done", "cancelled"] as TabKey[]).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.activeTab]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.activeTabText]}>
              {t.charAt(0).toUpperCase() + t.slice(1)} ({getCountForTab(t)})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Orders List */}
      <FlatList
        data={getOrdersForTab()}
        keyExtractor={(item) => String(item.order_id)}
        renderItem={renderOrder}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>
              {tab === "active" ? "📋" : tab === "done" ? "✅" : "❌"}
            </Text>
            <Text style={styles.empty}>
              No {tab === "done" ? "completed" : tab} orders
            </Text>
          </View>
        }
      />
    </View>
  );
}

const getStatusStyle = (status: string) => {
  const map: Record<string, object> = {
    assigned: { backgroundColor: "#F59E0B" },
    on_the_way: { backgroundColor: "#3B82F6" },
    arrived: { backgroundColor: "#6366F1" },
    collecting: { backgroundColor: "#8B5CF6" },
    invoice_submitted: { backgroundColor: "#10B981" },
    completed: { backgroundColor: "#059669" },
    cancelled: { backgroundColor: "#EF4444" },
  };
  return map[status] || { backgroundColor: "#9CA3AF" };
};

const formatStatus = (status: string) =>
  status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.light.background },

  tabs: {
    flexDirection: "row",
    backgroundColor: Colors.light.card,
    margin: 16,
    marginBottom: 0,
    borderRadius: 12,
    overflow: "hidden",
  },

  tab: { flex: 1, paddingVertical: 12, alignItems: "center" },
  activeTab: { backgroundColor: Colors.light.primary },

  tabText: { color: Colors.light.gray, fontWeight: "600", fontSize: 13 },
  activeTabText: { color: "#fff" },

  card: {
    backgroundColor: Colors.light.card,
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: Colors.light.primary,
  },

  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  orderId: { fontWeight: "700", fontSize: 16 },
  name: { marginTop: 8, fontWeight: "600", fontSize: 15 },
  detail: { marginTop: 4, color: "#374151", fontSize: 14 },
  time: { marginTop: 4, color: Colors.light.gray, fontSize: 13 },

  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { color: "#fff", fontSize: 12, fontWeight: "600" },

  emptyContainer: {
    alignItems: "center",
    marginTop: 60,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  empty: {
    textAlign: "center",
    color: Colors.light.gray,
    fontSize: 16,
    fontWeight: "500",
  },
});
