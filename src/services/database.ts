import { initializeApp, getApps } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  updateDoc, 
  doc, 
  query, 
  where
} from 'firebase/firestore';
import type { Firestore } from 'firebase/firestore';

// Types
export interface Faculty {
  id: string;
  name: string;
}

export interface Subject {
  id: string;
  name: string;
}

export interface SemesterData {
  faculties: Faculty[];
  subjects: Subject[];
}

export interface FeedbackSubmission {
  id: string;
  semester: '2A' | '4A' | '6A';
  faculty: string;
  subject: string;
  rating: number;
  comment: string;
  timestamp: string;
}

export interface Complaint {
  id: string;
  category: 'Academic' | 'Infrastructure' | 'Faculty Concern' | 'Lab Equipment' | 'Suggestion' | 'Other';
  description: string;
  status: 'Pending' | 'Reviewed' | 'Resolved';
  timestamp: string;
}

export type QuestionType = 'text' | 'rating' | 'multiple-choice' | 'yes-no';

export interface CustomQuestion {
  id: string;
  type: QuestionType;
  questionText: string;
  options?: string[]; // For multiple choice
}

export interface Event {
  id: string;
  code: string;
  name: string;
  description: string;
  date: string;
  questions: CustomQuestion[];
  timestamp: string;
}

export interface EventResponse {
  id: string;
  eventCode: string;
  answers: Record<string, any>;
  timestamp: string;
}

// ----------------------------------------------------
// DEFAULT ACADEMIC DATA
// ----------------------------------------------------
export const SEMESTER_RECORDS: Record<'2A' | '4A' | '6A', SemesterData> = {
  '2A': {
    faculties: [
      { id: 'f21', name: 'Dr. Ramesh Kumar' },
      { id: 'f22', name: 'Prof. Sarah D\'Souza' },
      { id: 'f23', name: 'Dr. Ananya Rao' },
      { id: 'f24', name: 'Prof. Manoj Patil' }
    ],
    subjects: [
      { id: 's21', name: 'Data Structures & Algorithms (DSA)' },
      { id: 's22', name: 'Discrete Mathematical Structures (DMS)' },
      { id: 's23', name: 'Digital Electronics (DE)' },
      { id: 's24', name: 'Computer Organization & Architecture (COA)' }
    ]
  },
  '4A': {
    faculties: [
      { id: 'f41', name: 'Dr. Vikram Seth' },
      { id: 'f42', name: 'Dr. Priya Sharma' },
      { id: 'f43', name: 'Prof. Amit Verma' },
      { id: 'f44', name: 'Dr. Helen Carter' }
    ],
    subjects: [
      { id: 's41', name: 'Database Management Systems (DBMS)' },
      { id: 's42', name: 'Operating Systems (OS)' },
      { id: 's43', name: 'Design and Analysis of Algorithms (DAA)' },
      { id: 's44', name: 'Software Engineering (SE)' }
    ]
  },
  '6A': {
    faculties: [
      { id: 'f61', name: 'Dr. Robert D\'Costa' },
      { id: 'f62', name: 'Prof. Sneha Deshmukh' },
      { id: 'f63', name: 'Dr. Rajesh Nair' },
      { id: 'f64', name: 'Prof. Linda Vance' }
    ],
    subjects: [
      { id: 's61', name: 'Machine Learning & AI' },
      { id: 's62', name: 'Computer Networks (CN)' },
      { id: 's63', name: 'Compiler Design (CD)' },
      { id: 's64', name: 'Cloud Computing & DevOps' }
    ]
  }
};

// ----------------------------------------------------
// INITIAL PRE-POPULATED DATA FOR PREMIUM PRESENTATION
// ----------------------------------------------------
const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: 'comp-101',
    category: 'Infrastructure',
    description: 'The air conditioning in Seminar Hall C is not working since Monday, making it extremely hot during afternoon lectures.',
    status: 'Pending',
    timestamp: new Date(Date.now() - 3600000 * 24 * 3).toISOString() // 3 days ago
  },
  {
    id: 'comp-102',
    category: 'Lab Equipment',
    description: 'System number 14 in CSE Lab 3 has a faulty RAM and keeps rebooting. The keyboard is also missing the shift key.',
    status: 'Reviewed',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
  },
  {
    id: 'comp-103',
    category: 'Academic',
    description: 'The laboratory schedule overlaps with our internal tests on Thursdays. Please reschedule Lab Batch B2.',
    status: 'Resolved',
    timestamp: new Date(Date.now() - 3600000 * 48).toISOString() // 2 days ago
  },
  {
    id: 'comp-104',
    category: 'Faculty Concern',
    description: 'Assignments are being marked without grading rubrics. We need feedback on where we lost points.',
    status: 'Pending',
    timestamp: new Date(Date.now() - 3600000 * 12).toISOString() // 12 hours ago
  },
  {
    id: 'comp-105',
    category: 'Suggestion',
    description: 'Please increase library hours during examination week. Keeping it open until 10 PM would be highly beneficial.',
    status: 'Resolved',
    timestamp: new Date(Date.now() - 3600000 * 24 * 5).toISOString() // 5 days ago
  }
];

const INITIAL_FEEDBACK: FeedbackSubmission[] = [
  {
    id: 'fb-201',
    semester: '6A',
    faculty: 'Dr. Robert D\'Costa',
    subject: 'Machine Learning & AI',
    rating: 5,
    comment: 'Amazing lectures, highly interactive and covers deep practical implementation details. The coding labs are very helpful!',
    timestamp: new Date(Date.now() - 3600000 * 15).toISOString()
  },
  {
    id: 'fb-202',
    semester: '6A',
    faculty: 'Prof. Sneha Deshmukh',
    subject: 'Computer Networks (CN)',
    rating: 4,
    comment: 'Covers subjects very well, but sometimes the speed is a bit fast. Visualizing networking concepts is great.',
    timestamp: new Date(Date.now() - 3600000 * 26).toISOString()
  },
  {
    id: 'fb-203',
    semester: '4A',
    faculty: 'Dr. Vikram Seth',
    subject: 'Database Management Systems (DBMS)',
    rating: 5,
    comment: 'Superb explanations of SQL joins and database normalization. The project was very challenging but taught us a lot.',
    timestamp: new Date(Date.now() - 3600000 * 50).toISOString()
  },
  {
    id: 'fb-204',
    semester: '4A',
    faculty: 'Dr. Priya Sharma',
    subject: 'Operating Systems (OS)',
    rating: 2,
    comment: 'The slides contain too much text and the scheduling algorithms were explained too briefly. Needs more practice examples.',
    timestamp: new Date(Date.now() - 3600000 * 60).toISOString()
  },
  {
    id: 'fb-205',
    semester: '2A',
    faculty: 'Dr. Ramesh Kumar',
    subject: 'Data Structures & Algorithms (DSA)',
    rating: 4,
    comment: 'Solid teaching. Explain trees and graph algorithms with drawings, which makes it easy to understand structures.',
    timestamp: new Date(Date.now() - 3600000 * 75).toISOString()
  },
  {
    id: 'fb-206',
    semester: '6A',
    faculty: 'Dr. Robert D\'Costa',
    subject: 'Machine Learning & AI',
    rating: 2,
    comment: 'Too fast! The math equations for backpropagation were not explained properly. Lab questions are extremely hard.',
    timestamp: new Date(Date.now() - 3600000 * 8).toISOString()
  },
  {
    id: 'fb-207',
    semester: '6A',
    faculty: 'Dr. Robert D\'Costa',
    subject: 'Machine Learning & AI',
    rating: 4,
    comment: 'Really good assignments. Enjoyed building the neural net from scratch. Dr. Robert explains complex things quite well.',
    timestamp: new Date(Date.now() - 3600000 * 4).toISOString()
  }
];

const INITIAL_EVENTS: Event[] = [
  {
    id: 'evt-301',
    code: 'TECH26',
    name: 'National Tech Fest 2026',
    description: 'Feedback form for hackathons, workshops, and robotic arenas.',
    date: '2026-05-20',
    questions: [
      { id: 'q1', type: 'rating', questionText: 'How would you rate the overall organization of Tech Fest?' },
      { id: 'q2', type: 'multiple-choice', questionText: 'Which event did you participate in?', options: ['Hackathon', 'Robot Wars', 'Coding Battle', 'IoT Workshop'] },
      { id: 'q3', type: 'yes-no', questionText: 'Were the mentors and food arrangements satisfactory?' },
      { id: 'q4', type: 'text', questionText: 'Provide suggestions for next year\'s Tech Fest.' }
    ],
    timestamp: new Date(Date.now() - 3600000 * 24 * 10).toISOString()
  },
  {
    id: 'evt-302',
    code: 'AITALK',
    name: 'Guest Lecture on Generative AI',
    description: 'Session feedback for the presentation by visiting scientist Dr. Alan Turing.',
    date: '2026-06-01',
    questions: [
      { id: 'q1', type: 'rating', questionText: 'Rate the relevance and quality of the speaker\'s topic.' },
      { id: 'q2', type: 'yes-no', questionText: 'Did the lecture cover practical use-cases?' },
      { id: 'q3', type: 'text', questionText: 'What was your primary learning outcome?' }
    ],
    timestamp: new Date(Date.now() - 3600000 * 24 * 3).toISOString()
  }
];

const INITIAL_EVENT_RESPONSES: EventResponse[] = [
  {
    id: 'resp-1',
    eventCode: 'TECH26',
    answers: {
      'q1': 5,
      'q2': 'Hackathon',
      'q3': 'yes',
      'q4': 'More charging ports and faster wifi inside the main hall would help.'
    },
    timestamp: new Date(Date.now() - 3600000 * 24 * 9).toISOString()
  },
  {
    id: 'resp-2',
    eventCode: 'TECH26',
    answers: {
      'q1': 4,
      'q2': 'IoT Workshop',
      'q3': 'yes',
      'q4': 'Overall excellent, but need more hands-on hardware kits.'
    },
    timestamp: new Date(Date.now() - 3600000 * 24 * 8).toISOString()
  },
  {
    id: 'resp-3',
    eventCode: 'AITALK',
    answers: {
      'q1': 5,
      'q2': 'yes',
      'q3': 'Learned how fine-tuning models actually work under the hood.'
    },
    timestamp: new Date(Date.now() - 3600000 * 24 * 2).toISOString()
  }
];

// Initialize Firebase configuration if provided
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const isFirebaseConfigured = !!(
  firebaseConfig.apiKey && 
  firebaseConfig.projectId
);

let firebaseApp;
let firestoreDb: Firestore | undefined;

if (isFirebaseConfigured) {
  try {
    firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    firestoreDb = getFirestore(firebaseApp);
    console.log('Firebase Firestore Initialized Successfully!');
  } catch (error) {
    console.error('Failed to initialize Firebase, falling back to LocalStorage:', error);
  }
} else {
  console.log('No Firebase config found. Using Premium LocalStorage DB fallback.');
}

// ----------------------------------------------------
// LOCALSTORAGE DB HELPERS
// ----------------------------------------------------
const getLocalStorageData = <T>(key: string, initialData: T[]): T[] => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initialData));
    return initialData;
  }
  return JSON.parse(data);
};

const setLocalStorageData = <T>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

// ----------------------------------------------------
// DATABASE CONTROLLER (Unified API)
// ----------------------------------------------------
export const dbService = {
  isFirebaseEnabled: () => !!firestoreDb,

  // 1. Semester Feedback
  submitFeedback: async (semester: '2A' | '4A' | '6A', faculty: string, subject: string, rating: number, comment: string): Promise<void> => {
    const feedbackData = {
      semester,
      faculty,
      subject,
      rating,
      comment,
      timestamp: new Date().toISOString()
    };

    if (firestoreDb) {
      await addDoc(collection(firestoreDb, 'semester_feedback'), feedbackData);
    } else {
      const data = getLocalStorageData<FeedbackSubmission>('cp_feedback', INITIAL_FEEDBACK);
      const newFeedback: FeedbackSubmission = {
        id: 'fb-' + Math.random().toString(36).substring(2, 9),
        ...feedbackData
      };
      data.push(newFeedback);
      setLocalStorageData('cp_feedback', data);
    }
  },

  getAllFeedback: async (): Promise<FeedbackSubmission[]> => {
    if (firestoreDb) {
      const snapshot = await getDocs(collection(firestoreDb, 'semester_feedback'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FeedbackSubmission));
    } else {
      return getLocalStorageData<FeedbackSubmission>('cp_feedback', INITIAL_FEEDBACK);
    }
  },

  // 2. Anonymous Grievances / Complaints
  submitComplaint: async (category: string, description: string): Promise<void> => {
    const complaintData = {
      category,
      description,
      status: 'Pending',
      timestamp: new Date().toISOString()
    };

    if (firestoreDb) {
      await addDoc(collection(firestoreDb, 'complaints'), complaintData);
    } else {
      const data = getLocalStorageData<Complaint>('cp_complaints', INITIAL_COMPLAINTS);
      const newComplaint: Complaint = {
        id: 'comp-' + Math.random().toString(36).substring(2, 9),
        ...complaintData as Omit<Complaint, 'id'>
      };
      data.push(newComplaint);
      setLocalStorageData('cp_complaints', data);
    }
  },

  getComplaints: async (): Promise<Complaint[]> => {
    if (firestoreDb) {
      const snapshot = await getDocs(collection(firestoreDb, 'complaints'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Complaint));
    } else {
      return getLocalStorageData<Complaint>('cp_complaints', INITIAL_COMPLAINTS);
    }
  },

  updateComplaintStatus: async (id: string, status: 'Pending' | 'Reviewed' | 'Resolved'): Promise<void> => {
    if (firestoreDb) {
      const ref = doc(firestoreDb, 'complaints', id);
      await updateDoc(ref, { status });
    } else {
      const data = getLocalStorageData<Complaint>('cp_complaints', INITIAL_COMPLAINTS);
      const index = data.findIndex(c => c.id === id);
      if (index !== -1) {
        data[index].status = status;
        setLocalStorageData('cp_complaints', data);
      }
    }
  },

  // 3. Events Feedback Module
  createEvent: async (name: string, description: string, date: string, questions: CustomQuestion[]): Promise<string> => {
    // Generate a unique, short code (6 letters uppercase)
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const eventData = {
      code,
      name,
      description,
      date,
      questions,
      timestamp: new Date().toISOString()
    };

    if (firestoreDb) {
      await addDoc(collection(firestoreDb, 'events'), eventData);
    } else {
      const data = getLocalStorageData<Event>('cp_events', INITIAL_EVENTS);
      const newEvent: Event = {
        id: 'evt-' + Math.random().toString(36).substring(2, 9),
        ...eventData
      };
      data.push(newEvent);
      setLocalStorageData('cp_events', data);
    }
    return code;
  },

  getEvents: async (): Promise<Event[]> => {
    if (firestoreDb) {
      const snapshot = await getDocs(collection(firestoreDb, 'events'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Event));
    } else {
      return getLocalStorageData<Event>('cp_events', INITIAL_EVENTS);
    }
  },

  getEventByCode: async (code: string): Promise<Event | null> => {
    const uppercaseCode = code.trim().toUpperCase();
    if (firestoreDb) {
      const q = query(collection(firestoreDb, 'events'), where('code', '==', uppercaseCode));
      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;
      const d = snapshot.docs[0];
      return { id: d.id, ...d.data() } as Event;
    } else {
      const data = getLocalStorageData<Event>('cp_events', INITIAL_EVENTS);
      const event = data.find(e => e.code === uppercaseCode);
      return event || null;
    }
  },

  submitEventFeedback: async (eventCode: string, answers: Record<string, any>): Promise<void> => {
    const feedbackData = {
      eventCode: eventCode.trim().toUpperCase(),
      answers,
      timestamp: new Date().toISOString()
    };

    if (firestoreDb) {
      await addDoc(collection(firestoreDb, 'event_responses'), feedbackData);
    } else {
      const data = getLocalStorageData<EventResponse>('cp_event_responses', INITIAL_EVENT_RESPONSES);
      const newResponse: EventResponse = {
        id: 'resp-' + Math.random().toString(36).substring(2, 9),
        ...feedbackData
      };
      data.push(newResponse);
      setLocalStorageData('cp_event_responses', data);
    }
  },

  getEventResponses: async (eventCode: string): Promise<EventResponse[]> => {
    const uppercaseCode = eventCode.trim().toUpperCase();
    if (firestoreDb) {
      const q = query(collection(firestoreDb, 'event_responses'), where('eventCode', '==', uppercaseCode));
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as EventResponse));
    } else {
      const data = getLocalStorageData<EventResponse>('cp_event_responses', INITIAL_EVENT_RESPONSES);
      return data.filter(r => r.eventCode === uppercaseCode);
    }
  },

  getAllEventResponses: async (): Promise<EventResponse[]> => {
    if (firestoreDb) {
      const snapshot = await getDocs(collection(firestoreDb, 'event_responses'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as EventResponse));
    } else {
      return getLocalStorageData<EventResponse>('cp_event_responses', INITIAL_EVENT_RESPONSES);
    }
  },

  // Reset LocalStorage DB to Defaults
  resetToDefaults: () => {
    localStorage.removeItem('cp_feedback');
    localStorage.removeItem('cp_complaints');
    localStorage.removeItem('cp_events');
    localStorage.removeItem('cp_event_responses');
    window.location.reload();
  }
};
