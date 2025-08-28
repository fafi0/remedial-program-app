import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { uploadResume, applyToJob } from '@/services/applications';
import { useAuth } from '@/providers/AuthProvider';

export default function ApplyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [uploading, setUploading] = React.useState(false);
  const [resumeUrl, setResumeUrl] = React.useState<string | null>(null);
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Apply to Job #{id}</Text>
      <Pressable
        disabled={uploading}
        onPress={async () => {
          try {
            const res = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'] });
            if (res.canceled || !res.assets?.[0]) return;
            setUploading(true);
            const url = await uploadResume(user?.uid ?? 'anonymous', res.assets[0].uri);
            setResumeUrl(url);
            Alert.alert('Uploaded', 'Resume uploaded successfully');
          } catch (e: any) {
            Alert.alert('Upload failed', e?.message ?? 'Please try again');
          } finally {
            setUploading(false);
          }
        }}
        style={styles.btn}
      >
        <Text style={styles.btnTxt}>{uploading ? 'Uploading...' : 'Upload Resume'}</Text>
      </Pressable>
      <Pressable
        disabled={!resumeUrl || !user}
        onPress={async () => {
          try {
            if (!resumeUrl || !user || !id) return;
            await applyToJob({ jobId: String(id), userId: user.uid, resumeUrl });
            Alert.alert('Application sent', 'We will notify you of updates.');
          } catch (e: any) {
            Alert.alert('Apply failed', e?.message ?? 'Please try again');
          }
        }}
        style={[styles.btn, { backgroundColor: '#0ea5e9' }]}
      >
        <Text style={styles.btnTxt}>Submit Application</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  btn: { backgroundColor: '#10b981', padding: 12, borderRadius: 12, alignSelf: 'flex-start' },
  btnTxt: { color: 'white', fontWeight: '600' },
});

