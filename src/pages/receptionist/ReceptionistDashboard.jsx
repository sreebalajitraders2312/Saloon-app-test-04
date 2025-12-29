import { useState, useEffect } from 'react';
import { storage } from '../../lib/storage';
import { Link } from 'react-router-dom';
import { PlusCircle, TrendingUp } from 'lucide-react';
import { Card, Button } from '../../components/ui';

export default function ReceptionistDashboard() {
    const [stylists, setStylists] = useState([]);
    const [todayStats, setTodayStats] = useState({});

    useEffect(() => {
        const load = async () => {
            const allStylistsRaw = await storage.getStylists();
            const allStylists = allStylistsRaw.filter(s => s.active);
            const transactions = await storage.getTransactions();

            // Calculate stats for today per stylist
            const today = new Date().toDateString();
            const todayTrans = transactions.filter(t => new Date(t.timestamp).toDateString() === today);

            const stats = {};
            allStylists.forEach(s => {
                const stylistTrans = todayTrans.filter(t => t.stylistId === s.id);
                stats[s.id] = {
                    count: stylistTrans.length,
                    revenue: stylistTrans.reduce((acc, t) => acc + (t.finalAmount || 0), 0)
                };
            });

            setStylists(allStylists);
            setTodayStats(stats);
        };
        load();
    }, []);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reception</h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage daily operations</p>
                </div>
                <Link to="/receptionist/new-entry">
                    <Button>
                        <PlusCircle size={20} />
                        New Customer Entry
                    </Button>
                </Link>
            </div>

            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {stylists.map((stylist) => (
                    <Card key={stylist.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 group">
                        <div className="p-6 flex items-center gap-4 border-b border-gray-100 dark:border-neutral-800">
                            <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gray-200 dark:border-neutral-700">
                                <img src={stylist.photo} alt={stylist.name} className="w-full h-full object-cover" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white">{stylist.name}</h3>
                                <span className="text-sm text-green-500 font-medium bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">On Duty</span>
                            </div>
                        </div>

                        <div className="p-6 grid grid-cols-2 gap-4 bg-gray-50/50 dark:bg-neutral-800/20">
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-semibold">Customers</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                    {todayStats[stylist.id]?.count || 0}
                                </p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-gray-500 uppercase font-semibold">Today's Rev</p>
                                <p className="text-2xl font-bold text-amber-600 dark:text-amber-500 mt-1">
                                    ₹{todayStats[stylist.id]?.revenue || 0}
                                </p>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
