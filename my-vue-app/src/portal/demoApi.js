// Camada de dados do painel do cliente.
//
// IMPORTANTE: esta é a implementação de DEMONSTRAÇÃO (dados fictícios, sessão no
// localStorage). Ela NÃO é segura para dados reais de clientes. Para produção,
// troque o conteúdo destas 4 funções por chamadas ao backend (ex.: Supabase,
// Firebase ou API própria) mantendo as mesmas assinaturas — o resto do painel
// não precisa mudar.
//
//   signIn(email, senha)  -> { id, nome, email }   (lança Error se inválido)
//   signOut()             -> void
//   onAuthChange(cb)      -> chama cb(usuário|null); retorna função de cancelar
//   getFinanciamento(id)  -> dados do veículo / quitação

import { PortalError } from './errors';

const SESSION_KEY = 'liberty:portal:session';
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const DEMO_USERS = [
    {
        id: 'demo-1',
        nome: 'Cliente Demonstração',
        email: 'demo@libertycar.com.br',
        senha: 'liberty123',
    },
];

const DEMO_FINANCIAMENTOS = {
    'demo-1': {
        contrato: 'LC-2026-004871',
        banco: 'Banco Exemplo S.A.',
        veiculo: { modelo: 'Honda Civic EXL 2.0', ano: '2021/2022', placa: 'ABC1D23', cor: 'Prata' },
        valorTotal: 68500,
        valorPago: 41100,
        parcelasTotal: 48,
        parcelasPagas: 29,
        valorParcela: 1427.08,
        proximoVencimento: '2026-12-20',
        // Etapas do processo de quitação conduzido pela Liberty Car
        etapas: [
            { titulo: 'Solicitação recebida', descricao: 'Seus dados e o contrato foram registrados.', data: '2026-10-02', status: 'concluida' },
            { titulo: 'Análise do contrato', descricao: 'Conferência de saldo devedor e condições com o banco.', data: '2026-10-09', status: 'concluida' },
            { titulo: 'Negociação da quitação', descricao: 'Negociamos o valor final junto à instituição financeira.', data: '2026-11-14', status: 'atual' },
            { titulo: 'Pagamento e baixa do gravame', descricao: 'Quitação junto ao banco e liberação do gravame.', data: null, status: 'pendente' },
            { titulo: 'Veículo livre', descricao: 'Documento sem restrições entregue a você.', data: null, status: 'pendente' },
        ],
        parcelas: [
            { n: 27, vencimento: '2026-10-20', valor: 1427.08, status: 'paga' },
            { n: 28, vencimento: '2026-11-20', valor: 1427.08, status: 'paga' },
            { n: 29, vencimento: '2026-12-20', valor: 1427.08, status: 'aberta' },
            { n: 30, vencimento: '2027-01-20', valor: 1427.08, status: 'futura' },
        ],
        documentos: [
            { nome: 'Contrato de financiamento', tipo: 'PDF' },
            { nome: 'Extrato de saldo devedor', tipo: 'PDF' },
        ],
    },
};

export async function signIn(email, senha) {
    await delay(600);
    const user = DEMO_USERS.find(
        (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.senha === senha,
    );
    if (!user) {
        throw new PortalError(
            'E-mail ou senha incorretos.',
            'Os dados informados não conferem com nenhuma conta cadastrada.',
            'Confira o e-mail e a senha. Se esqueceu a senha, use "Esqueci minha senha".',
            'auth/invalid-credential',
        );
    }
    const session = { id: user.id, nome: user.nome, email: user.email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
}

export async function signInWithGoogle() {
    // Demonstração: simula o Google entrando com a conta de demonstração.
    await delay(800);
    const user = DEMO_USERS[0];
    const session = { id: user.id, nome: user.nome, email: user.email };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
}

export async function signOut() {
    localStorage.removeItem(SESSION_KEY);
}

export function onAuthChange(cb) {
    try {
        cb(JSON.parse(localStorage.getItem(SESSION_KEY)));
    } catch {
        cb(null);
    }
    return () => {};
}

export async function resetPassword() {
    throw new PortalError(
        'Recuperação de senha indisponível.',
        'O modo demonstração não envia e-mails de redefinição.',
        'Use a conta de demonstração mostrada na tela de login.',
        'demo',
    );
}

export async function getFinanciamento(userId) {
    await delay(500);
    const data = DEMO_FINANCIAMENTOS[userId];
    if (!data) {
        throw new PortalError(
            'Nenhum veículo encontrado para esta conta.',
            'Esta conta ainda não está vinculada a um financiamento.',
            'Fale com a Liberty Car pelo WhatsApp.',
            'sem-financiamento',
        );
    }
    return data;
}

export const IS_DEMO = true;
export const DEMO_HINT = { email: DEMO_USERS[0].email, senha: DEMO_USERS[0].senha };
