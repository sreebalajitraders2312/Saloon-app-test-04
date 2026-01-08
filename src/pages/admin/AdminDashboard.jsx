import { useEffect, useState } from 'react';
import { storage } from '../../lib/storage';
import { Users, Calendar, TrendingUp, Scissors, Banknote, QrCode } from 'lucide-react';
import { Card } from '../../components/ui';

export default function AdminDashboard() {
    const [stats, setStats] = useState({
        totalServices: 0,
        totalStylists: 0,
        todayRevenue: 0,
        todayAppointments: 0,
        todayCash: 0,
        todayDigital: 0
    });

    const [history, setHistory] = useState([]);

    useEffect(() => {
        const loadData = async () => {
            const [services, stylists, transactions] = await Promise.all([
                storage.getServices(),
                storage.getStylists(),
                storage.getTransactions()
            ]);

            // 1. Calculate Today's Stats
            const todayStr = new Date().toDateString();
            const todayTrans = transactions.filter(t => new Date(t.timestamp).toDateString() === todayStr);

            let tRevenue = 0;
            let tCash = 0;
            let tDigital = 0;

            todayTrans.forEach(t => {
                // Use precise revenue if available (excludes tip), otherwise fallback
                const actualRevenue = t.revenue !== undefined ? t.revenue : (t.finalAmount || 0);
                tRevenue += actualRevenue;

                let amountReceived = t.finalAmount || 0;
                if (t.paymentMethod === 'cash') {
                    tCash += amountReceived;
                } else if (t.paymentMethod === 'digital') {
                    tDigital += amountReceived;
                } else if (t.paymentMethod === 'split' && t.splitDetails) {
                    tCash += (t.splitDetails.cash || 0);
                    tDigital += (t.splitDetails.digital || 0);
                }
            });

            setStats({
                totalServices: services.length,
                totalStylists: stylists.length,
                todayRevenue: tRevenue,
                todayAppointments: todayTrans.length,
                todayCash: tCash,
                todayDigital: tDigital
            });

            // 2. Calculate History (Aggregated by Date)
            const historyMap = {};

            transactions.forEach(t => {
                const date = new Date(t.timestamp).toLocaleDateString();
                if (!historyMap[date]) {
                    historyMap[date] = { date, cash: 0, digital: 0, total: 0 };
                }

                let cash = 0;
                let digital = 0;

                if (t.paymentMethod === 'cash') {
                    cash = t.finalAmount;
                } else if (t.paymentMethod === 'digital') {
                    digital = t.finalAmount;
                } else if (t.paymentMethod === 'split' && t.splitDetails) {
                    cash = (t.splitDetails.cash || 0);
                    digital = (t.splitDetails.digital || 0);
                }

                historyMap[date].cash += cash;
                historyMap[date].digital += digital;
                historyMap[date].total += (t.finalAmount || 0);
            });

            const sortedHistory = Object.values(historyMap).sort((a, b) => new Date(b.date) - new Date(a.date));
            setHistory(sortedHistory);
        };

        loadData();

    }, []);

    const StatCard = ({ title, value, icon: Icon, color }) => {
        // Safe check to handle potential "bg-green-500" inputs if any remain
        const colorKey = color.includes('bg-') ? color.split('-')[1] : color;

        const styles = {
            green: 'from-green-500 to-green-600 shadow-green-200 dark:shadow-none',
            blue: 'from-blue-500 to-blue-600 shadow-blue-200 dark:shadow-none',
            amber: 'from-amber-500 to-amber-600 shadow-amber-200 dark:shadow-none',
            purple: 'from-purple-500 to-purple-600 shadow-purple-200 dark:shadow-none',
            emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-200 dark:shadow-none',
            indigo: 'from-indigo-500 to-indigo-600 shadow-indigo-200 dark:shadow-none',
        };

        const gradient = styles[colorKey] || styles.blue;

        return (
            <div className={`p-6 rounded-2xl bg-gradient-to-br ${gradient} shadow-lg text-white transform hover:scale-[1.02] transition-all duration-200`}>
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-white/80 mb-1">{title}</p>
                        <h3 className="text-3xl font-bold">{value}</h3>
                    </div>
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm shadow-inner">
                        <Icon size={28} className="text-white" />
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
                <p className="text-gray-500 dark:text-gray-400">Welcome back, Administrator</p>
            </div>

            {/* Top Row: General Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Today's Total" value={`₹${stats.todayRevenue.toFixed(2)}`} icon={TrendingUp} color="bg-green-500" />
                <StatCard title="Appointments" value={stats.todayAppointments} icon={Calendar} color="bg-blue-500" />
                <StatCard title="Total Stylists" value={stats.totalStylists} icon={Users} color="bg-amber-500" />
                <StatCard title="Services" value={stats.totalServices} icon={Scissors} color="bg-purple-500" />
            </div>

            {/* Second Row: Payment Breakdown */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <StatCard title="Today's Cash" value={`₹${stats.todayCash.toFixed(2)}`} icon={Banknote} color="bg-emerald-600" />
                <StatCard title="Today's Digital" value={`₹${stats.todayDigital.toFixed(2)}`} icon={QrCode} color="bg-indigo-600" />
            </div>
        </div>
    );
}
