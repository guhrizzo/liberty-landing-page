// Escolhe o backend: Firebase quando as variáveis VITE_FIREBASE_* estão definidas
// (veja .env.example); caso contrário, usa o modo demonstração com dados fictícios.
import * as demo from './demoApi';
import * as firebase from './firebaseApi';

const usaFirebase = Boolean(import.meta.env.VITE_FIREBASE_API_KEY);
const impl = usaFirebase ? firebase : demo;

export const { signIn, signInWithGoogle, signOut, onAuthChange, resetPassword, getFinanciamento, IS_DEMO, DEMO_HINT } = impl;
