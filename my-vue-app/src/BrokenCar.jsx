import './BrokenCar.css';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, MessageCircle, Check, ChevronDown } from 'lucide-react';
import { desktopScroll, scrollToSection } from './smoothScroll';

const WHATSAPP_URL = `https://wa.me/5514998659046?text=${encodeURIComponent('Vim pelo site, gostaria de vender meu veículo financiado, pode me orientar ?')}`;

function BrokenCar() {
    const heroRef = useRef(null);
    const videoRef = useRef(null);

    useEffect(() => {
        const video = videoRef.current;
        // No modo de pouca energia, o iOS pode exigir um gesto para iniciar.
        const retry = () => {
            if (video.paused && !video.error) {
                video.muted = true;
                video.play().catch(() => {
                    // A imagem de fundo continua visível se o iOS bloquear a reprodução.
                });
            }
        };
        document.addEventListener('touchend', retry, { passive: true, once: true });
        return () => document.removeEventListener('touchend', retry);
    }, []);

    // Efeito "cortina": o hero fica fixo e a próxima seção sobe por cima dele
    useEffect(() => {
        const media = gsap.matchMedia();
        media.add(desktopScroll, () => {
            const hero = heroRef.current;
            const curtain = hero.querySelector('.hero-curtain');
            // Fixa o hero e escurece levemente conforme a seção cobre
            const trigger = ScrollTrigger.create({
                trigger: hero,
                start: 'top top',
                end: () => `+=${hero.offsetHeight}`,
                pin: true,
                pinSpacing: false,
                invalidateOnRefresh: true,
                onUpdate: (self) => { curtain.style.opacity = self.progress * 0.85; },
            });
            return () => {
                trigger.kill();
                curtain.style.opacity = 0;
            };
        });
        return () => media.revert();
    }, []);

    return (
        <section className='broken-car-section'>
            <div className="img-car-hero" ref={heroRef}>
                <div className="hero-curtain" />
                <video
                    ref={videoRef}
                    aria-hidden="true"
                    onPlaying={e => e.currentTarget.classList.add('is-playing')}
                    onPause={e => e.currentTarget.classList.remove('is-playing')}
                    onError={e => e.currentTarget.classList.remove('is-playing')}
                    className="hero-video"
                    src="/hero-video.mp4"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                />
                <div className="content-wrapper">
                    <h1 className='title-car'>
                        Ainda está tentando <br /> 
                        manter um carro <br /> 
                        <span className='text-car-effect'>que já virou um peso?</span>
                    </h1>
                    
                    <p className='text-info'>
                        Veja o que acontece quando você tenta <br /> 
                        segurar um carro que <span className='text-car-highlight'>já está te afundando:</span>
                    </p>

                    <div className="hero-actions">
                        <button className='btn-broken' onClick={() => scrollToSection(".carousel-section-container")}>
                            Saiba mais
                            <ArrowRight size={20} />
                        </button>
                        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn-broken-ghost">
                            <MessageCircle size={20} />
                            Falar no WhatsApp
                        </a>
                    </div>

                    <ul className="hero-trust">
                        <li><Check size={16} /> Análise sem compromisso</li>
                        <li><Check size={16} /> Atendimento direto pelo WhatsApp</li>
                    </ul>
                </div>

                <button className="hero-scroll" aria-label="Rolar para baixo" onClick={() => scrollToSection(".carousel-section-container")}>
                    <ChevronDown size={26} />
                </button>
            </div>
        </section>
    );
}

export default BrokenCar;
