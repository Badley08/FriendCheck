import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  GoogleAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import { auth, db } from './firebase'
import { deleteOwnedQuizzes, deleteUserReports } from './quizzes'

const googleProvider = new GoogleAuthProvider()
googleProvider.setCustomParameters({ prompt: 'select_account' })

export const observeAuth = (callback) => onAuthStateChanged(auth, callback)

export const signIn = (email, password) =>
  signInWithEmailAndPassword(auth, email.trim(), password)

export const register = (email, password) =>
  createUserWithEmailAndPassword(auth, email.trim(), password)

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider)

export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim())

export const logOut = () => signOut(auth)

export async function saveProfile(user, profile) {
  await updateProfile(user, { displayName: profile.nickname })
  await setDoc(doc(db, 'users', user.uid), {
    nickname: profile.nickname.trim(),
    gender: profile.gender,
    avatar: profile.avatar,
    avatarStyle: profile.avatarStyle,
    acceptedTermsAt: serverTimestamp(),
    termsVersion: '1.0',
    privacyVersion: '1.0',
    analyticsConsent: profile.analyticsConsent === true,
    isBanned: false,
  })
}

export async function updateUserProfile(uid, fields) {
  await updateDoc(doc(db, 'users', uid), fields)
}

export async function loadProfile(uid) {
  const snapshot = await getDoc(doc(db, 'users', uid))
  return snapshot.exists() ? snapshot.data() : null
}

export async function checkAdminAccess() {
  try {
    await getDoc(doc(db, 'adminAccess', 'probe'))
    return true
  } catch (error) {
    if (error.code === 'permission-denied') return false
    throw error
  }
}

export async function deleteAccount(user, password) {
  const usesPassword = user.providerData.some((provider) => provider.providerId === 'password')
  if (usesPassword) {
    if (!password) throw new Error('A password is required to confirm account deletion')
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password))
  } else if (user.providerData.some((provider) => provider.providerId === 'google.com')) {
    await reauthenticateWithPopup(user, googleProvider)
  }
  await deleteOwnedQuizzes(user.uid)
  await deleteUserReports(user.uid)
  await deleteDoc(doc(db, 'users', user.uid))
  await user.delete()
}
