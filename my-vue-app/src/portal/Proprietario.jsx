import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, MessageCircle, Phone, ShieldCheck, UserRound } from 'lucide-react';
import Logo from '../assets/LOGO-VETORIZADA.png';
import CarBg from '../assets/PictureCarSnokeBlack.png';
import ErrorBox from './ErrorBox';
import { traduzErro } from './errors';
import { confirmarCodigo, enviarCodigo } from './proprietarioApi';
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

function Quitacao({ q }) {
    const atual = q.etapas.findIndex((e) => e.id === q.etapa);
    return (
        <article className="portal-card prop-card">
            <h2>{q.titulo}</h2>
            {q.placa && <p className="portal-sub">Placa {q.placa}</p>}
            <p><strong>Operação em:</strong> {data(q.dataOperacao)}</p>
            {q.banco && <p><strong>Instituição financeira:</strong> {q.banco}</p>}
            {q.previsao && <p><strong>Previsão de conclusão:</strong> {data(q.previsao)}</p>}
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

export default function Proprietario() {
    const [passo, setPasso] = useState('dados'); // dados | codigo | resultado
    const [cpf, setCpf] = useState('');
    const [celular, setCelular] = useState('');
    const [codigo, setCodigo] = useState('');
    const [erro, setErro] = useState('');
    const [carregando, setCarregando] = useState(false);
    const [quitacoes, setQuitacoes] = useState(null);
    const recaptcha = useRef(null);
    useEffect(() => { document.title = 'Sou proprietário | Liberty Car'; }, []);

    const enviar = async (e) => {
        e.preventDefault();
        setErro('');
        setCarregando(true);
        try {
            await enviarCodigo(cpf, celular, recaptcha.current);
            setPasso('codigo');
        } catch (err) {
            setErro(traduzErro(err));
        }
        setCarregando(false);
    };

    const confirmar = async (e) => {
        e.preventDefault();
        setErro('');
        setCarregando(true);
        try {
            setQuitacoes(await confirmarCodigo(cpf, codigo));
            setPasso('resultado');
        } catch (err) {
            setErro(traduzErro(err));
        }
        setCarregando(false);
    };

    return (
        <div className="portal-login-page">
            <aside className="portal-login-brand" style={{ backgroundImage: `url(${CarBg})` }}>
                <div className="portal-login-brand-overlay" />
                <div className="portal-login-brand-content">
                    <Link to="/" className="portal-login-brand-logo"><img src={Logo} alt="Liberty Car" /></Link>
                    <h2>Vendeu o carro para a Liberty? Acompanhe a quitação.</h2>
                    <p>Entre com o seu CPF e confirme com um código enviado por SMS ao celular cadastrado.</p>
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
                            <h1>Sou proprietário</h1>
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
                                {carregando ? 'Confirmando…' : 'Confirmar e entrar'}
                            </button>
                            <button type="button" className="portal-back" onClick={() => { setErro(''); setCodigo(''); setPasso('dados'); }}>
                                <ArrowLeft size={15} /> Trocar CPF ou celular
                            </button>
                        </form>
                    )}
                    {passo === 'resultado' && (
                        <div className="prop-form">
                            <h1>Sua quitação</h1>
                            {quitacoes.length === 0 && <p className="portal-sub">Nenhuma quitação encontrada para este CPF.</p>}
                            {quitacoes.map((q) => <Quitacao key={q.id} q={q} />)}
                            <button type="button" className="portal-link" onClick={() => { setQuitacoes(null); setCpf(''); setCelular(''); setCodigo(''); setPasso('dados'); }}>
                                Sair
                            </button>
                        </div>
                    )}
                    <div ref={recaptcha} />
                </div>
            </main>
        </div>
    );
}
