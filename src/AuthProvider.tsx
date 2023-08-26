
import React, {
  ReactNode,
  useEffect,
  useState,
  useContext,
  createContext,
} from 'react'
import { auth, firestore } from './firebase'
import {
  Auth,
  UserCredential,
  User,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInAnonymously,
  updateProfile,
  reload,
  getIdToken
} from 'firebase/auth'
import * as FingerprintJS from '@fingerprintjs/fingerprintjs';
import { addDoc, doc, getDocs, limit, query, updateDoc, where, collection, orderBy, setDoc, getDoc, deleteDoc, and } from 'firebase/firestore';

export interface AuthProviderProps {
  children?: ReactNode
}

export interface UserContextState {
  isAuthenticated: boolean
  isLoading: boolean
  id?: string
}

export const UserStateContext = createContext<UserContextState>(
  {} as UserContextState,
)
export interface AuthContextModel {
  auth: Auth;
  user: User | null;
  signIn: (email: string, password: string) => Promise<UserCredential>;
  signUp: (email: string, password: string) => Promise<UserCredential>;
  sendPasswordResetEmail?: (email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
  signInWithGoogle: () => Promise<UserCredential>;
  initialising: boolean;
  forgotPassword: (email: string) => Promise<void>;
  setUser: (user: User | null) => void;
  setInitialising: (init: boolean) => void;
}

export const AuthContext = React.createContext<AuthContextModel>(
  {} as AuthContextModel,
)

export function useAuth(): AuthContextModel {
  return useContext(AuthContext)
}

export const AuthProvider = ({ children }: AuthProviderProps): JSX.Element => {
  const [user, setUser] = useState<User | null>(null)
  const [initialising, setInitialising] = useState(true);

  async function signUp(email: string, password: string): Promise<UserCredential> {
    const userCredentials = await createUserWithEmailAndPassword(auth, email, password)
    await sendEmailVerification(userCredentials.user, {
      url: 'http://localhost:3000/login',
      handleCodeInApp: true
    });
    return userCredentials;
  }

  async function signIn(email: string, password: string): Promise<UserCredential> {
    const userCredentials = await signInWithEmailAndPassword(auth, email, password);
    if (!userCredentials.user.emailVerified) {
      await signOutUser();
      throw new Error('Please verify your email first');
    }
    return userCredentials;
  }
  function resetPassword(email: string): Promise<void> {
    return sendPasswordResetEmail(auth, email)
  }
  function signOutUser(): Promise<void> {
    return signOut(auth);
  }

  function signInWithGoogle(): Promise<UserCredential> {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider)
  }

  function forgotPassword(email: string): Promise<void> {
    return sendPasswordResetEmail(auth, email, {
      url: 'http://localhost:3000/login',
      handleCodeInApp: true
    });
  }

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async user => {
      if (!user) {
        if (initialising)
          setInitialising(false);
        return;
      }
      if (!user.isAnonymous) {
        setUser(user);
        if (initialising)
          setInitialising(false);
      } else {
        try {
          const userDocRef = doc(firestore, 'USERS', user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            setUser(user);
            if (initialising)
              setInitialising(false);
          }
        } catch (error: any) {
          console.error(error);
        }
      }
    })
    return unsubscribe
  }, [])

  const values = {
    signUp,
    user,
    signIn,
    resetPassword,
    auth,
    signOutUser,
    signInWithGoogle,
    initialising,
    forgotPassword,
    setUser,
    setInitialising
  }
  return (
      <AuthContext.Provider 
        value={values}
      >
        {children}
      </AuthContext.Provider>
  );
}

export const useUserContext = (): UserContextState => {
  return useContext(UserStateContext)
}