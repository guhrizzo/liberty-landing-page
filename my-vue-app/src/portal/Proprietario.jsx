import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound, Lock, Mail, MessageCircle, Phone, ShieldCheck, UserRound } from 'lucide-react';
import Logo from '../assets/LOGO-VETORIZADA.png';
import CarBg from '../assets/PictureCarSnokeBlack.png';
import ErrorBox from './ErrorBox';
import { traduzErro } from './errors';
import { PortalError } from './errors';
import { confirmarCodigo, criarConta, enviarCodigo, entrar, redefinirSenha } from './proprietarioApi';
import './portal.css';

const soDigitos = (v) => v.replace(/\D/g, '');
const mascaraCpf = (v) =>
    soDigitos(v).slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
const mascaraCelular = (v) => {
    const d = soDigitos(v).slice(0, 11);
    if (d.length <= 2) return d;
    return `(${d.slice(0, 2)}) ${d.slice(2, d.length > 10 ? 7 : 6)}${d.length > (d.length > 10 ? 7 : 6) ? '-' + d.slice(d.length > 10 ? 7 : 6) : ''}`;
};
const data = (v) => {
    const d = new Date(v && v.length === 10 ? `${v}T12:00:00-03:00` : v);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
};

function ContratoPrestacao({ carregar }) {
    const [arquivo, setArquivo] = useState(null);
    const [ocupado, setOcupado] = useState(false);
    const [erro, setErro] = useState(false);
    const ativo = useRef(false);
    useEffect(() => {
        ativo.current = true;
        return () => { ativo.current = false; };
    }, []);
    useEffect(() => () => { if (arquivo) URL.revokeObjectURL(arquivo.url); }, [arquivo]);

    async function abrir() {
        setOcupado(true);
        setErro(false);
        try {
            const blob = await carregar();
            if (!blob.size || !['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(blob.type)) throw new Error();
            if (ativo.current) setArquivo({ url: URL.createObjectURL(blob), pdf: blob.type === 'application/pdf' });
        } catch {
            setErro(true);
        } finally {
            setOcupado(false);
        }
    }

    return (
        <section className="prop-contrato">
            <button type="button" className="portal-link" disabled={ocupado} aria-expanded={!!arquivo}
                onClick={arquivo ? () => setArquivo(null) : abrir}>
                {ocupado ? 'Abrindo contrato…' : arquivo ? 'Fechar contrato' : 'Ver contrato de prestação de serviços'}
            </button>
            {erro && <p role="alert">Não foi possível abrir o contrato. Entre novamente e tente de novo.</p>}
            {arquivo && <>
                <a className="portal-link" href={arquivo.url} target="_blank" rel="noopener noreferrer">Abrir em nova aba</a>
                {arquivo.pdf
                    ? <iframe title="Contrato de prestação de serviços" src={arquivo.url} />
                    : <img alt="Contrato de prestação de serviços" src={arquivo.url} />}
            </>}
        </section>
    );
}

function Quitacao({ q }) {
    const atual = q.etapas.findIndex((e) => e.id === q.etapa);
    return (
        <article className="portal-card prop-card">
            <h2>{q.titulo}</h2>
            {q.placa && <p className="portal-sub">Placa {q.placa}</p>}
            <p><strong>Operação em:</strong> {data(q.dataOperacao)}</p>
            {q.banco && <p><strong>Instituição financeira:</strong> {q.banco}</p>}
            {q.previsao && <p><strong>Previsão de conclusão:</strong> {data(q.previsao)}</p>}
            {q.abrirContrato && <ContratoPrestacao carregar={q.abrirContrato} />}
            <p className="prop-etapa">{q.nomesEtapas[q.etapa]}</p>
            <p className="portal-sub">Última atualização em {data(q.atualizadoEm)}</p>
            <ol className="prop-etapas">
                {q.etapas.map((e, i) => (
                    <li key={e.id} className={i < atual ? 'feito' : i === atual ? 'atual' : ''}>
                        <CheckCircle2 size={18} />
                        <div><strong>{e.nome}</strong>{e.descricao && <p>{e.descricao}</p>}</div>
                    </li>
                ))}
            </ol>
        </article>
    );
}

const emailValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const senhaForte = (v) => v.length >= 10 && /[A-Za-z]/.test(v) && /\d/.test(v);

export default function Proprietario() {
    // dados | codigo | cadastro | entrar | resultado
    const [passo, setPasso] = useState('dados');
    const [cpf, setCpf] = useState('');
    const [celular, setCelular] = useState('');
    const [codigo, setCodigo] = useState('');
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [senha2, setSenha2] = useState('');
    const [mostrar, setMostrar] = useState(false);
    const [aceite, setAceite] = useState(false);
    const [aviso, setAviso] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [quitacoes, setQuitacoes] = useState(null);
    const recaptcha = useRef(null);
    useEffect(() => { document.title = 'Sou proprietário | Liberty Car'; }, []);

    const executar = async (fn) => {
        setErro('');
        setAviso('');
        setCarregando(true);
        try {
            await fn();
        } catch (err) {
            setErro(traduzErro(err));
        }
        setCarregando(false);
    };

    const enviar = (e) => {
        e.preventDefault();
        executar(async () => {
            await enviarCodigo(cpf, celular, recaptcha.current);
            setPasso('codigo');
        });
    };

    const confirmar = (e) => {
        e.preventDefault();
        executar(async () => {
            const { jaTemConta } = await confirmarCodigo(cpf, codigo);
            if (jaTemConta) {
                setAviso('Este CPF já tem conta. Entre com seu e-mail e senha.');
                setPasso('entrar');
            } else {
                setPasso('cadastro');
            }
        });
    };

    const cadastrar = (e) => {
        e.preventDefault();
        executar(async () => {
            if (!senhaForte(senha)) throw new PortalError('Senha fraca.', 'A senha precisa de pelo menos 10 caracteres, com letras e números.', 'Escolha uma senha mais longa.', 'senha-fraca');
            if (senha !== senha2) throw new PortalError('As senhas não são iguais.', 'Os dois campos de senha estão diferentes.', 'Digite a mesma senha nos dois campos.', 'senha-diferente');
            setQuitacoes(await criarConta({ cpf, nome, celular, email, senha }));
            setPasso('resultado');
        });
    };

    const login = (e) => {
        e.preventDefault();
        executar(async () => {
            setQuitacoes(await entrar(email, senha));
            setPasso('resultado');
        });
    };

    const esqueci = () =>
        executar(async () => {
            if (!emailValido(email)) throw new PortalError('Informe seu e-mail.', 'Precisamos saber para onde enviar o link.', 'Digite o e-mail no campo acima e toque de novo.', 'email-vazio');
            await redefinirSenha(email);
            setAviso('Se o e-mail tiver conta, enviamos um link para criar uma nova senha.');
        });

    const sair = () => {
        setQuitacoes(null); setCpf(''); setCelular(''); setCodigo(''); setNome(''); setEmail(''); setSenha(''); setSenha2(''); setAceite(false);
        setErro(''); setAviso(''); setPasso('dados');
    };

    const campoSenha = (valor, set, rotulo, auto, dica = 'Mínimo de 10 caracteres') => (
        <label className="portal-field">
            <span>{rotulo}</span>
            <div className="portal-input"><Lock size={18} />
                <input type={mostrar ? 'text' : 'password'} autoComplete={auto} value={valor} onChange={(e) => set(e.target.value)} placeholder={dica} required />
                <button type="button" className="portal-eye" onClick={() => setMostrar((v) => !v)} aria-label={mostrar ? 'Ocultar senha' : 'Mostrar senha'}>
                    {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
        </label>
    );

    return (
        <div className="portal-login-page">
            <aside className="portal-login-brand" style={{ backgroundImage: `url(${CarBg})` }}>
                <div className="portal-login-brand-overlay" />
                <div className="portal-login-brand-content">
                    <Link to="/" className="portal-login-brand-logo"><img src={Logo} alt="Liberty Car" /></Link>
                    <h2>Vendeu o carro para a Liberty? Acompanhe a quitação.</h2>
                    <p>No primeiro acesso, confirme seu CPF por SMS e crie sua conta. Depois é só entrar com e-mail e senha.</p>
                    <ul>
                        <li><CheckCircle2 size={20} /> Cada etapa do processo</li>
                        <li><CheckCircle2 size={20} /> Seus dados protegidos</li>
                    </ul>
                </div>
            </aside>
            <main className="portal-login-main">
                <Link to="/entrar" className="portal-login-back"><ArrowLeft size={16} /> Área do cliente</Link>
                <div className="portal-login-card">
                    <div className="portal-login-badge"><ShieldCheck size={14} /> Acesso do proprietário</div>

                    {passo === 'dados' && (
                        <form className="prop-form" onSubmit={enviar} noValidate>
                            <h1>Primeiro acesso</h1>
                            <p className="portal-sub">Informe o CPF e o celular cadastrados na venda do seu veículo.</p>
                            <label className="portal-field">
                                <span>CPF</span>
                                <div className="portal-input"><UserRound size={18} />
                                    <input inputMode="numeric" autoComplete="off" value={cpf} onChange={(e) => setCpf(mascaraCpf(e.target.value))} placeholder="000.000.000-00" required />
                                </div>
                            </label>
                            <label className="portal-field">
                                <span>Celular</span>
                                <div className="portal-input"><Phone size={18} />
                                    <input type="tel" inputMode="tel" autoComplete="tel" value={celular} onChange={(e) => setCelular(mascaraCelular(e.target.value))} placeholder="(14) 99999-9999" required />
                                </div>
                            </label>
                            <ErrorBox erro={erro} />
                            <button className="portal-btn" type="submit" disabled={carregando || soDigitos(cpf).length !== 11 || soDigitos(celular).length < 10}>
                                {carregando ? 'Enviando…' : 'Receber código por SMS'}
                            </button>
                            <p className="prop-dica"><ShieldCheck size={14} /> Só enviamos o SMS se o CPF e o celular forem os do seu cadastro.</p>
                            <button type="button" className="portal-link" onClick={() => { setErro(''); setAviso(''); setPasso('entrar'); }}>
                                <KeyRound size={14} /> Já tenho conta: entrar com e-mail e senha
                            </button>
                            <a
                                className="portal-link"
                                href={`https://wa.me/5514998659046?text=${encodeURIComponent('Olá, vendi meu carro para a Liberty e preciso de ajuda para acessar o acompanhamento da quitação.')}`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <MessageCircle size={14} /> Não consegue entrar? Fale com a Liberty
                            </a>
                        </form>
                    )}

                    {passo === 'codigo' && (
                        <form className="prop-form" onSubmit={confirmar} noValidate>
                            <h1>Digite o código</h1>
                            <p className="portal-sub">Enviamos um SMS para {celular}.</p>
                            <label className="portal-field">
                                <span>Código de 6 dígitos</span>
                                <div className="portal-input">
                                    <input className="prop-codigo" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus value={codigo} onChange={(e) => setCodigo(soDigitos(e.target.value).slice(0, 6))} placeholder="123456" required />
                                </div>
                            </label>
                            <ErrorBox erro={erro} />
                            <button className="portal-btn" type="submit" disabled={carregando || codigo.length !== 6}>
                                {carregando ? 'Confirmando…' : 'Confirmar'}
                            </button>
                            <button type="button" className="portal-back" onClick={() => { setErro(''); setCodigo(''); setPasso('dados'); }}>
                                <ArrowLeft size={15} /> Trocar CPF ou celular
                            </button>
                        </form>
                    )}

                    {passo === 'cadastro' && (
                        <form className="prop-form" onSubmit={cadastrar} noValidate>
                            <h1>Crie sua conta</h1>
                            <p className="portal-sub">Celular confirmado. Agora escolha seu e-mail e senha.</p>
                            <label className="portal-field">
                                <span>Nome completo</span>
                                <div className="portal-input"><UserRound size={18} />
                                    <input autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome completo" required />
                                </div>
                            </label>
                            <label className="portal-field">
                                <span>Celular</span>
                                <div className="portal-input"><Phone size={18} /><input value={celular} readOnly aria-readonly="true" /></div>
                            </label>
                            <label className="portal-field">
                                <span>E-mail</span>
                                <div className="portal-input"><Mail size={18} />
                                    <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" required />
                                </div>
                            </label>
                            {campoSenha(senha, setSenha, 'Senha', 'new-password')}
                            {campoSenha(senha2, setSenha2, 'Repita a senha', 'new-password')}
                            <div className="prop-lgpd">
                                <strong><ShieldCheck size={15} /> Por que pedimos seu CPF</strong>
                                <ul>
                                    <li>Para ter certeza de que a quitação mostrada é a da sua venda.</li>
                                    <li>Guardamos o CPF <b>cifrado</b> (AES-256) e nunca o mostramos completo.</li>
                                    <li>Sua senha não fica com a Liberty: ela é guardada só como <b>hash com sal</b>, que não dá para desfazer.</li>
                                </ul>
                            </div>
                            <label className="prop-aceite">
                                <input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} />
                                <span>Concordo com o uso do meu CPF para acompanhar minha quitação.</span>
                            </label>
                            <ErrorBox erro={erro} />
                            <button className="portal-btn" type="submit" disabled={carregando || nome.trim().length < 3 || !emailValido(email) || !senha || !senha2 || !aceite}>
                                {carregando ? 'Criando conta…' : 'Criar conta e entrar'}
                            </button>
                        </form>
                    )}

                    {passo === 'entrar' && (
                        <form className="prop-form" onSubmit={login} noValidate>
                            <h1>Entrar</h1>
                            <p className="portal-sub">Use o e-mail e a senha da sua conta de proprietário.</p>
                            <label className="portal-field">
                                <span>E-mail</span>
                                <div className="portal-input"><Mail size={18} />
                                    <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" required />
                                </div>
                            </label>
                            {campoSenha(senha, setSenha, 'Senha', 'current-password', 'Sua senha')}
                            <ErrorBox erro={erro} />
                            {aviso && <p className="portal-demo" role="status">{aviso}</p>}
                            <button className="portal-btn" type="submit" disabled={carregando || !emailValido(email) || !senha}>
                                {carregando ? 'Entrando…' : 'Entrar'}
                            </button>
                            <button type="button" className="portal-link" onClick={esqueci} disabled={carregando}>Esqueci minha senha</button>
                            <button type="button" className="portal-back" onClick={() => { setErro(''); setAviso(''); setPasso('dados'); }}>
                                <ArrowLeft size={15} /> Primeiro acesso (CPF e SMS)
                            </button>
                        </form>
                    )}

                    {passo === 'resultado' && (
                        <div className="prop-form">
                            <h1>Sua quitação</h1>
                            {quitacoes.length === 0 && <p className="portal-sub">Nenhuma quitação encontrada para este CPF.</p>}
                            {quitacoes.map((q) => <Quitacao key={q.id} q={q} />)}
                            <button type="button" className="portal-link" onClick={sair}>Sair</button>
                        </div>
                    )}
                    <div ref={recaptcha} />
                </div>
            </main>
        </div>
    );
}
