import React from 'react';
import { View, Text, StyleSheet, Pressable, FlatList, Alert, TextInput, Modal } from 'react-native';
import { createJob, listJobs, removeJob, updateJob, Job } from '@/services/jobs';

export default function AdminJobs() {
  const [jobs, setJobs] = React.useState<Job[]>([]);
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState<Job>({ title: '', description: '', degreeRequired: '', deadline: '' });

  async function refresh() {
    const data = await listJobs();
    setJobs(data as Job[]);
  }

  React.useEffect(() => { refresh(); }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Jobs</Text>
      <Pressable style={styles.btn} onPress={() => setOpen(true)}><Text style={styles.btnTxt}>Post New Job</Text></Pressable>
      <FlatList
        data={jobs}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable style={styles.smallBtn} onPress={() => { setForm(item); setOpen(true); }}><Text style={styles.smallTxt}>Edit</Text></Pressable>
              <Pressable style={[styles.smallBtn, { backgroundColor: '#ef4444' }]} onPress={async () => { await removeJob(item.id!); Alert.alert('Deleted'); refresh(); }}><Text style={styles.smallTxt}>Delete</Text></Pressable>
            </View>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
      />

      <Modal visible={open} animationType="slide">
        <View style={{ flex: 1, padding: 16, gap: 10 }}>
          <Text style={{ fontSize: 18, fontWeight: '700' }}>{form.id ? 'Edit Job' : 'New Job'}</Text>
          <TextInput placeholder="Title" style={styles.input} value={form.title} onChangeText={(t) => setForm({ ...form, title: t })} />
          <TextInput placeholder="Description" style={[styles.input, { height: 100 }]} multiline value={form.description} onChangeText={(t) => setForm({ ...form, description: t })} />
          <TextInput placeholder="Degree required" style={styles.input} value={form.degreeRequired} onChangeText={(t) => setForm({ ...form, degreeRequired: t })} />
          <TextInput placeholder="Deadline (YYYY-MM-DD)" style={styles.input} value={form.deadline} onChangeText={(t) => setForm({ ...form, deadline: t })} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable style={styles.btn} onPress={async () => {
              if (form.id) {
                await updateJob(form.id, { ...form });
                Alert.alert('Updated');
              } else {
                await createJob(form);
                Alert.alert('Created');
              }
              setOpen(false); setForm({ title: '', description: '', degreeRequired: '', deadline: '' }); refresh();
            }}><Text style={styles.btnTxt}>Save</Text></Pressable>
            <Pressable style={[styles.btn, { backgroundColor: '#64748b' }]} onPress={() => { setOpen(false); setForm({ title: '', description: '', degreeRequired: '', deadline: '' }); }}><Text style={styles.btnTxt}>Cancel</Text></Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12 },
  btn: { backgroundColor: '#10b981', padding: 12, borderRadius: 12, alignSelf: 'flex-start', marginBottom: 12 },
  btnTxt: { color: 'white', fontWeight: '600' },
  card: { padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#e2e8f0', backgroundColor: 'white', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#0f172a' },
  smallBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, backgroundColor: '#0ea5e9' },
  smallTxt: { color: 'white' },
  input: { borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12, padding: 12 },
});

