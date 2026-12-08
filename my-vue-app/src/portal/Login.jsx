import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import Logo from '../assets/LOGO-VETORIZADA.png';
import { useAuth } from './AuthContext';
import { DEMO_HINT, IS_DEMO, resetPassword } from './portalApi';
import './portal.css';

export default function Login() {
    const { user, signIn } = useAuth();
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
        if (!email) return setErro('Digite seu e-mail acima para receber o link de redefinição.');
        try {
            await resetPassword(email);
            setAviso('Se o e-mail estiver cadastrado, enviaremos um link para redefinir a senha.');
        } catch (err) {
            setErro(err.message);
        }
    };

    const onSubmit = async (e) => {
        e.preventDefault();
        setErro('');
        setCarregando(true);
        try {
            await signIn(email, senha);
            navigate(location.state?.from || '/painel', { replace: true });
        } catch (err) {
            setErro(err.message || 'Não foi possível entrar. Tente novamente.');
            setCarregando(false);
        }
    };

    return (
        <div className="portal-login-page">
            <form className="portal-login-card" onSubmit={onSubmit} noValidate>
                <Link to="/" className="portal-login-logo">
                    <img src={Logo} alt="Liberty Car" />
                </Link>
                <h1>Área do cliente</h1>
                <p className="portal-sub">Acompanhe a quitação do seu veículo.</p>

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

                {erro && <p className="portal-error" role="alert">{erro}</p>}

                <button className="portal-btn" type="submit" disabled={carregando || !email || !senha}>
                    {carregando ? 'Entrando…' : 'Entrar'}
                </button>

                {aviso && <p className="portal-demo" role="status">{aviso}</p>}

                <button type="button" className="portal-link" onClick={onReset}>
                    Esqueci minha senha
                </button>

                <a
                    className="portal-link"
                    href={`https://wa.me/5514998659046?text=${encodeURIComponent('Olá, preciso de ajuda para acessar a área do cliente.')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Primeiro acesso? Fale com a Liberty Car
                </a>

                {IS_DEMO && DEMO_HINT && (
                    <p className="portal-demo">
                        Modo demonstração — use <strong>{DEMO_HINT.email}</strong> / <strong>{DEMO_HINT.senha}</strong>
                    </p>
                )}
            </form>
        </div>
    );
}
