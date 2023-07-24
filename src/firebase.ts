import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { getMessaging, getToken, onMessage } from 'firebase/messaging';

const FIREBASE_CONFIG = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
}

const firebaseApp = initializeApp(FIREBASE_CONFIG)

const auth = getAuth(firebaseApp)
const firestore = getFirestore(firebaseApp);
const functions = getFunctions(firebaseApp);
const messaging = getMessaging(firebaseApp);

export { auth, firestore, functions, messaging }; 

// getToken(messaging, {
//   vapidKey: process.env.REACT_APP_PUBLIC_FCM_KEY
// }).then(currentToken => {
//   if (currentToken)
//     console.log(currentToken);
//   else
//     console.error("Current token is null")
//   onMessage(messaging, payload => {
//     console.log(payload);
//   })
// }).catch(err => {
//   console.error("Error occurred whilst retrieving current token!")
// })
