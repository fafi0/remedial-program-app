import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { useAuth } from '@/providers/AuthProvider';

export default function HomeScreen() {
  const { isAdmin } = useAuth();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>EduJobs</Text>
      <Text style={styles.subtitle}>Curated jobs for students and graduates</Text>
      <Link href="/jobs" asChild>
        <Pressable style={styles.cta}><Text style={styles.ctaText}>Browse Jobs</Text></Pressable>
      </Link>
      <Pressable
        onLongPress={() => {
          if (isAdmin) {
            router.push('/admin');
          } else {
            Alert.alert('Admin only', 'This area is restricted');
          }
        }}
        style={{ padding: 8 }}
      >
        <Text style={{ color: '#94a3b8' }}>Long-press here for Admin</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 12, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', color: '#0ea5e9' },
  subtitle: { fontSize: 16, color: '#475569' },
  cta: { backgroundColor: '#10b981', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, alignSelf: 'flex-start' },
  ctaText: { color: 'white', fontWeight: '600' },
});

