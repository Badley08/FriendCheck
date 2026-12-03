import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from './firebase'

const quizCollection = collection(db, 'quizzes')
const quizIdAlphabet = '23456789abcdefghjkmnpqrstvwxyz'

function createReadableQuizId() {
  const id = []
  while (id.length < 8) {
    const bytes = crypto.getRandomValues(new Uint8Array(16))
    for (const byte of bytes) {
      if (byte < 240) id.push(quizIdAlphabet[byte % quizIdAlphabet.length])
      if (id.length === 8) break
    }
  }
  return id.join('')
}

export async function createQuiz(ownerId, title, description, questions) {
  const cleanedQuestions = questions.map((question) => {
    const options = question.options.map((option) => option.trim()).filter(Boolean)
    return {
      prompt: question.prompt.trim(),
      options,
      correctIndex: question.options
        .slice(0, question.correctIndex)
        .filter((option) => option.trim())
        .length,
    }
  })
  const publicQuestions = cleanedQuestions.map(({ prompt, options }) => ({ prompt, options }))
  const answerKey = cleanedQuestions.map((question) => question.correctIndex)
  const quizRef = doc(db, 'quizzes', createReadableQuizId())
  const batch = writeBatch(db)
  batch.set(quizRef, {
    ownerId,
    title: title.trim(),
    description: description.trim(),
    questions: publicQuestions,
    status: 'open',
    createdAt: serverTimestamp(),
  })
  batch.set(doc(db, 'quizzes', quizRef.id, 'answerKeys', 'private'), {
    answers: answerKey,
    createdAt: serverTimestamp(),
  })
  await batch.commit()
  return quizRef.id
}

export function watchMyQuizzes(ownerId, callback, onError) {
  const owned = query(quizCollection, where('ownerId', '==', ownerId))
  return onSnapshot(
    owned,
    (snapshot) => {
      const quizzes = snapshot.docs
        .map((item) => ({ id: item.id, ...item.data() }))
        .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
      callback(quizzes)
    },
    onError,
  )
}

export async function getQuiz(quizId) {
  const snapshot = await getDoc(doc(db, 'quizzes', quizId))
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}

export async function submitResponse(quizId, nickname, answers) {
  await addDoc(collection(db, 'quizzes', quizId, 'responses'), {
    nickname: nickname.trim(),
    answers,
    createdAt: serverTimestamp(),
  })
}

export async function loadAnswerKey(quizId) {
  const snapshot = await getDoc(doc(db, 'quizzes', quizId, 'answerKeys', 'private'))
  if (!snapshot.exists()) throw new Error('Answer key unavailable')
  return snapshot.data().answers
}

export function watchResponses(quizId, callback, onError) {
  return onSnapshot(
    collection(db, 'quizzes', quizId, 'responses'),
    (snapshot) => callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
    onError,
  )
}

async function deleteCollectionDocuments(path) {
  const snapshot = await getDocs(collection(db, path))
  for (let offset = 0; offset < snapshot.docs.length; offset += 400) {
    const batch = writeBatch(db)
    snapshot.docs.slice(offset, offset + 400).forEach((item) => batch.delete(item.ref))
    await batch.commit()
  }
}

export async function deleteQuiz(quizId) {
  const quiz = await getQuiz(quizId)
  if (quiz?.status === 'open') {
    await updateDoc(doc(db, 'quizzes', quizId), { status: 'closed' })
  }
  await deleteCollectionDocuments(`quizzes/${quizId}/responses`)
  await deleteCollectionDocuments(`quizzes/${quizId}/answerKeys`)
  await deleteDoc(doc(db, 'quizzes', quizId))
}

export async function deleteOwnedQuizzes(ownerId) {
  const snapshot = await getDocs(query(quizCollection, where('ownerId', '==', ownerId)))
  for (const quiz of snapshot.docs) await deleteQuiz(quiz.id)
}

export async function deleteUserReports(userId) {
  const snapshot = await getDocs(query(collection(db, 'reports'), where('reporterId', '==', userId)))
  for (let offset = 0; offset < snapshot.docs.length; offset += 400) {
    const batch = writeBatch(db)
    snapshot.docs.slice(offset, offset + 400).forEach((item) => batch.delete(item.ref))
    await batch.commit()
  }
}

export async function createReport(targetType, targetId, reason, reporterId) {
  await addDoc(collection(db, 'reports'), {
    targetType,
    targetId,
    reason: reason.trim(),
    reporterId,
    status: 'open',
    createdAt: serverTimestamp(),
  })
}

export function watchReports(callback, onError) {
  return onSnapshot(
    query(collection(db, 'reports'), where('status', '==', 'open')),
    (snapshot) => callback(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
    onError,
  )
}

export async function resolveReport(reportId) {
  await updateDoc(doc(db, 'reports', reportId), { status: 'reviewed' })
}

export async function listUsers() {
  const snapshot = await getDocs(collection(db, 'users'))
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
}

export async function setUserBanned(uid, isBanned) {
  await updateDoc(doc(db, 'users', uid), { isBanned })
}
