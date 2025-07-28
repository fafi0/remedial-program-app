export enum Department {
  Natural = 'Natural Science',
  Social = 'Social Science',
}

export interface Video {
  id: string;
  title: string;
  duration: string;
  url: string; // e.g., YouTube URL
}

export interface Note {
  id: string;
  title:string;
  url: string; // e.g., Google Drive URL
}

export interface Quiz {
  id: string;
  title: string;
  url: string; // e.g., Google Forms URL
}

export interface Unit {
  id: string;
  title: string;
  videos: Video[];
  notes: Note[];
  quiz: Quiz | null;
  mockTest: Quiz | null;
}

export interface Subject {
  id: string;
  name: string;
  iconName: string;
  department: Department;
  units: Unit[];
}

export interface ResourceItem {
  id: string;
  title: string;
  description: string;
  url: string;
}

export interface QAItem {
  id: string;
  question: string;
  author: string; // In a real app, this would be a user ID
  timestamp: string;
  answers: {
    id: string;
    text: string;
    author: string;
    timestamp: string;
  }[];
}

export interface AppSettings {
  featureFlags: {
    announcements: boolean;
    progressTracking: boolean;
    bookmarks: boolean;
    studentNotes: boolean;
    qaForum: boolean;
    resourceHub: boolean;
    gamification: boolean;
    subjectSearch: boolean;
    themeToggle: boolean;
    quickReturn: boolean;
  };
  announcement: {
    text: string;
    show: boolean;
  },
  resourceHub: ResourceItem[];
}

export type Bookmark = {
    subjectId: string;
    subjectName: string;
    unitId: string;
    unitTitle: string;
    itemId: string;
    itemTitle: string;
    type: 'video' | 'note';
}

export interface UserProfile {
    name: string;
    email: string | null;
    registrationCode: string;
    department: Department;
}