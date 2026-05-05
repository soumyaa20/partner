import { View, Text, TextInput, StyleSheet, TouchableOpacity } from "react-native";
import { useState } from "react";
import { router } from "expo-router";
import { Theme } from "../constants/theme";


export default function Login() {
  const [phone, setPhone] = useState("");

  const handleOTP = () => {
    if (phone.length !== 10) return alert("Enter valid number");
    router.push({ pathname: "/otp", params: { phone } });
  };

  return (
    <View style={styles.container}>
      {/* Logo */}
      <View style={styles.logoCircle}>
        <Text style={styles.logoIcon}>♻️</Text>
      </View>
      <Text style={styles.title}>Kabadi Man</Text>
      <Text style={styles.subtitle}>Partner App</Text>

      {/* Card */}
      <View style={styles.card}>
        <Text style={styles.label}>Login with Phone</Text>

        <View style={styles.inputRow}>
          <Text style={styles.prefix}>+91</Text>
          <TextInput
            placeholder="Enter phone number"
            keyboardType="number-pad"
            maxLength={10}
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        <TouchableOpacity style={styles.button} onPress={handleOTP}>
          <Text style={styles.buttonText}>Get OTP</Text>
        </TouchableOpacity>

        <Text style={styles.terms}>
          By continuing, you agree to our Terms & Privacy Policy
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Theme.background,
    alignItems: "center",
    paddingTop: 80,
  },

  logoCircle: {
    backgroundColor: Theme.primary,
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },

  logoIcon: { fontSize: 30 },

  title: { fontSize: 28, fontWeight: "bold", color: Theme.text },
  subtitle: { color: Theme.gray, marginBottom: 30 },

  card: {
    backgroundColor: Theme.card,
    width: "90%",
    borderRadius: 16,
    padding: 20,
  },

  label: { fontWeight: "600", marginBottom: 10, color: Theme.text },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Theme.border,
    borderRadius: 12,
    paddingHorizontal: 10,
    marginBottom: 15,
  },

  prefix: { marginRight: 8, color: Theme.gray },

  input: { flex: 1, height: 45 },

  button: {
    backgroundColor: Theme.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  buttonText: { color: "#fff", fontWeight: "bold" },

  terms: {
    textAlign: "center",
    fontSize: 12,
    color: Theme.gray,
    marginTop: 10,
  },
});
