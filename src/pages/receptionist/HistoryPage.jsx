import { useState, useEffect } from 'react';
import { storage } from '../../lib/storage';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Card } from '../../components/ui';

export default function HistoryPage() {
    const [transactions, setTransactions] = useState([]);

    useEffect(() => {
        const load = async () => {
            const data = await storage.getTransactions();
            setTransactions(data);
        };
        load();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transaction History</h1>
                    <p className="text-gray-500 dark:text-gray-400">Recent customer entries</p>
                </div>
            </div>

            <Card className="overflow-hidden bg-white dark:bg-neutral-900 shadow-sm border border-gray-200 dark:border-neutral-800">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 dark:bg-neutral-950 text-gray-500 uppercase font-semibold">
                            <tr>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Stylist</th>
                                <th className="px-6 py-4">Services</th>
                                <th className="px-6 py-4">Payment</th>
                                <th className="px-6 py-4 text-right">Amount</th>
                                <th className="px-6 py-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-neutral-800">
                            {transactions.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-gray-400 italic">
                                        No transactions found.
                                    </td>
                                </tr>
                            ) : (
                                transactions.map((t) => (
                                    <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-neutral-800/50 transition-colors">
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                                            {new Date(t.timestamp).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                            {t.stylistName}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300 max-w-xs truncate">
                                            {t.services.map(s => s.name).join(', ')}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-gray-400 px-2.5 py-1 rounded text-xs font-bold uppercase">
                                                {t.paymentMethod}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right font-bold text-gray-900 dark:text-white">
                                            ₹{(t.finalAmount || 0).toFixed(2)}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link to={`/print-bill/${t.id}`} className="text-amber-600 hover:text-amber-700 font-medium text-sm">
                                                Print
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
