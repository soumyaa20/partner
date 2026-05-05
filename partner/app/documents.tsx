import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Colors } from "../constants/theme";
import { useRouter } from "expo-router";
import { partnerService } from "../services/partnerService";
import { Ionicons } from "@expo/vector-icons";

export default function DocumentsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    aadhaar: "",
    pan: "",
    license_number: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const data = await partnerService.getProfile();
      if (data) {
        setForm({
          aadhaar: data.aadhaar || "",
          pan: data.pan || "",
          license_number: data.license_number || "",
        });
      }
    } catch (error) {
      console.error("Failed to load profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await partnerService.updateProfile(form);
      Alert.alert("Success", "Documents updated", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to update documents");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={Colors.light.primary} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView style={styles.container}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Documents</Text>
        <Text style={styles.subtitle}>
          Upload your verification documents
        </Text>

        {/* Aadhaar */}
        <View style={styles.docCard}>
          <View style={styles.docHeader}>
            <Ionicons name="card-outline" size={24} color={form.aadhaar ? Colors.light.primary : "#999"} />
            <Text style={styles.docTitle}>Aadhaar Card</Text>
            {form.aadhaar ? (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓</Text>
              </View>
            ) : null}
          </View>
          <TextInput
            style={styles.input}
            value={form.aadhaar}
            onChangeText={(val) => setForm({ ...form, aadhaar: val })}
            placeholder="Enter Aadhaar number (e.g. 1234-5678-9012)"
            keyboardType="number-pad"
            maxLength={14}
          />
        </View>

        {/* PAN */}
        <View style={styles.docCard}>
          <View style={styles.docHeader}>
            <Ionicons name="document-outline" size={24} color={form.pan ? Colors.light.primary : "#999"} />
            <Text style={styles.docTitle}>PAN Card</Text>
            {form.pan ? (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓</Text>
              </View>
            ) : null}
          </View>
          <TextInput
            style={styles.input}
            value={form.pan}
            onChangeText={(val) => setForm({ ...form, pan: val.toUpperCase() })}
            placeholder="Enter PAN number (e.g. ABCDE1234F)"
            autoCapitalize="characters"
            maxLength={10}
          />
        </View>

        {/* License */}
        <View style={styles.docCard}>
          <View style={styles.docHeader}>
            <Ionicons name="car-outline" size={24} color={form.license_number ? Colors.light.primary : "#999"} />
            <Text style={styles.docTitle}>Driving License</Text>
            {form.license_number ? (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓</Text>
              </View>
            ) : null}
          </View>
          <TextInput
            style={styles.input}
            value={form.license_number}
            onChangeText={(val) => setForm({ ...form, license_number: val.toUpperCase() })}
            placeholder="Enter License number"
            autoCapitalize="characters"
          />
        </View>

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>Save Documents</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
    padding: 16,
  },
  backBtn: {
    color: Colors.light.primary,
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.light.gray,
    marginBottom: 20,
  },
  docCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  docHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  docTitle: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
  },
  verifiedBadge: {
    backgroundColor: "#ECFDF5",
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  verifiedText: {
    color: Colors.light.primary,
    fontWeight: "bold",
    fontSize: 14,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
  },
  saveBtn: {
    backgroundColor: Colors.light.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});
