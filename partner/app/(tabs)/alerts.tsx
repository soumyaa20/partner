// This screen is deprecated and hidden from navigation
import { Redirect } from "expo-router";
export default function AlertsScreen() {
  return <Redirect href="/(tabs)" />;
}
