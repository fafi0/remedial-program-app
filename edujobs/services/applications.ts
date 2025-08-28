import { db, storage } from '@/firebase/config';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export type Application = {
  id?: string;
  jobId: string;
  userId: string;
  resumeUrl: string;
  status: 'applied' | 'under_review' | 'accepted' | 'rejected';
  createdAt?: any;
};

export async function uploadResume(userId: string, fileUri: string) {
  const fileName = `${userId}-${Date.now()}.pdf`;
  const storageRef = ref(storage, `resumes/${fileName}`);
  const res = await fetch(fileUri);
  const blob = await res.blob();
  await uploadBytes(storageRef, blob);
  return getDownloadURL(storageRef);
}

export async function applyToJob(data: Omit<Application, 'id' | 'createdAt' | 'status'>) {
  const col = collection(db, 'applications');
  const docRef = await addDoc(col, { ...data, status: 'applied', createdAt: serverTimestamp() });
  return docRef.id;
}

export async function updateApplicationStatus(id: string, status: Application['status']) {
  await updateDoc(doc(db, 'applications', id), { status });
}

