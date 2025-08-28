import { useLocalSearchParams, Stack } from 'expo-router';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Link } from 'expo-router';

export default function JobDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Job Details' }} />
      <Text style={styles.title}>Job #{id}</Text>
      <Text style={styles.meta}>Degree: BSc Computer Science</Text>
      <Text style={styles.desc}>Description goes here...</Text>
      <Link href={`/apply/${id}`} asChild>
        <Pressable style={styles.btn}><Text style={styles.btnTxt}>Apply</Text></Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 8 },
  title: { fontSize: 22, fontWeight: '700' },
  meta: { color: '#64748b' },
  desc: { marginVertical: 8 },
  btn: { backgroundColor: '#10b981', padding: 12, borderRadius: 12, alignSelf: 'flex-start' },
  btnTxt: { color: 'white', fontWeight: '600' },
});

