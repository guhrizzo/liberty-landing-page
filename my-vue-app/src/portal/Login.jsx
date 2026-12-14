import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ChevronRight, Eye, KeyRound, EyeOff, History, Lock, Mail, ShieldCheck, X } from 'lucide-react';
import Logo from '../assets/LOGO-VETORIZADA.png';
import CarBg from '../assets/PictureCarSnokeBlack.png';
import { useAuth } from './AuthContext';
import ErrorBox from './ErrorBox';
import { PortalError, traduzErro } from './errors';
import { DEMO_HINT, IS_DEMO, resetPassword } from './portalApi';
import './portal.css';

const LAST_METHOD_KEY = 'liberty:portal:lastMethod';
const METODOS = { google: 'o Google', email: 'e-mail e senha' };

const lerUltimoMetodo = () => {
    try {
        const m = localStorage.getItem(LAST_METHOD_KEY);
        return METODOS[m] ? m : null;
    } catch {
        return null;
    }
};

const salvarUltimoMetodo = (m) => {
    try {
        localStorage.setItem(LAST_METHOD_KEY, m);
    } catch {
        /* armazenamento indisponível: ignora */
    }
};

function GoogleIcon() {
    return (
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
            <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
        </svg>
    );
}

export default function Login() {
    const { user, signIn, signInWithGoogle } = useAuth();
    const [metodo, setMetodo] = useState(null); // null = escolha | 'email' = formulário
    const [ultimo] = useState(lerUltimoMetodo);
    const [toast, setToast] = useState(ultimo);

    useEffect(() => {
        if (!toast) return undefined;
        const t = setTimeout(() => setToast(null), 6000);
        return () => clearTimeout(t);
    }, [toast]);

    const [aviso, setAviso] = useState('');
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [mostrar, setMostrar] = useState(false);
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);

    if (user) return <Navigate to="/painel" replace />;

    const onReset = async () => {
        setErro('');
        setAviso('');
        if (!email) return setErro(new PortalError(
                'Informe seu e-mail primeiro.',
                'Para enviar o link de redefinição, precisamos saber para qual e-mail enviar.',
                'Digite seu e-mail no campo acima e clique de novo em "Esqueci minha senha".',
                'email-vazio',
            ));
        try {
            await resetPassword(email);
            setAviso('Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha.');
        } catch (err) {
            setErro(traduzErro(err));
        }
    };

    const onGoogle = async () => {
        setErro('');
        setAviso('');
        setCarregando(true);
        try {
            await signInWithGoogle();
            salvarUltimoMetodo('google');
            navigate(location.state?.from || '/painel', { replace: true });
        } catch (err) {
            setErro(traduzErro(err));
            setCarregando(false);
        }
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setErro('');
        setCarregando(true);
        try {
            await signIn(email, senha);
            salvarUltimoMetodo('email');
            navigate(location.state?.from || '/painel', { replace: true });
        } catch (err) {
            setErro(traduzErro(err));
            setCarregando(false);
        }
    };

    return (
        <div className="portal-login-page">
            {toast && (
                <div className="portal-toast" role="status">
                    <History size={18} />
                    <p>Seu último acesso foi com <strong>{METODOS[toast]}</strong>.</p>
                    <button type="button" onClick={() => setToast(null)} aria-label="Fechar aviso">
                        <X size={16} />
                    </button>
                </div>
            )}
            <aside className="portal-login-brand" style={{ backgroundImage: `url(${CarBg})` }}>
                <div className="portal-login-brand-overlay" />
                <div className="portal-login-brand-content">
                    <Link to="/" className="portal-login-brand-logo">
                        <img src={Logo} alt="Liberty Car" />
                    </Link>
                    <h2>Acompanhe sua quitação, passo a passo.</h2>
                    <p>Tudo o que acontece com o seu veículo, em um só lugar e com total transparência.</p>
                    <ul>
                        <li><CheckCircle2 size={20} /> Veja cada etapa do processo</li>
                        <li><CheckCircle2 size={20} /> Acesse quando e de onde quiser</li>
                        <li><CheckCircle2 size={20} /> Atendimento direto com a Liberty Car</li>
                    </ul>
                </div>
            </aside>

            <main className="portal-login-main">
            <Link to="/" className="portal-login-back">
                <ArrowLeft size={16} /> Voltar ao site
            </Link>
            <form className="portal-login-card" onSubmit={onSubmit} noValidate>
                <Link to="/" className="portal-login-logo">
                    <img src={Logo} alt="Liberty Car" />
                </Link>
                <div className="portal-login-badge"><ShieldCheck size={14} /> Acesso seguro</div>
                <h1>Área do cliente</h1>
                <p className="portal-sub">Entre para acompanhar a quitação do seu veículo.</p>

                {metodo === null ? (
                    <div className="portal-methods">
                        <button type="button" className="portal-method portal-method-google" onClick={onGoogle} disabled={carregando}>
                            <GoogleIcon />
                            <span>{carregando ? 'Abrindo o Google…' : 'Continuar com o Google'}</span>
                            {ultimo === 'google' && <em className="portal-last">Último usado</em>}
                        </button>

                        <div className="portal-or"><span>ou</span></div>

                        <button type="button" className="portal-method" onClick={() => { setErro(''); setMetodo('email'); }} disabled={carregando}>
                            <Mail size={20} />
                            <span>Entrar com e-mail e senha</span>
                            {ultimo === 'email' && <em className="portal-last">Último usado</em>}
                        </button>

                        <ErrorBox erro={erro} />

                        <Link className="portal-first" to="/proprietario">
                            <span className="portal-first-icon"><KeyRound size={20} /></span>
                            <span className="portal-first-text">
                                <strong>Primeiro acesso? Acesse aqui</strong>
                            </span>
                            <ChevronRight size={18} />
                        </Link>
                        <a
                            className="portal-link"
                            href={`https://wa.me/5514998659046?text=${encodeURIComponent('Olá, preciso de ajuda para acessar a área do cliente.')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Precisa de ajuda? Fale com a Liberty Car
                        </a>
                    </div>
                ) : (
                    <>
                        <button type="button" className="portal-back" onClick={() => { setErro(''); setAviso(''); setMetodo(null); }}>
                            <ArrowLeft size={15} /> Outras formas de entrar
                        </button>

                    <label className="portal-field">
                        <span>E-mail</span>
                        <div className="portal-input">
                            <Mail size={18} />
                            <input
                                type="email"
                                autoComplete="username"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="seu@email.com"
                                required
                            />
                        </div>
                    </label>

                    <label className="portal-field">
                        <span>Senha</span>
                        <div className="portal-input">
                            <Lock size={18} />
                            <input
                                type={mostrar ? 'text' : 'password'}
                                autoComplete="current-password"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                placeholder="Sua senha"
                                required
                            />
                            <button type="button" className="portal-eye" onClick={() => setMostrar((v) => !v)} aria-label={mostrar ? 'Ocultar senha' : 'Mostrar senha'}>
                                {mostrar ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </label>

                    <ErrorBox erro={erro} />

                    <button className="portal-btn" type="submit" disabled={carregando || !email || !senha}>
                        {carregando ? 'Entrando…' : 'Entrar'}
                    </button>

                    {aviso && <p className="portal-demo" role="status">{aviso}</p>}

                    <button type="button" className="portal-link" onClick={onReset}>
                        Esqueci minha senha
                    </button>

                    <Link className="portal-first" to="/proprietario">
                        <span className="portal-first-icon"><KeyRound size={20} /></span>
                        <span className="portal-first-text">
                            <strong>Primeiro acesso? Acesse aqui</strong>
                        </span>
                        <ChevronRight size={18} />
                    </Link>
                    <a
                        className="portal-link"
                        href={`https://wa.me/5514998659046?text=${encodeURIComponent('Olá, preciso de ajuda para acessar a área do cliente.')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Precisa de ajuda? Fale com a Liberty Car
                    </a>

                    </>
                )}

                {IS_DEMO && DEMO_HINT && (
                    <p className="portal-demo">
                        Modo demonstração — use <strong>{DEMO_HINT.email}</strong> / <strong>{DEMO_HINT.senha}</strong>
                    </p>
                )}
            </form>
            </main>
        </div>
    );
}
