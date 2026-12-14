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
import { PortalError, traduzErro } from './errors';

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

const traduz = traduzErro;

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
    let snap;
    try {
        snap = await getDoc(doc(svc().db, 'financiamentos', userId));
    } catch (e) {
        throw traduz(e);
    }
    if (!snap.exists()) {
        throw new PortalError(
            'Nenhum veículo encontrado para esta conta.',
            'Você entrou com sucesso, mas esta conta ainda não está vinculada a um financiamento. Isso acontece quando o e-mail usado no login é diferente do e-mail cadastrado na Liberty Car, ou quando o cadastro ainda não foi concluído.',
            'Saia e entre com o mesmo e-mail que você informou à Liberty Car. Se o problema continuar, fale com a Liberty Car pelo WhatsApp.',
            'sem-financiamento',
        );
    }
    return snap.data();
}

export const IS_DEMO = false;
export const DEMO_HINT = null;
