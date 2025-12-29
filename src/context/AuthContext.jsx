import { createContext, useContext, useState, useEffect } from 'react';
import { storage } from '../lib/storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const init = async () => {
            // Check if user is already logged in (simple persist check)
            const savedUser = localStorage.getItem('saloon_current_user');
            if (savedUser) {
                setUser(JSON.parse(savedUser));
            }
            // Initialize storage seed data (Async now)
            await storage.init();
            setLoading(false);
        };
        init();
    }, []);

    const login = (role) => {
        // Mock login logic
        const userObj = {
            role, // 'admin' or 'receptionist'
            name: role === 'admin' ? 'Administrator' : 'Receptionist',
            token: 'mock-token-' + Date.now()
        };
        setUser(userObj);
        localStorage.setItem('saloon_current_user', JSON.stringify(userObj));
        return true;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('saloon_current_user');
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
