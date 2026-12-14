import { initializeApp } from 'firebase/app';
import { RecaptchaVerifier, getAuth, signInWithPhoneNumber, signOut } from 'firebase/auth';
import { PortalError } from './errors';

// Acesso do proprietário (quem vendeu o carro para a Liberty): CPF + celular + SMS.
// Usa o Firebase do sistema da Liberty (projeto grupo-liberty) só para enviar e conferir o SMS;
// os dados vêm da API do sistema, que confere CPF e celular no servidor.
const API = (import.meta.env.VITE_GRUPO_API_URL || '').replace(/\/$/, '');
const CONFIG = {
    apiKey: import.meta.env.VITE_GRUPO_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_GRUPO_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_GRUPO_FIREBASE_PROJECT_ID,
    appId: import.meta.env.VITE_GRUPO_FIREBASE_APP_ID,
};

export const PROPRIETARIO_DISPONIVEL = Boolean(API && CONFIG.apiKey && CONFIG.projectId);

let _auth;
function auth() {
    if (!_auth) _auth = getAuth(initializeApp(CONFIG, 'liberty-proprietario'));
    return _auth;
}

const indisponivel = () =>
    new PortalError(
        'Acesso do proprietário indisponível.',
        'Este ambiente ainda não está ligado ao sistema da Liberty.',
        'Fale com a Liberty Car pelo WhatsApp para acompanhar sua quitação.',
        'proprietario-nao-configurado',
    );

async function chamar(rota, corpo) {
    let resp;
    try {
        resp = await fetch(`${API}/api/proprietario/${rota}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(corpo),
        });
    } catch {
        throw new PortalError(
            'Não foi possível falar com a Liberty.',
            'A internet pode ter caído ou o sistema está fora do ar por um instante.',
            'Confira sua conexão e tente de novo em alguns instantes.',
            'rede',
        );
    }
    const dados = await resp.json().catch(() => ({}));
    if (resp.ok) return dados;
    throw new PortalError(
        dados.erro || 'Não foi possível concluir.',
        resp.status === 429 ? 'Houve muitas tentativas seguidas, por segurança.' : '',
        resp.status === 404 ? 'Use o CPF e o celular que a Liberty tem no seu cadastro, ou fale com a equipe.' : 'Tente novamente em instantes.',
        `http-${resp.status}`,
    );
}

const SMS = {
    'auth/invalid-verification-code': ['Código incorreto.', 'O código digitado não confere com o que enviamos por SMS.', 'Confira os 6 dígitos ou peça um novo código.'],
    'auth/code-expired': ['O código expirou.', 'Cada código vale por poucos minutos.', 'Volte e peça um novo SMS.'],
    'auth/too-many-requests': ['Muitos envios para este número.', 'Por segurança, o envio de SMS foi bloqueado por um tempo.', 'Aguarde alguns minutos e tente de novo.'],
    'auth/invalid-phone-number': ['Celular inválido.', 'O número não está no formato esperado.', 'Informe o DDD e o número, por exemplo (14) 99999-9999.'],
    'auth/captcha-check-failed': ['Não foi possível validar que você não é um robô.', 'A verificação de segurança falhou.', 'Recarregue a página e tente de novo.'],
    'auth/invalid-app-credential': ['Não foi possível validar que você não é um robô.', 'A verificação de segurança falhou.', 'Recarregue a página e tente de novo.'],
    'auth/unauthorized-domain': ['Este endereço ainda não foi liberado.', 'O domínio do site não está autorizado no sistema de SMS.', 'Fale com a Liberty Car para liberar o acesso.'],
    'auth/network-request-failed': ['Sem conexão.', 'Não foi possível chegar ao serviço de SMS.', 'Confira sua internet e tente de novo.'],
};

function erroSms(e) {
    if (e instanceof PortalError) return e;
    const [t, c, s] = SMS[e?.code] || [
        'Não foi possível enviar ou confirmar o SMS.',
        'O serviço de SMS não respondeu como esperado.',
        'Tente novamente em instantes.',
    ];
    return new PortalError(t, c, s, e?.code || 'sms');
}

// Passo 1: confere CPF + celular no sistema e envia o SMS.
let _recaptcha;
let _confirmacao;
export async function enviarCodigo(cpf, celular, alvo) {
    if (!PROPRIETARIO_DISPONIVEL) throw indisponivel();
    const { telefone } = await chamar('verificar', { cpf, celular });
    try {
        _recaptcha?.clear();
        const el = document.createElement('div');
        alvo.replaceChildren(el);
        _recaptcha = new RecaptchaVerifier(auth(), el, { size: 'invisible' });
        _confirmacao = await signInWithPhoneNumber(auth(), telefone, _recaptcha);
    } catch (e) {
        _recaptcha?.clear();
        _recaptcha = null;
        alvo.replaceChildren();
        throw erroSms(e);
    }
}

// Passo 2: confere o código e busca as quitações do proprietário.
export async function confirmarCodigo(cpf, codigo) {
    if (!_confirmacao) throw erroSms(null);
    try {
        const { user } = await _confirmacao.confirm(codigo);
        const idToken = await user.getIdToken();
        const { quitacoes } = await chamar('quitacoes', { cpf, idToken });
        _confirmacao = null;
        return quitacoes;
    } catch (e) {
        throw erroSms(e);
    } finally {
        // Nada fica logado neste navegador.
        if (!_confirmacao) signOut(auth()).catch(() => {});
    }
}
