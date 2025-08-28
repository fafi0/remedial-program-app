import { db } from '@/firebase/config';
import { collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, where, serverTimestamp } from 'firebase/firestore';

export type Job = {
  id?: string;
  title: string;
  description: string;
  degreeRequired: string;
  deadline: string; // ISO date string
  createdAt?: any;
};

const jobsCol = collection(db, 'jobs');

export async function createJob(job: Job) {
  const docRef = await addDoc(jobsCol, { ...job, createdAt: serverTimestamp() });
  return docRef.id;
}

export async function listJobs(filters?: { degree?: string }) {
  let q = query(jobsCol);
  if (filters?.degree) q = query(jobsCol, where('degreeRequired', '==', filters.degree));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Job, 'id'>) }));
}

export async function updateJob(id: string, update: Partial<Job>) {
  await updateDoc(doc(db, 'jobs', id), update);
}

export async function removeJob(id: string) {
  await deleteDoc(doc(db, 'jobs', id));
}

