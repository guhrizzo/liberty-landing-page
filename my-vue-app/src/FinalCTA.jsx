import { Link } from 'react-router-dom';
import './FinalCTA.css';
import { ArrowRight, MessageCircle, ShieldCheck, Clock } from 'lucide-react';

const WHATSAPP_URL = `https://wa.me/5514998659046?text=${encodeURIComponent('Vim pelo site, gostaria de falar sobre a quitação do meu veículo.')}`;

function FinalCTA() {
    return (
        <section className="final-cta">
            <div className="final-cta-glow" aria-hidden="true" />
            <div className="final-cta-inner">
                <h2>Vendeu o carro pra gente? Acompanhe a quitação!</h2>
                <p>
                    Entre na sua Área do Cliente e veja cada etapa do processo,
                    com transparência do início ao fim.
                </p>
                <div className="final-cta-actions">
                    <Link to="/entrar" className="final-cta-btn">
                        Acompanhar quitação
                        <ArrowRight size={22} />
                    </Link>
                    <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="final-cta-btn-ghost">
                        <MessageCircle size={20} />
                        Falar no WhatsApp
                    </a>
                </div>
                <ul className="final-cta-points">
                    <li><ShieldCheck size={18} /> Atendimento transparente</li>
                    <li><Clock size={18} /> Acompanhe quando quiser</li>
                </ul>
            </div>
        </section>
    );
}

export default FinalCTA;
