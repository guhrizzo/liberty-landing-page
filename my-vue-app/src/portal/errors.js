// Erros do portal: sempre em português, com o que aconteceu, a causa provável
// e o que o cliente pode fazer. Nunca deixa uma mensagem técnica em inglês na tela.

export class PortalError extends Error {
    constructor(titulo, causa = '', solucao = '', codigo = '') {
        super(titulo);
        this.name = 'PortalError';
        this.causa = causa;
        this.solucao = solucao;
        this.codigo = codigo;
    }
}

const FALE_CONOSCO = 'Se o problema continuar, fale com a Liberty Car pelo WhatsApp.';

// Códigos do Firebase Auth e do Firestore -> [título, causa, solução]
const CATALOGO = {
    // ---- Login ----
    'auth/invalid-credential': [
        'E-mail ou senha incorretos.',
        'Os dados informados não conferem com nenhuma conta cadastrada.',
        'Confira se o e-mail está certo e se o Caps Lock está desligado. Se esqueceu a senha, use "Esqueci minha senha".',
    ],
    'auth/wrong-password': [
        'Senha incorreta.',
        'A senha não confere com a da conta deste e-mail.',
        'Digite a senha novamente ou use "Esqueci minha senha" para criar uma nova.',
    ],
    'auth/user-not-found': [
        'Conta não encontrada.',
        'Não existe cadastro com este e-mail.',
        'Verifique se digitou o e-mail certo. O cadastro é feito pela Liberty Car: se este é o seu primeiro acesso, fale conosco.',
    ],
    'auth/invalid-email': [
        'E-mail inválido.',
        'O endereço digitado não tem o formato de um e-mail (por exemplo, nome@email.com).',
        'Confira se não faltou o @ ou o domínio, e se não há espaços no texto.',
    ],
    'auth/missing-password': [
        'Digite a senha.',
        'O campo de senha está vazio.',
        'Preencha a senha e tente de novo.',
    ],
    'auth/user-disabled': [
        'Esta conta está desativada.',
        'O acesso desta conta foi bloqueado pela Liberty Car.',
        FALE_CONOSCO,
    ],
    'auth/too-many-requests': [
        'Muitas tentativas seguidas.',
        'Por segurança, o acesso foi bloqueado por alguns minutos depois de várias tentativas.',
        'Aguarde uns 15 minutos e tente de novo, ou use "Esqueci minha senha" para redefinir a senha.',
    ],
    'auth/network-request-failed': [
        'Sem conexão com a internet.',
        'O navegador não conseguiu falar com o servidor de login. Pode ser sua conexão, uma VPN ou um bloqueador de anúncios.',
        'Verifique sua internet, desative bloqueadores para este site e tente novamente.',
    ],
    'auth/popup-closed-by-user': [
        'Login com o Google cancelado.',
        'A janela do Google foi fechada antes de você concluir a escolha da conta.',
        'Clique em "Continuar com o Google" de novo e escolha uma conta na janela que abrir.',
    ],
    'auth/cancelled-popup-request': [
        'Login com o Google cancelado.',
        'Foi aberta mais de uma janela de login ao mesmo tempo.',
        'Feche as outras janelas do Google e clique de novo em "Continuar com o Google".',
    ],
    'auth/popup-blocked': [
        'O navegador bloqueou a janela do Google.',
        'O login com o Google abre uma janela separada (pop-up), e o navegador impediu que ela aparecesse.',
        'Permita pop-ups para este site (ícone na barra de endereço) e clique de novo.',
    ],
    'auth/account-exists-with-different-credential': [
        'Este e-mail já tem uma conta com outra forma de acesso.',
        'Você já se cadastrou com e-mail e senha, e não é possível entrar por outro método com a mesma conta.',
        'Use "Entrar com e-mail e senha". Se esqueceu a senha, use "Esqueci minha senha".',
    ],
    'auth/unauthorized-domain': [
        'Este site não está autorizado para o login com o Google.',
        'O endereço em que você está não consta na lista de domínios permitidos do sistema de login.',
        'Entre com e-mail e senha por enquanto e avise a Liberty Car para liberar o endereço.',
    ],
    'auth/operation-not-allowed': [
        'Esta forma de login não está ativada.',
        'O método escolhido ainda não foi habilitado no sistema.',
        'Use outra forma de entrar e avise a Liberty Car.',
    ],
    'auth/invalid-api-key': [
        'O sistema de login está mal configurado.',
        'A chave de acesso do site ao serviço de login é inválida ou está ausente.',
        'Este é um problema do site, não da sua conta. Avise a Liberty Car.',
    ],
    'auth/web-storage-unsupported': [
        'O navegador está impedindo o login.',
        'O armazenamento local está bloqueado (modo anônimo restrito ou cookies desativados).',
        'Ative os cookies para este site ou abra em uma janela normal.',
    ],
    'auth/requires-recent-login': [
        'Faça login de novo para continuar.',
        'Por segurança, esta ação exige que você tenha entrado há pouco tempo.',
        'Saia e entre novamente.',
    ],
    'auth/timeout': [
        'O login demorou demais.',
        'O servidor não respondeu a tempo. Costuma ser uma conexão lenta ou instável.',
        'Tente novamente em instantes.',
    ],
    'auth/internal-error': [
        'Erro interno no sistema de login.',
        'O serviço de login encontrou uma falha inesperada.',
        'Aguarde um pouco e tente novamente. ' + FALE_CONOSCO,
    ],

    // ---- Banco de dados (Firestore) ----
    unavailable: [
        'Não foi possível carregar seus dados.',
        'O navegador não conseguiu se conectar ao banco de dados. As causas mais comuns são: internet instável, bloqueador de anúncios ou extensão de privacidade, VPN/firewall, ou o serviço ainda não estar ativado no projeto.',
        'Verifique sua conexão, desative bloqueadores de anúncio para este site e recarregue a página. ' + FALE_CONOSCO,
    ],
    'permission-denied': [
        'Você não tem permissão para ver estes dados.',
        'A conta com que você entrou não está vinculada a nenhum financiamento. Isso acontece, por exemplo, ao entrar com um e-mail diferente do cadastrado na Liberty Car.',
        'Saia e entre com o mesmo e-mail que você informou à Liberty Car. ' + FALE_CONOSCO,
    ],
    unauthenticated: [
        'Sua sessão expirou.',
        'O sistema não reconheceu mais o seu login.',
        'Saia e entre novamente.',
    ],
    'deadline-exceeded': [
        'A busca dos seus dados demorou demais.',
        'O servidor não respondeu a tempo, geralmente por conexão lenta.',
        'Recarregue a página e tente de novo.',
    ],
    'resource-exhausted': [
        'O sistema está com muitos acessos agora.',
        'O limite de consultas do serviço foi atingido temporariamente.',
        'Aguarde alguns minutos e recarregue a página.',
    ],
    'failed-precondition': [
        'O banco de dados ainda não está pronto.',
        'O serviço de dados do site não terminou de ser configurado.',
        'Este é um problema do site, não da sua conta. Avise a Liberty Car.',
    ],
    cancelled: [
        'A operação foi cancelada.',
        'A consulta foi interrompida antes de terminar.',
        'Tente novamente.',
    ],
};

// Converte qualquer erro (do Firebase, de rede ou do próprio código) em PortalError.
export function traduzErro(e) {
    if (e instanceof PortalError) return e;

    const bruto = String(e?.code || '').replace(/^firestore\//, '');
    const achado = CATALOGO[bruto] || CATALOGO[e?.code];
    if (achado) return new PortalError(...achado, e?.code || bruto);

    // Firestore sem código (ex.: "client is offline")
    if (/offline|network|fetch/i.test(String(e?.message))) {
        return new PortalError(...CATALOGO.unavailable, 'offline');
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return new PortalError(...CATALOGO['auth/network-request-failed'], 'offline');
    }

    if (e) console.error('[portal] erro não mapeado:', e);
    return new PortalError(
        'Algo deu errado.',
        'Ocorreu um problema inesperado que não conseguimos identificar.',
        'Tente novamente. ' + FALE_CONOSCO,
        e?.code || 'desconhecido',
    );
}

// Normaliza o que a tela guarda no estado (texto simples ou erro) para exibir.
export function paraExibir(erro) {
    if (!erro) return null;
    if (typeof erro === 'string') return { titulo: erro, causa: '', solucao: '', codigo: '' };
    return { titulo: erro.message, causa: erro.causa || '', solucao: erro.solucao || '', codigo: erro.codigo || '' };
}
