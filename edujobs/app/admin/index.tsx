import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Link } from 'expo-router';

export default function AdminHome() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Dashboard</Text>
      <Link href="/admin/jobs" asChild>
        <Pressable style={styles.btn}><Text style={styles.btnTxt}>Manage Jobs</Text></Pressable>
      </Link>
      <Link href="/admin/analytics" asChild>
        <Pressable style={[styles.btn, { backgroundColor: '#0ea5e9' }]}><Text style={styles.btnTxt}>Analytics</Text></Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  btn: { backgroundColor: '#10b981', padding: 12, borderRadius: 12, alignSelf: 'flex-start' },
  btnTxt: { color: 'white', fontWeight: '600' },
});

