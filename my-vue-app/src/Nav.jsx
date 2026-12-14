import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User } from 'lucide-react'; // Ícones modernos
import Logo from './assets/LOGO-VETORIZADA.png';
import { scrollToSection } from './smoothScroll';
import './Nav.css';

function Nav() {
    const location = useLocation();
    const navigate = useNavigate();
    const currentPath = location.pathname;
    const [menuAtivo, setMenuAtivo] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    // Efeito para mudar o fundo da nav ao rolar
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        if (location.state?.scrollTo) {
            const id = location.state.scrollTo;
            const frame = requestAnimationFrame(() => scrollToSection(id, 90));
            return () => cancelAnimationFrame(frame);
        }
    }, [location]);

    const handleSectionClick = (id) => {
        setMenuAtivo(false);
        if (location.pathname !== '/') {
            navigate('/', { state: { scrollTo: id } });
            return;
        }
        scrollToSection(id, 90);
    };

    return (
        <nav className={`nav-container ${scrolled ? 'scrolled' : ''}`}>
            <Link to="/" className="logo-link">
                <img src={Logo} alt="Logo LibertyCar" className="logo" />
            </Link>
            {/* Menu Desktop e Mobile */}
            <div className={`navbar ${menuAtivo ? "ativo" : ""}`}>
                <ul>
                    <li>
                        <Link to="/" className={currentPath === "/" ? "active" : ""} onClick={() => { setMenuAtivo(false); scrollToSection(); }}>
                            Home
                        </Link>
                    </li>
                    <li>
                        <Link to="/aguarde" aria-current={currentPath === "/aguarde" ? "page" : undefined} onClick={() => setMenuAtivo(false)}>
                            Quitação
                        </Link>
                    </li>
                    <li className="nav-client-mobile">
                        <Link to="/entrar" className={currentPath === "/entrar" || currentPath === "/painel" ? "active" : ""} onClick={() => setMenuAtivo(false)}>
                            Área do Cliente
                        </Link>
                    </li>
                    <li className={currentPath === "/depoimentos" ? "active" : ""} onClick={() => handleSectionClick(".testimonials-section")}>
                        Depoimentos
                    </li>
                    <li className="nav-cta-mobile">
                        <a href={`https://wa.me/5514998659046?text=${encodeURIComponent("Vim pelo site, gostaria de vender meu veículo financiado, pode me orientar ?")}`} target='_blank' rel='noopener noreferrer' className="btn-contact">
                            Contato
                        </a>
                    </li>
                </ul>
            </div>
            {/* Menu Hambúrguer com Lucide */}
            <button
                className={`menu-toggle ${menuAtivo ? "active" : ""}`}
                onClick={() => setMenuAtivo(!menuAtivo)}
            >
                {menuAtivo ? <X size={28} /> : <Menu size={28} />}
            </button>

            {/* Botão de Contato Desktop */}
            <div className="nav-actions">
                <Link to="/entrar" className={`btn-client-area ${currentPath === "/entrar" || currentPath === "/painel" ? "active" : ""}`}>
                    <User size={16} />
                    Área do Cliente
                </Link>
                <a href={`https://wa.me/5514998659046?text=${encodeURIComponent("Vim pelo site, gostaria de vender meu veículo financiado, pode me orientar ?")}`} target='_blank' rel='noopener noreferrer' className="btn-contact-desktop">
                    Falar com Especialista
                </a>
            </div>
        </nav>
    );
}
export default Nav;
