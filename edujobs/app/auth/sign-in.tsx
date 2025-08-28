import React from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/firebase/config';

export default function SignIn() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome back</Text>
      <TextInput placeholder="Email" style={styles.input} inputMode="email" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextInput placeholder="Password" style={styles.input} secureTextEntry value={password} onChangeText={setPassword} />
      <Pressable
        disabled={loading}
        onPress={async () => {
          try {
            setLoading(true);
            await signInWithEmailAndPassword(auth, email.trim(), password);
            router.replace('/(tabs)');
          } catch (e: any) {
            Alert.alert('Sign in failed', e?.message ?? 'Please try again');
          } finally {
            setLoading(false);
          }
        }}
        style={styles.btn}
      >
        <Text style={styles.btnTxt}>{loading ? 'Signing in...' : 'Sign In'}</Text>
      </Pressable>
      <Text>
        No account? <Link href="/auth/sign-up">Sign up</Link>
      </Text>
      <Text style={styles.hint}>Admin? Long-press the logo on Home to open Admin.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, padding: 12 },
  btn: { backgroundColor: '#0ea5e9', padding: 12, borderRadius: 12, alignSelf: 'flex-start' },
  btnTxt: { color: 'white', fontWeight: '600' },
  hint: { color: '#64748b', marginTop: 12 },
});

