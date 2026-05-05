import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { authStorage } from '../services/authStorage';
import { Theme } from '../constants/theme';

export default function WaitingScreen() {
  const router = useRouter();

  const handleRefresh = async () => {
    // Basic sign out so they can try checking status via OTP login again
    await authStorage.clearTokens();
    router.replace('/login');
  };

  return (
    <View style={styles.container}>
      <Ionicons name="time-outline" size={80} color={Theme.primary} style={styles.icon} />
      
      <Text style={styles.title}>Account Under Verification</Text>
      
      <Text style={styles.subtitle}>
        Your documents have been submitted successfully. Our admin team is currently reviewing your profile. 
        This usually takes 24-48 hours.
      </Text>

      <TouchableOpacity style={styles.button} onPress={handleRefresh}>
        <Text style={styles.buttonText}>Sign Out & Check Later</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 30,
  },
  icon: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#f1f5f9',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
  },
});
