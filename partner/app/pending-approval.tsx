import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/theme';

export default function PendingApprovalScreen() {
    return (
        <View style={styles.container}>
            <Ionicons name="hourglass-outline" size={64} color={Colors.light.primary} />
            <Text style={styles.title}>Approval Pending</Text>
            <Text style={styles.subtitle}>
                Your profile is under review. We'll notify you once approved.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.light.background,
        padding: 32,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginTop: 16,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: Colors.light.gray,
        textAlign: 'center',
        lineHeight: 20,
    },
});