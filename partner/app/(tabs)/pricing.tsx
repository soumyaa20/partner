import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { Colors } from "../../constants/theme";
import { fetchPrices } from "../../services/pricingService";

type PriceItem = {
  id: number;
  name: string;
  price_type: 'kg' | 'piece' | 'range';
  user_price: number;
  user_price_min: number | null;
  user_price_max: number | null;
  partner_price: number | null;
  partner_price_min: number | null;
  partner_price_max: number | null;
};

type Category = {
  category: string;
  category_id: number;
  items: PriceItem[];
};

export default function PricingScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPrices();
  }, []);

  const loadPrices = async () => {
    try {
      const data = await fetchPrices();
      setCategories(data || []);
    } catch (error) {
      console.error("Failed to load prices:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (categoryName: string) => {
    setExpandedCategory((prev) =>
      prev === categoryName ? null : categoryName
    );
  };

  const getCategoryIcon = (name: string): string => {
    const map: Record<string, string> = {
      Paper: "📰",
      Plastic: "♻️",
      Metal: "🔩",
      Glass: "🍾",
      "E-waste": "💻",
      "E-Waste": "💻",
      Cardboard: "📦",
      Rubber: "🛞",
      Textile: "👕",
      Battery: "🔋"
    };
    return map[name] || "📦";
  };

  const formatPrice = (price: number, min: number | null, max: number | null, type: string) => {
    if (type === 'range' && min !== null && max !== null) {
      return `₹${min} - ₹${max}`;
    }
    return `₹${price}`;
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Scrap Rates</Text>
      <Text style={styles.subheader}>
        View current item rates and your margins
      </Text>

      {categories.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No pricing data available</Text>
          <Text style={styles.emptySubtext}>
            Contact admin to set up scrap categories
          </Text>
        </View>
      ) : (
        categories.map((cat) => (
          <View key={cat.category_id} style={styles.categoryCard}>
            <TouchableOpacity
              style={styles.categoryHeader}
              onPress={() => toggleCategory(cat.category)}
            >
              <View style={styles.categoryLeft}>
                <Text style={styles.categoryIcon}>
                  {getCategoryIcon(cat.category)}
                </Text>
                <Text style={styles.categoryName}>{cat.category}</Text>
                <Text style={styles.itemCount}>
                  ({cat.items.length} items)
                </Text>
              </View>
              <Text style={styles.expandIcon}>
                {expandedCategory === cat.category ? "▼" : "▶"}
              </Text>
            </TouchableOpacity>

            {expandedCategory === cat.category &&
              cat.items.map((item) => {
                const uPrice = formatPrice(item.user_price, item.user_price_min, item.user_price_max, item.price_type);
                const pPriceRaw = item.partner_price || 0;
                const pPriceMin = item.partner_price_min;
                const pPriceMax = item.partner_price_max;
                const pPrice = formatPrice(pPriceRaw, pPriceMin, pPriceMax, item.price_type);
                
                // Calculate simple margin display
                let marginDisplay = "₹0";
                if (item.price_type === 'range') {
                  const mMin = (item.user_price_min || 0) - (pPriceMin || 0);
                  const mMax = (item.user_price_max || 0) - (pPriceMax || 0);
                  marginDisplay = `₹${mMin.toFixed(0)} - ₹${mMax.toFixed(0)}`;
                } else {
                  const margin = item.user_price - pPriceRaw;
                  marginDisplay = `₹${margin.toFixed(0)}`;
                }

                return (
                  <View key={item.id} style={styles.itemRow}>
                    <Text style={styles.itemName}>{item.name}</Text>

                    <View style={styles.ratesContainer}>
                       <View style={styles.rateCol}>
                         <Text style={styles.rateLabel}>User Price</Text>
                         <Text style={styles.rateValue}>{uPrice}/{item.price_type}</Text>
                       </View>
                       <View style={styles.rateCol}>
                         <Text style={styles.rateLabel}>Partner Price</Text>
                         <Text style={[styles.rateValue, { color: Colors.light.primary }]}>{pPrice}/{item.price_type}</Text>
                       </View>
                       <View style={styles.rateCol}>
                         <Text style={styles.rateLabel}>Margin</Text>
                         <Text style={[styles.rateValue, { color: '#10B981' }]}>{marginDisplay}/{item.price_type}</Text>
                       </View>
                    </View>
                  </View>
                );
              })}
          </View>
        ))
      )}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
    padding: 16,
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.light.text,
  },
  subheader: {
    fontSize: 14,
    color: Colors.light.gray,
    marginBottom: 20,
    marginTop: 4,
  },
  categoryCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 14,
    marginBottom: 12,
    overflow: "hidden",
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  categoryLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  categoryIcon: {
    fontSize: 24,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: "700",
  },
  itemCount: {
    fontSize: 13,
    color: Colors.light.gray,
  },
  expandIcon: {
    fontSize: 14,
    color: Colors.light.gray,
  },
  itemRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  itemName: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
  },
  ratesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    padding: 10,
    borderRadius: 8,
  },
  rateCol: {
    alignItems: "center",
    flex: 1,
  },
  rateLabel: {
    fontSize: 11,
    color: Colors.light.gray,
    marginBottom: 2,
    textTransform: "uppercase",
  },
  rateValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151"
  },
  emptyCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 14,
    padding: 30,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.light.gray,
  },
  emptySubtext: {
    fontSize: 13,
    color: "#9CA3AF",
    marginTop: 4,
  },
});
