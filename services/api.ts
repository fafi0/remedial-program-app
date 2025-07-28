import { Subject, Department, Unit, Quiz, AppSettings, ResourceItem, QAItem } from '../types';
import { ADMIN_REG_CODE, ICONS, DefaultIcon } from '../constants';

// --- MOCK DATABASE ---

let MOCK_REG_CODES: { [key: string]: { used: boolean; deviceId: string | null, department: Department } } = {
  'REM-2024-NAT1': { used: false, deviceId: null, department: Department.Natural },
  'REM-2024-SOC1': { used: false, deviceId: null, department: Department.Social },
  'REM-2024-USED': { used: true, deviceId: 'existing-device-123', department: Department.Natural },
};

let MOCK_UNITS: Unit[] = [
  {
    id: 'unit-1',
    title: 'Unit 1: Atomic Structure',
    videos: [
      { id: 'v1', title: 'Introduction to Atoms', duration: '12:34', url: 'https://www.youtube.com/watch?v=R1RMV5HsqkQ' },
      { id: 'v2', title: 'Electron Configurations', duration: '15:02', url: 'https://www.youtube.com/watch?v=R1RMV5HsqkQ' },
    ],
    notes: [
      { id: 'n1', title: 'Chapter 1 Summary Notes', url: 'https://docs.google.com/document/d/123-abc/edit' },
    ],
    quiz: { id: 'q1', title: 'Unit 1 Knowledge Check', url: 'https://docs.google.com/forms/d/e/456-def/viewform' },
    mockTest: { id: 'mq1', title: 'Unit 1 Mock Exam', url: 'https://docs.google.com/forms/d/e/789-ghi/viewform' },
  },
  {
    id: 'unit-2',
    title: 'Unit 2: Chemical Bonding',
    videos: [{ id: 'v3', title: 'Covalent vs Ionic Bonds', duration: '18:55', url: 'https://www.youtube.com/watch?v=R1RMV5HsqkQ' }],
    notes: [{ id: 'n2', title: 'Chapter 2 Summary Notes', url: 'https://docs.google.com/document/d/123-abc/edit' }],
    quiz: { id: 'q2', title: 'Unit 2 Knowledge Check', url: 'https://docs.google.com/forms/d/e/456-def/viewform' },
    mockTest: null,
  },
];


let MOCK_SUBJECTS: Subject[] = [
  { id: 'chem', name: 'Chemistry', iconName: 'ChemistryIcon', department: Department.Natural, units: JSON.parse(JSON.stringify(MOCK_UNITS)) },
  { id: 'phy', name: 'Physics', iconName: 'PhysicsIcon', department: Department.Natural, units: JSON.parse(JSON.stringify(MOCK_UNITS.slice(0, 1))) },
  { id: 'bio', name: 'Biology', iconName: 'BiologyIcon', department: Department.Natural, units: [] },
  { id: 'math', name: 'Mathematics', iconName: 'MathIcon', department: Department.Natural, units: [] },
  { id: 'hist', name: 'History', iconName: 'HistoryIcon', department: Department.Social, units: JSON.parse(JSON.stringify(MOCK_UNITS.slice(0, 1))) },
  { id: 'geo', name: 'Geography', iconName: 'GeographyIcon', department: Department.Social, units: [] },
  { id: 'econ', name: 'Economics', iconName: 'EconomicsIcon', department: Department.Social, units: [] },
];

let MOCK_QA: { [subjectId: string]: QAItem[] } = {
  'chem': [
    { id: 'qa-1', question: 'What is the difference between an isotope and an ion?', author: 'Student A', timestamp: '2 days ago', answers: [] }
  ]
};

let MOCK_APP_SETTINGS: AppSettings = {
    featureFlags: {
        announcements: true,
        progressTracking: true,
        bookmarks: true,
        studentNotes: true,
        qaForum: true,
        resourceHub: true,
        gamification: true,
        subjectSearch: true,
        themeToggle: true,
        quickReturn: true,
    },
    announcement: {
        text: "Welcome back! Mock exams for Unit 2 are now available for all Natural Science subjects.",
        show: true,
    },
    resourceHub: [
        { id: 'res-1', title: 'General Academic Calendar', description: 'Official calendar for the academic year.', url: '#' },
        { id: 'res-2', title: 'Effective Study Techniques Guide', description: 'A PDF guide on how to study smart.', url: '#' },
    ]
};

// --- API HELPERS ---
const findSubject = (subjectId: string) => MOCK_SUBJECTS.find(s => s.id === subjectId);
const findSubjectIndex = (subjectId: string) => MOCK_SUBJECTS.findIndex(s => s.id === subjectId);
const deepClone = <T>(obj: T): T => JSON.parse(JSON.stringify(obj));

export const api = {
  // --- STUDENT API ---
  validateRegistrationCode: async (code: string, deviceId: string): Promise<{ success: boolean; message: string; isAdmin?: boolean; department?: Department }> => {
    return new Promise(resolve => {
      setTimeout(() => {
        if (code === ADMIN_REG_CODE) {
          resolve({ success: true, message: 'Admin login successful!', isAdmin: true });
          return;
        }

        const storedCode = MOCK_REG_CODES[code as keyof typeof MOCK_REG_CODES];
        if (!storedCode) {
          resolve({ success: false, message: 'Invalid registration code.' });
        } else if (storedCode.used && storedCode.deviceId !== deviceId) {
          resolve({ success: false, message: 'Code already used on another device.' });
        } else {
          // If code is valid, lock it to the device
          storedCode.used = true;
          storedCode.deviceId = deviceId;
          resolve({ success: true, message: 'Registration successful!', department: storedCode.department });
        }
      }, 1000);
    });
  },

  getSubjectsByDepartment: async (department: Department): Promise<Subject[]> => {
    return new Promise(resolve => setTimeout(() => resolve(deepClone(MOCK_SUBJECTS.filter(s => s.department === department))), 500));
  },
  
  getSubjectById: async (id: string): Promise<Subject | undefined> => {
     return new Promise(resolve => setTimeout(() => {
        const subject = findSubject(id);
        resolve(subject ? deepClone(subject) : undefined);
      }, 500));
  },
  
  getAppSettings: async (): Promise<AppSettings> => {
    return new Promise(resolve => setTimeout(() => resolve(deepClone(MOCK_APP_SETTINGS)), 300));
  },

  getQAForSubject: async(subjectId: string): Promise<QAItem[]> => {
    return new Promise(resolve => setTimeout(() => resolve(deepClone(MOCK_QA[subjectId] || [])), 300));
  },
  
  postQuestionToSubject: async(subjectId: string, question: string): Promise<QAItem> => {
    return new Promise(resolve => setTimeout(() => {
      if(!MOCK_QA[subjectId]) MOCK_QA[subjectId] = [];
      const newItem: QAItem = {
        id: `qa-${Date.now()}`,
        question,
        author: 'Current User', // This would be dynamic in a real app
        timestamp: 'Just now',
        answers: []
      };
      MOCK_QA[subjectId].unshift(newItem);
      resolve(deepClone(newItem));
    }, 500));
  },

  // --- ADMIN API ---
  admin: {
    getDashboardStats: async (): Promise<{ totalUsers: number, codesUsed: number, codesUnused: number }> => {
        return new Promise(resolve => setTimeout(() => {
            const allCodes = Object.values(MOCK_REG_CODES);
            const codesUsed = allCodes.filter(c => c.used).length;
            resolve({
                totalUsers: codesUsed,
                codesUsed,
                codesUnused: allCodes.length - codesUsed,
            });
        }, 300));
    },
    getCodes: async (): Promise<typeof MOCK_REG_CODES> => {
        return new Promise(resolve => setTimeout(() => resolve(deepClone(MOCK_REG_CODES)), 300));
    },
    addCodes: async (department: Department, count: number): Promise<{ success: boolean; }> => {
        return new Promise(resolve => {
            setTimeout(() => {
                const prefix = department === Department.Natural ? 'NAT' : 'SOC';
                for(let i = 0; i < count; i++) {
                    const newCode = `REM-2024-${prefix}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
                    MOCK_REG_CODES[newCode] = { used: false, deviceId: null, department };
                }
                resolve({ success: true });
            }, 300);
        });
    },
    deleteCode: async (code: string): Promise<{ success: boolean }> => {
        return new Promise(resolve => {
            setTimeout(() => {
                if (MOCK_REG_CODES[code]) {
                    delete MOCK_REG_CODES[code];
                    resolve({ success: true });
                } else {
                    resolve({ success: false });
                }
            }, 300);
        });
    },
    updateCode: async (oldCode: string, newCode: string, newDepartment: Department): Promise<{ success: boolean }> => {
        return new Promise(resolve => {
            setTimeout(() => {
                const data = MOCK_REG_CODES[oldCode];
                if (!data) {
                    resolve({ success: false });
                    return;
                }

                const updatedData = {
                    ...data,
                    department: newDepartment
                };
                
                if (oldCode !== newCode) {
                    delete MOCK_REG_CODES[oldCode];
                }
                
                MOCK_REG_CODES[newCode] = updatedData;

                resolve({ success: true });
            }, 300);
        });
    },
    getAllSubjects: async (): Promise<Subject[]> => {
        return new Promise(resolve => setTimeout(() => resolve(deepClone(MOCK_SUBJECTS)), 300));
    },
    updateSubject: async (updatedSubject: Subject): Promise<{ success: boolean }> => {
        return new Promise(resolve => {
            setTimeout(() => {
                const index = findSubjectIndex(updatedSubject.id);
                if (index !== -1) {
                    MOCK_SUBJECTS[index] = deepClone(updatedSubject);
                    resolve({ success: true });
                } else {
                    resolve({ success: false });
                }
            }, 500);
        });
    },
    addSubject: async(department: Department, name: string, iconName: string): Promise<{ success: boolean, newSubject: Subject }> => {
        return new Promise(resolve => {
            setTimeout(() => {
                const newSubject: Subject = {
                    id: `subject-${Date.now()}`,
                    name,
                    department,
                    iconName,
                    units: []
                };
                MOCK_SUBJECTS.push(newSubject);
                resolve({ success: true, newSubject: deepClone(newSubject) });
            }, 300);
        });
    },
    deleteSubject: async(subjectId: string): Promise<{ success: boolean }> => {
        return new Promise(resolve => {
            setTimeout(() => {
                const index = findSubjectIndex(subjectId);
                if (index !== -1) {
                    MOCK_SUBJECTS.splice(index, 1);
                    resolve({ success: true });
                } else {
                    resolve({ success: false });
                }
            }, 300);
        });
    },
    getAppSettings: async (): Promise<AppSettings> => {
        return new Promise(resolve => setTimeout(() => resolve(deepClone(MOCK_APP_SETTINGS)), 300));
    },
    updateAppSettings: async(newSettings: AppSettings): Promise<{success: boolean}> => {
        return new Promise(resolve => setTimeout(() => {
            MOCK_APP_SETTINGS = deepClone(newSettings);
            resolve({success: true});
        }, 300));
    }
  }
};