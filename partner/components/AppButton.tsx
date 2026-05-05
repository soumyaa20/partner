import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { Colors } from "../constants/theme";
import { useColorScheme } from "react-native";

export default function AppButton({ title, onPress }: any) {
  const scheme = useColorScheme();
  const theme = Colors[scheme ?? "light"];

  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: theme.primary }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  text: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});
