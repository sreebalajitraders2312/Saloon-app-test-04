import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Scissors } from 'lucide-react';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const username = formData.get('username');
        const password = formData.get('password');

        if (username === 'admin' && password === 'admin@rcb18') {
            login('admin');
            navigate('/admin');
        } else if (username === 'staff' && password === 'staff0102') {
            login('receptionist');
            navigate('/receptionist');
        } else {
            alert('Invalid Credentials');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-neutral-950 flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300">
            {/* Background Decor */}
            <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-amber-600/20 rounded-full blur-3xl pointer-events-none" />

            <div className="absolute top-4 right-4 z-50">
                {/* Theme Toggle Removed */}
            </div>

            <div className="w-full max-w-md bg-white dark:bg-white/5 backdrop-blur-xl border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl overflow-hidden relative z-10 transition-colors duration-300">
                <div className="p-8 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 mb-6 font-bold shadow-lg">
                        <Scissors className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 mb-2">
                        Saloon Manager
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">Enter your credentials to continue</p>
                </div>

                <form onSubmit={handleLogin} className="p-8 pt-0">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                                Username / ID
                            </label>
                            <input
                                name="username"
                                type="text"
                                className="w-full bg-gray-100 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
                                placeholder="Enter your ID..."
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider">
                                Password
                            </label>
                            <input
                                name="password"
                                type="password"
                                className="w-full bg-gray-100 dark:bg-black/40 border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full py-4 mt-4 rounded-xl font-bold text-white shadow-lg transform active:scale-[0.98] transition-all duration-200 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-amber-900/20"
                        >
                            Login
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
