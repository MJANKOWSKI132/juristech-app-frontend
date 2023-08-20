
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
import { addDoc, doc, getDocs, limit, query, updateDoc, where, collection, orderBy } from 'firebase/firestore';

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

  function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  useEffect(() => {
    //function that firebase notifies you if a user is set
    const unsubscribe = auth.onAuthStateChanged(async user => {
      if (!!user) {
        console.log('user: ', user);
        setUser(user)
      } else {
        const fp = await FingerprintJS.load();
        const result = await fp.get();

        const anonymousUserCredential = await signInAnonymously(auth);
        await updateProfile(anonymousUserCredential.user, {
          displayName: result.visitorId
        })
        await getIdToken(anonymousUserCredential.user, true)
        await reload(anonymousUserCredential.user);
        setUser(anonymousUserCredential.user)

        const q = query(
          collection(firestore, 'USERS'),
          where('userId', '==', result.visitorId),
          limit(1)
        )
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
          await addDoc(collection(firestore, 'USERS'), {
            deviceFingerprintId: result.visitorId,
            userId: anonymousUserCredential.user.displayName,
            isAnonymous: true
          })
        } else {
          const docRef = querySnapshot.docs[0];
          const docData = docRef.data();
          if (docData.userId !== anonymousUserCredential.user.displayName) {
            const docToUpdateRef = doc(firestore, 'USERS', docRef.id)
            await updateDoc(docToUpdateRef, {
              deviceFingerprintId: result.visitorId,
              userId: anonymousUserCredential.user.displayName,
              isAnonymous: true
            })
          }
        }
      }
      if (initialising) {
        while (!auth.currentUser?.displayName) {
          await sleep(2000);
        }
        setInitialising(false);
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
    forgotPassword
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