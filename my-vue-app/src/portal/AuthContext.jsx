import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from './portalApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(
        () =>
            api.onAuthChange((u) => {
                setUser(u);
                setLoading(false);
            }),
        [],
    );

    const signIn = useCallback(async (email, senha) => {
        const session = await api.signIn(email, senha);
        setUser(session);
        return session;
    }, []);

    const signInWithGoogle = useCallback(async () => {
        const session = await api.signInWithGoogle();
        setUser(session);
        return session;
    }, []);

    const signOut = useCallback(async () => {
        await api.signOut();
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({ user, loading, signIn, signInWithGoogle, signOut }),
        [user, loading, signIn, signInWithGoogle, signOut],
    );
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}
