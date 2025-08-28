import { Stack, Redirect } from 'expo-router';
import { useAuth } from '@/providers/AuthProvider';

export default function AdminLayout() {
  const { isAdmin, loading } = useAuth();
  if (loading) return null;
  if (!isAdmin) return <Redirect href="/auth/sign-in" />;
  return <Stack screenOptions={{ headerShown: true, title: 'Admin' }} />;
}

