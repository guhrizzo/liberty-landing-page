import { initializeApp } from 'firebase/app';
import {
    GoogleAuthProvider,
    getAuth,
    onAuthStateChanged,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut as fbSignOut,
} from 'firebase/auth';
import { doc, getDoc, getFirestore } from 'firebase/firestore';

// Inicialização preguiçosa: só acontece se este backend for realmente usado.
let _svc;
function svc() {
    if (!_svc) {
        const app = initializeApp({
            apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
            authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
            projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
            appId: import.meta.env.VITE_FIREBASE_APP_ID,
        });
        _svc = { auth: getAuth(app), db: getFirestore(app) };
    }
    return _svc;
}

const toSession = (u) => (u ? { id: u.uid, nome: u.displayName || u.email.split('@')[0], email: u.email } : null);

const MENSAGENS = {
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/invalid-email': 'E-mail inválido.',
    'auth/user-disabled': 'Esta conta está desativada. Fale com a Liberty Car.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
    'auth/network-request-failed': 'Sem conexão. Verifique sua internet.',
    'auth/popup-closed-by-user': 'Login com o Google cancelado.',
    'auth/cancelled-popup-request': 'Login com o Google cancelado.',
    'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Libere pop-ups e tente de novo.',
    'auth/account-exists-with-different-credential': 'Já existe uma conta com este e-mail. Entre com e-mail e senha.',
};
const traduz = (e) => new Error(MENSAGENS[e.code] || 'Não foi possível concluir. Tente novamente.');

export async function signIn(email, senha) {
    try {
        const { user } = await signInWithEmailAndPassword(svc().auth, String(email).trim(), senha);
        return toSession(user);
    } catch (e) {
        throw traduz(e);
    }
}

export async function signInWithGoogle() {
    try {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: 'select_account' });
        const { user } = await signInWithPopup(svc().auth, provider);
        return toSession(user);
    } catch (e) {
        throw traduz(e);
    }
}

export async function signOut() {
    await fbSignOut(svc().auth);
}

export function onAuthChange(cb) {
    return onAuthStateChanged(svc().auth, (u) => cb(toSession(u)));
}

export async function resetPassword(email) {
    try {
        await sendPasswordResetEmail(svc().auth, String(email).trim());
    } catch (e) {
        // Não revela se o e-mail existe.
        if (e.code !== 'auth/user-not-found') throw traduz(e);
    }
}

export async function getFinanciamento(userId) {
    try {
        const snap = await getDoc(doc(svc().db, 'financiamentos', userId));
        if (!snap.exists()) throw new Error('Nenhum veículo encontrado para esta conta. Fale com a Liberty Car.');
        return snap.data();
    } catch (e) {
        if (e.code === 'permission-denied') throw new Error('Sem permissão para ver estes dados.');
        throw e;
    }
}

export const IS_DEMO = false;
export const DEMO_HINT = null;
