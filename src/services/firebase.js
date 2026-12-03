import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyBhM9Ks9WVo3P7gzWH4lXIytNgi_-zutrQ',
  authDomain: 'friendcheck-9af02.firebaseapp.com',
  projectId: 'friendcheck-9af02',
  storageBucket: 'friendcheck-9af02.firebasestorage.app',
  messagingSenderId: '665667279662',
  appId: '1:665667279662:web:da2e2e221f1b8d0a2ab8bf',
  measurementId: 'G-200YJKVSQS',
}

export const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
