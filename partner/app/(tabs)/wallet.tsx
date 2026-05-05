import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Platform,
} from "react-native";
import { Colors } from "../../constants/theme";
import { walletService, WalletData, WalletTransaction } from "../../services/walletService";
import * as ImagePicker from "expo-image-picker";

export default function WalletScreen() {
  const [walletData, setWalletData] = useState<WalletData>({ balance: 0, transactions: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showTopupModal, setShowTopupModal] = useState(false);
  const [topupAmount, setTopupAmount] = useState("");
  const [topupMethod, setTopupMethod] = useState<"upi" | "cash">("upi");
  const [screenshot, setScreenshot] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadWallet = useCallback(async () => {
    try {
      const data = await walletService.getWallet();
      setWalletData(data);
    } catch (error) {
      console.error("Failed to load wallet:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadWallet();
    setRefreshing(false);
  }, [loadWallet]);

  const handlePickScreenshot = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        setScreenshot(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Could not pick image");
    }
  };

  const handleSubmitTopup = async () => {
    const amount = parseFloat(topupAmount);
    if (!amount || amount <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    if (topupMethod === "upi" && !screenshot) {
      Alert.alert("Screenshot Required", "Please upload a payment screenshot for UPI top-up.");
      return;
    }

    setSubmitting(true);
    try {
      await walletService.requestTopup(amount, topupMethod, screenshot || undefined);
      Alert.alert("Success", `${topupMethod.toUpperCase()} top-up request submitted for ₹${amount}. Pending admin approval.`);
      setShowTopupModal(false);
      setTopupAmount("");
      setScreenshot(null);
      loadWallet();
    } catch (error) {
      Alert.alert("Error", "Failed to submit top-up request");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Balance Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Available Balance</Text>
        <Text style={styles.balanceAmount}>₹{walletData.balance.toLocaleString()}</Text>

        <TouchableOpacity style={styles.topupButton} onPress={() => setShowTopupModal(true)}>
          <Text style={styles.topupText}>+ Top Up Wallet</Text>
        </TouchableOpacity>
      </View>

      {/* Info Card */}
      <View style={styles.infoCard}>
        <Text style={styles.infoText}>
          💡 Commission is automatically deducted after each completed order.
          Keep sufficient balance to avoid service interruption.
        </Text>
      </View>

      {/* Transactions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>

        {walletData.transactions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>💸</Text>
            <Text style={styles.emptyText}>No transactions yet</Text>
          </View>
        ) : (
          walletData.transactions.map((item) => (
            <View key={item.id} style={styles.transactionRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.transactionTitle}>{item.description}</Text>
                <View style={styles.txMeta}>
                  <Text style={styles.transactionDate}>{formatDate(item.created_at)}</Text>
                  {item.status === "pending" && (
                    <View style={styles.pendingBadge}>
                      <Text style={styles.pendingText}>Pending</Text>
                    </View>
                  )}
                </View>
              </View>

              <Text
                style={[
                  styles.amount,
                  item.type === "credit" ? styles.credit : styles.debit,
                ]}
              >
                {item.type === "credit" ? "+" : "-"}₹{Math.abs(item.amount)}
              </Text>
            </View>
          ))
        )}
      </View>

      {/* Top-up Modal */}
      <Modal visible={showTopupModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Top Up Wallet</Text>

            {/* Amount */}
            <Text style={styles.fieldLabel}>Amount (₹)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Enter amount"
              value={topupAmount}
              onChangeText={setTopupAmount}
            />

            {/* Payment Method */}
            <Text style={styles.fieldLabel}>Payment Method</Text>
            <View style={styles.methodRow}>
              <TouchableOpacity
                style={[styles.methodBtn, topupMethod === "upi" && styles.methodSelected]}
                onPress={() => setTopupMethod("upi")}
              >
                <Text style={[styles.methodText, topupMethod === "upi" && styles.methodTextSelected]}>
                  UPI
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.methodBtn, topupMethod === "cash" && styles.methodSelected]}
                onPress={() => setTopupMethod("cash")}
              >
                <Text style={[styles.methodText, topupMethod === "cash" && styles.methodTextSelected]}>
                  Cash
                </Text>
              </TouchableOpacity>
            </View>

            {/* UPI Screenshot */}
            {topupMethod === "upi" && (
              <TouchableOpacity style={styles.screenshotBtn} onPress={handlePickScreenshot}>
                <Text style={styles.screenshotText}>
                  {screenshot ? "✅ Screenshot attached" : "📷 Upload Payment Screenshot"}
                </Text>
              </TouchableOpacity>
            )}

            {topupMethod === "cash" && (
              <View style={styles.cashNote}>
                <Text style={styles.cashNoteText}>
                  💵 Cash top-ups will be credited after admin verification.
                </Text>
              </View>
            )}

            {/* Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  setShowTopupModal(false);
                  setScreenshot(null);
                  setTopupAmount("");
                }}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitBtn, submitting && { opacity: 0.5 }]}
                onPress={handleSubmitTopup}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.submitText}>Submit</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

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

  balanceCard: {
    backgroundColor: Colors.light.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  balanceLabel: {
    color: "#fff",
    opacity: 0.9,
  },
  balanceAmount: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
    marginVertical: 10,
  },
  topupButton: {
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  topupText: {
    color: Colors.light.primary,
    fontWeight: "600",
  },

  infoCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.light.border,
    marginBottom: 16,
  },
  infoText: {
    color: Colors.light.gray,
    lineHeight: 18,
  },

  section: {
    backgroundColor: Colors.light.card,
    borderRadius: 14,
    padding: 16,
  },
  sectionTitle: {
    fontWeight: "700",
    marginBottom: 12,
  },

  transactionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  transactionTitle: {
    fontWeight: "600",
    fontSize: 14,
  },
  txMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  transactionDate: {
    color: Colors.light.gray,
    fontSize: 12,
  },
  pendingBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  pendingText: {
    color: "#D97706",
    fontSize: 10,
    fontWeight: "600",
  },

  amount: {
    fontWeight: "700",
    fontSize: 15,
  },
  credit: {
    color: "#16A34A",
  },
  debit: {
    color: "#DC2626",
  },

  // Empty
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 30,
  },
  emptyIcon: {
    fontSize: 36,
    marginBottom: 8,
  },
  emptyText: {
    color: Colors.light.gray,
    fontSize: 15,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.light.gray,
    marginBottom: 6,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    fontWeight: "600",
  },
  methodRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  methodBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  methodSelected: {
    backgroundColor: Colors.light.primary,
  },
  methodText: {
    fontWeight: "600",
    color: "#374151",
  },
  methodTextSelected: {
    color: "#fff",
  },
  screenshotBtn: {
    backgroundColor: "#F3F4F6",
    padding: 14,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 12,
  },
  screenshotText: {
    fontWeight: "600",
    color: "#374151",
  },
  cashNote: {
    backgroundColor: "#FEF3C7",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
  },
  cashNoteText: {
    color: "#92400E",
    fontSize: 13,
    lineHeight: 18,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  cancelText: {
    fontWeight: "600",
    color: "#374151",
  },
  submitBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    backgroundColor: Colors.light.primary,
    alignItems: "center",
  },
  submitText: {
    fontWeight: "700",
    color: "#fff",
    fontSize: 16,
  },
});
