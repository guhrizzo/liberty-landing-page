import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Car, CalendarClock, Check, FileText, LogOut, MessageCircle } from 'lucide-react';
import Logo from '../assets/LOGO-VETORIZADA.png';
import { useAuth } from './AuthContext';
import { getFinanciamento } from './portalApi';
import './portal.css';

const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const dataBR = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('pt-BR') : '—');

const STATUS_PARCELA = { paga: 'Paga', aberta: 'Em aberto', futura: 'A vencer' };

export default function Dashboard() {
    const { user, signOut } = useAuth();
    const [dados, setDados] = useState(null);
    const [erro, setErro] = useState('');

    useEffect(() => {
        let ativo = true;
        getFinanciamento(user.id)
            .then((d) => ativo && setDados(d))
            .catch((e) => ativo && setErro(e.message));
        return () => {
            ativo = false;
        };
    }, [user.id]);

    const pct = dados ? Math.round((dados.valorPago / dados.valorTotal) * 100) : 0;
    const saldo = dados ? dados.valorTotal - dados.valorPago : 0;
    const primeiroNome = user.nome.split(' ')[0];

    return (
        <div className="portal-page">
            <header className="portal-header">
                <Link to="/" className="portal-header-logo">
                    <img src={Logo} alt="Liberty Car" />
                </Link>
                <div className="portal-header-user">
                    <span>{user.email}</span>
                    <button type="button" className="portal-ghost" onClick={signOut}>
                        <LogOut size={16} /> Sair
                    </button>
                </div>
            </header>

            <main className="portal-main">
                <h1>Olá, {primeiroNome}</h1>
                <p className="portal-sub">Veja como está a quitação do seu veículo.</p>

                {erro && <p className="portal-error" role="alert">{erro}</p>}
                {!dados && !erro && <p className="portal-loading">Carregando seus dados…</p>}

                {dados && (
                    <>
                        <section className="portal-grid">
                            <article className="portal-card portal-vehicle">
                                <div className="portal-card-title"><Car size={18} /> Seu veículo</div>
                                <h2>{dados.veiculo.modelo}</h2>
                                <dl>
                                    <div><dt>Ano</dt><dd>{dados.veiculo.ano}</dd></div>
                                    <div><dt>Placa</dt><dd>{dados.veiculo.placa}</dd></div>
                                    <div><dt>Cor</dt><dd>{dados.veiculo.cor}</dd></div>
                                    <div><dt>Contrato</dt><dd>{dados.contrato}</dd></div>
                                    <div><dt>Banco</dt><dd>{dados.banco}</dd></div>
                                </dl>
                            </article>

                            <article className="portal-card portal-progress">
                                <div className="portal-card-title"><CalendarClock size={18} /> Situação do financiamento</div>
                                <div className="portal-pct">{pct}<small>% quitado</small></div>
                                <div className="portal-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                                    <span style={{ width: `${pct}%` }} />
                                </div>
                                <ul className="portal-stats">
                                    <li><span>Saldo restante</span><strong>{brl(saldo)}</strong></li>
                                    <li><span>Já pago</span><strong>{brl(dados.valorPago)}</strong></li>
                                    <li><span>Parcelas</span><strong>{dados.parcelasPagas}/{dados.parcelasTotal}</strong></li>
                                    <li><span>Próx. vencimento</span><strong>{dataBR(dados.proximoVencimento)}</strong></li>
                                </ul>
                            </article>
                        </section>

                        <section className="portal-card">
                            <div className="portal-card-title">Andamento da quitação</div>
                            <ol className="portal-steps">
                                {dados.etapas.map((e) => (
                                    <li key={e.titulo} className={`step-${e.status}`}>
                                        <span className="step-dot">{e.status === 'concluida' && <Check size={14} />}</span>
                                        <div>
                                            <strong>{e.titulo}</strong>
                                            <p>{e.descricao}</p>
                                            {e.data && <small>{dataBR(e.data)}</small>}
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </section>

                        <section className="portal-grid">
                            <article className="portal-card">
                                <div className="portal-card-title">Parcelas</div>
                                <div className="portal-table-wrap">
                                    <table className="portal-table">
                                        <thead>
                                            <tr><th>Nº</th><th>Vencimento</th><th>Valor</th><th>Status</th></tr>
                                        </thead>
                                        <tbody>
                                            {dados.parcelas.map((p) => (
                                                <tr key={p.n}>
                                                    <td>{p.n}</td>
                                                    <td>{dataBR(p.vencimento)}</td>
                                                    <td>{brl(p.valor)}</td>
                                                    <td><span className={`badge badge-${p.status}`}>{STATUS_PARCELA[p.status]}</span></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </article>

                            <article className="portal-card">
                                <div className="portal-card-title"><FileText size={18} /> Documentos</div>
                                <ul className="portal-docs">
                                    {dados.documentos.map((d) => (
                                        <li key={d.nome}><FileText size={16} /> {d.nome} <small>{d.tipo}</small></li>
                                    ))}
                                </ul>
                                <a
                                    className="portal-btn portal-wa"
                                    href={`https://wa.me/5514998659046?text=${encodeURIComponent(`Olá, sou cliente (contrato ${dados.contrato}) e gostaria de falar sobre minha quitação.`)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <MessageCircle size={18} /> Falar com um especialista
                                </a>
                            </article>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}
