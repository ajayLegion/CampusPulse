import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  onAuthStateChanged
} from 'firebase/auth';
import type { Auth } from 'firebase/auth';
import { getApps } from 'firebase/app';

export interface AdminUser {
  email: string;
  role: 'admin';
}

const LOCAL_ADMIN_EMAIL = 'admin@campuspulse.edu';
const LOCAL_ADMIN_PASSWORD = 'admin123'; // Standard mock credentials for review

let authInstance: Auth | undefined;

const hasFirebase = getApps().length > 0;
if (hasFirebase) {
  try {
    authInstance = getAuth();
  } catch (e) {
    console.error('Firebase Auth failed to initialize:', e);
  }
}

export const authService = {
  isFirebaseEnabled: () => !!authInstance,

  signIn: async (email: string, password: string): Promise<AdminUser> => {
    if (authInstance) {
      const userCredential = await signInWithEmailAndPassword(authInstance, email, password);
      return {
        email: userCredential.user.email || email,
        role: 'admin'
      };
    } else {
      // Mock validation
      if (email.trim().toLowerCase() === LOCAL_ADMIN_EMAIL && password === LOCAL_ADMIN_PASSWORD) {
        const user: AdminUser = { email: LOCAL_ADMIN_EMAIL, role: 'admin' };
        localStorage.setItem('cp_admin_user', JSON.stringify(user));
        return user;
      } else {
        throw new Error('Invalid email or password. Hint: Use admin@campuspulse.edu / admin123');
      }
    }
  },

  signOut: async (): Promise<void> => {
    if (authInstance) {
      await firebaseSignOut(authInstance);
    } else {
      localStorage.removeItem('cp_admin_user');
    }
  },

  getCurrentUser: (): AdminUser | null => {
    if (authInstance) {
      const fbUser = authInstance.currentUser;
      if (fbUser) return { email: fbUser.email || '', role: 'admin' };
      return null;
    } else {
      const saved = localStorage.getItem('cp_admin_user');
      return saved ? JSON.parse(saved) : null;
    }
  },

  subscribeToAuthState: (callback: (user: AdminUser | null) => void): (() => void) => {
    if (authInstance) {
      return onAuthStateChanged(authInstance, (fbUser) => {
        if (fbUser) {
          callback({ email: fbUser.email || '', role: 'admin' });
        } else {
          callback(null);
        }
      });
    } else {
      // Periodic check for local storage changes
      const checkAuth = () => {
        const user = authService.getCurrentUser();
        callback(user);
      };
      
      checkAuth();
      const interval = setInterval(checkAuth, 1000);
      return () => clearInterval(interval);
    }
  }
};
