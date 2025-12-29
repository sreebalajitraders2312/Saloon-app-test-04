import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutGrid, PlusCircle, LogOut, History } from 'lucide-react';

export default function ReceptionistLayout() {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const navItems = [
        { icon: LayoutGrid, label: 'Dashboard', path: '/receptionist' },
        { icon: PlusCircle, label: 'New Entry', path: '/receptionist/new-entry' },
        { icon: History, label: 'Transactions', path: '/receptionist/history' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-neutral-900 text-gray-900 dark:text-gray-100 font-sans">
            {/* Top Navbar */}
            <nav className="h-20 bg-white dark:bg-neutral-950 border-b border-gray-200 dark:border-neutral-800 sticky top-0 z-50 px-6 sm:px-12 flex items-center justify-between">
                <div className="flex items-center gap-12">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-500 to-blue-600">
                        Saloon<span className="font-light text-gray-400">POS</span>
                    </h1>

                    <div className="hidden md:flex items-center gap-2">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${isActive
                                            ? 'bg-purple-500 text-white shadow-md shadow-purple-500/20'
                                            : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-neutral-800'
                                        }`}
                                >
                                    <Icon size={18} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold text-sm">
                            S
                        </div>
                        <div className="hidden sm:block">
                            <p className="text-sm font-semibold leading-tight">Staff Member</p>
                            <p className="text-xs text-gray-500">Receptionist</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        title="Logout"
                    >
                        <LogOut size={20} />
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <main className="p-6 sm:p-12 max-w-7xl mx-auto">
                <Outlet />
            </main>
        </div>
    );
}
