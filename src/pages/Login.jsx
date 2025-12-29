import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Scissors, ShieldCheck, User } from 'lucide-react';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('receptionist'); // 'receptionist' | 'admin'

    const handleLogin = (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const username = formData.get('username');
        const password = formData.get('password');

        if (activeTab === 'receptionist') {
            if (username === 'staff' && password === 'staff0102') {
                login('receptionist');
                navigate('/receptionist');
            } else {
                alert('Invalid Staff Credentials');
            }
        } else {
            // Admin default
            if (username === 'admin' && password === 'admin@rcb18') {
                login('admin');
                navigate('/admin');
            } else {
                alert('Invalid Admin Credentials');
            }
        }
    };

    return (
        <div className="min-h-screen bg-neutral-950 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-amber-600/20 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden relative z-10">
                <div className="p-8 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 to-orange-500 mb-6 font-bold shadow-lg">
                        <Scissors className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 mb-2">
                        Saloon Manager
                    </h1>
                    <p className="text-gray-400">Select your role to continue</p>
                </div>

                {/* Role Toggles */}
                <div className="flex p-2 gap-2 bg-black/20 mx-8 rounded-xl">
                    <button
                        onClick={() => setActiveTab('receptionist')}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 ${activeTab === 'receptionist'
                            ? 'bg-white/10 text-white shadow-lg'
                            : 'text-gray-500 hover:text-gray-300'
                            }`}
                    >
                        <User size={18} />
                        Stylist / Reception
                    </button>
                    <button
                        onClick={() => setActiveTab('admin')}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-medium transition-all duration-300 ${activeTab === 'admin'
                            ? 'bg-amber-600 text-white shadow-lg'
                            : 'text-gray-500 hover:text-gray-300'
                            }`}
                    >
                        <ShieldCheck size={18} />
                        Admin
                    </button>
                </div>

                <form onSubmit={handleLogin} className="p-8 pt-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">
                                {activeTab === 'admin' ? 'Admin ID' : 'Staff ID'}
                            </label>
                            <input
                                name="username"
                                type="text"
                                defaultValue={activeTab === 'admin' ? 'admin' : 'staff'}
                                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
                                placeholder="Enter ID..."
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-400 mb-1 uppercase tracking-wider">
                                Password
                            </label>
                            <input
                                name="password"
                                type="password"
                                defaultValue={activeTab === 'admin' ? 'admin@rcb18' : 'staff0102'}
                                className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            className={`w-full py-4 mt-4 rounded-xl font-bold text-white shadow-lg transform active:scale-[0.98] transition-all duration-200 ${activeTab === 'admin'
                                ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-amber-900/20'
                                : 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 shadow-purple-900/20'
                                }`}
                        >
                            Login as {activeTab === 'admin' ? 'Admin' : 'Staff'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
