import React from 'react';
import { View, Text, TextInput, StyleSheet, Pressable, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth } from '@/firebase/config';

export default function SignUp() {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create account</Text>
      <TextInput placeholder="Name" style={styles.input} value={name} onChangeText={setName} />
      <TextInput placeholder="Email" style={styles.input} inputMode="email" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <TextInput placeholder="Password" style={styles.input} secureTextEntry value={password} onChangeText={setPassword} />
      <Pressable
        disabled={loading}
        onPress={async () => {
          try {
            setLoading(true);
            const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
            if (name) await updateProfile(cred.user, { displayName: name });
            router.replace('/(tabs)');
          } catch (e: any) {
            Alert.alert('Sign up failed', e?.message ?? 'Please try again');
          } finally {
            setLoading(false);
          }
        }}
        style={styles.btn}
      >
        <Text style={styles.btnTxt}>{loading ? 'Creating...' : 'Sign Up'}</Text>
      </Pressable>
      <Text>
        Have an account? <Link href="/auth/sign-in">Sign in</Link>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  input: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, padding: 12 },
  btn: { backgroundColor: '#10b981', padding: 12, borderRadius: 12, alignSelf: 'flex-start' },
  btnTxt: { color: 'white', fontWeight: '600' },
});

