import { AlertTriangle } from 'lucide-react';
import { paraExibir } from './errors';

// Caixa de erro do portal: título + causa + o que fazer.
export default function ErrorBox({ erro }) {
    const e = paraExibir(erro);
    if (!e) return null;
    return (
        <div className="portal-error portal-error-box" role="alert">
            <AlertTriangle size={18} className="portal-error-icon" />
            <div>
                <strong>{e.titulo}</strong>
                {e.causa && (
                    <p>
                        <span>Por que aconteceu:</span> {e.causa}
                    </p>
                )}
                {e.solucao && (
                    <p>
                        <span>O que fazer:</span> {e.solucao}
                    </p>
                )}
                {e.codigo && <small>Código: {e.codigo}</small>}
            </div>
        </div>
    );
}
