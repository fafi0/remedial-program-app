import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Link } from 'expo-router';

export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <Text>Create your profile and upload resume</Text>
      <Link href="/auth/sign-in" asChild>
        <Pressable style={styles.btn}><Text style={styles.btnTxt}>Sign In</Text></Pressable>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 8 },
  title: { fontSize: 20, fontWeight: '700' },
  btn: { backgroundColor: '#0ea5e9', padding: 12, borderRadius: 12, alignSelf: 'flex-start' },
  btnTxt: { color: 'white', fontWeight: '600' },
});

