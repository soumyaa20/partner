import { TextInput, StyleSheet } from "react-native";
import { Colors } from "../constants/theme";
import { useColorScheme } from "react-native";

export default function AppInput(props: any) {
  const scheme = useColorScheme();
  const theme = Colors[scheme ?? "light"];

  return (
    <TextInput
      {...props}
      style={[
        styles.input,
        { borderColor: theme.border, color: theme.text },
      ]}
      placeholderTextColor={theme.gray}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    fontSize: 16,
  },
});
