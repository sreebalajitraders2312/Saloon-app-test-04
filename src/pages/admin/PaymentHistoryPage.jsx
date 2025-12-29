import { useState, useEffect } from 'react';
import { storage } from '../../lib/storage';
import { Link } from 'react-router-dom';
import { Card, Button } from '../../components/ui';
import { Calendar, Search, Edit2, Trash2, Download, Save, X, Printer } from 'lucide-react';

export default function PaymentHistoryPage() {
    const today = new Date().toISOString().split('T')[0];
    const firstDay = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

    const [dateRange, setDateRange] = useState({ from: firstDay, to: today });
    const [transactions, setTransactions] = useState([]);
    const [filteredTransactions, setFilteredTransactions] = useState([]);
    const [totals, setTotals] = useState({ cash: 0, digital: 0, total: 0 });

    // Edit State
    const [editingTransaction, setEditingTransaction] = useState(null);
    const [editForm, setEditForm] = useState(null);

    const loadTransactions = async () => {
        const allTrans = await storage.getTransactions();
        setTransactions(allTrans);
    };

    useEffect(() => {
        loadTransactions();
    }, []);

    useEffect(() => {
        // ... (filtering logic remains same, just depends on transactions)
        const fromDate = new Date(dateRange.from);
        const toDate = new Date(dateRange.to);
        toDate.setHours(23, 59, 59, 999);

        const filtered = transactions.filter(t => {
            const tDate = new Date(t.timestamp);
            return tDate >= fromDate && tDate <= toDate;
        });

        // Calculate Totals for Range
        let tCash = 0;
        let tDigital = 0;
        let tTotal = 0;

        filtered.forEach(t => {
            tTotal += (t.finalAmount || 0);

            if (t.paymentMethod === 'cash') {
                tCash += t.finalAmount;
            } else if (t.paymentMethod === 'digital') {
                tDigital += t.finalAmount;
            } else if (t.paymentMethod === 'split' && t.splitDetails) {
                tCash += (t.splitDetails.cash || 0);
                tDigital += (t.splitDetails.digital || 0);
            }
        });

        setTotals({ cash: tCash, digital: tDigital, total: tTotal });
        setFilteredTransactions(filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));

    }, [transactions, dateRange]);

    // HANDLERS
    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this transaction? This cannot be undone.')) {
            await storage.deleteTransaction(id);
            loadTransactions();
        }
    };

    const startEdit = (transaction) => {
        setEditingTransaction(transaction.id);
        setEditForm({
            customerName: transaction.customerName,
            paymentMethod: transaction.paymentMethod,
            finalAmount: transaction.finalAmount,
            splitDetails: transaction.splitDetails || { cash: 0, digital: 0 }
        });
    };

    const saveEdit = async () => {
        if (!editForm) return;

        // Basic Total Validation for Split
        if (editForm.paymentMethod === 'split') {
            const sum = parseFloat(editForm.splitDetails.cash) + parseFloat(editForm.splitDetails.digital);
            if (Math.abs(sum - parseFloat(editForm.finalAmount)) > 0.5) {
                alert(`Split amounts must equal Total Amount (${editForm.finalAmount})`);
                return;
            }
        }

        await storage.updateTransaction(editingTransaction, editForm);

        setEditingTransaction(null);
        setEditForm(null);
        loadTransactions();
    };

    const handleExportCSV = () => {
        if (!filteredTransactions.length) {
            alert("No transactions to export.");
            return;
        }

        const headers = ['Date', 'Time', 'Customer', 'Stylist', 'Services', 'Payment Method', 'Amount', 'Cash', 'Digital'];

        const rows = filteredTransactions.map(t => {
            const date = new Date(t.timestamp).toLocaleDateString();
            const time = new Date(t.timestamp).toLocaleTimeString();
            const services = t.services.map(s => s.name).join('; ');

            let cash = 0, digital = 0;
            if (t.paymentMethod === 'cash') cash = t.finalAmount;
            else if (t.paymentMethod === 'digital') digital = t.finalAmount;
            else if (t.paymentMethod === 'split' && t.splitDetails) {
                cash = t.splitDetails.cash;
                digital = t.splitDetails.digital;
            }

            return [
                date,
                time,
                `"${t.customerName}"`,
                `"${t.stylistName}"`,
                `"${services}"`,
                t.paymentMethod,
                t.finalAmount,
                cash,
                digital
            ].join(',');
        });

        const csvContent = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `payment-history-${dateRange.from}-${dateRange.to}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Payment History</h1>
                    <p className="text-gray-500 dark:text-gray-400">View and manage transaction records</p>
                </div>
                <Button onClick={handleExportCSV} variant="secondary">
                    <Download size={18} className="mr-2" /> Export CSV
                </Button>
            </div>

            {/* Filters & Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="p-6 lg:col-span-1">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                        <Calendar size={18} /> Date Range
                    </h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">From</label>
                            <input
                                type="date"
                                className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg px-3 py-2 text-sm dark:text-white"
                                value={dateRange.from}
                                onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1">To</label>
                            <input
                                type="date"
                                className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg px-3 py-2 text-sm dark:text-white"
                                value={dateRange.to}
                                onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                            />
                        </div>
                    </div>
                </Card>

                <Card className="p-6 lg:col-span-2 flex flex-col justify-center">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-6">Summary for Selected Range</h3>
                    <div className="grid grid-cols-3 gap-6 text-center">
                        <div>
                            <p className="text-xs font-bold uppercase text-gray-400">Cash Received</p>
                            <p className="text-2xl font-bold text-emerald-600 mt-1">₹{totals.cash.toFixed(2)}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold uppercase text-gray-400">Digital Received</p>
                            <p className="text-2xl font-bold text-indigo-600 mt-1">₹{totals.digital.toFixed(2)}</p>
                        </div>
                        <div className="border-l border-gray-200 dark:border-neutral-800 pl-6">
                            <p className="text-xs font-bold uppercase text-gray-400">Total Revenue</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">₹{totals.total.toFixed(2)}</p>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Transactions Table */}
            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-neutral-800/50 border-b border-gray-100 dark:border-neutral-800">
                                <th className="p-4 text-sm font-semibold text-gray-500">Date/Time</th>
                                <th className="p-4 text-sm font-semibold text-gray-500">Customer</th>
                                <th className="p-4 text-sm font-semibold text-gray-500">Stylist</th>
                                <th className="p-4 text-sm font-semibold text-gray-500">Services</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 text-center">Payment</th>
                                <th className="p-4 text-sm font-semibold text-gray-500 text-right">Amount</th>
                                <th className="p-4 text-sm font-semibold text-gray-500">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTransactions.length > 0 ? filteredTransactions.map((t) => (
                                <tr key={t.id} className="border-b border-gray-50 dark:border-neutral-800 last:border-0 hover:bg-gray-50 dark:hover:bg-neutral-800/50 transition-colors">
                                    {/* Date */}
                                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                                        <div className="font-medium text-gray-900 dark:text-white">
                                            {new Date(t.timestamp).toLocaleDateString()}
                                        </div>
                                        <div className="text-xs">
                                            {new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </div>
                                    </td>

                                    {/* Customer (Editable) */}
                                    <td className="p-4 text-sm font-medium text-gray-900 dark:text-white">
                                        {editingTransaction === t.id ? (
                                            <input
                                                className="w-full border rounded px-1 py-1"
                                                value={editForm.customerName}
                                                onChange={e => setEditForm({ ...editForm, customerName: e.target.value })}
                                            />
                                        ) : (
                                            t.customerName || 'Walk-in'
                                        )}
                                    </td>

                                    {/* Stylist */}
                                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden">
                                                <div className="w-full h-full bg-amber-500/20 text-amber-600 flex items-center justify-center text-xs font-bold">
                                                    {t.stylistName[0]}
                                                </div>
                                            </div>
                                            {t.stylistName}
                                        </div>
                                    </td>

                                    {/* Services */}
                                    <td className="p-4 text-sm text-gray-600 dark:text-gray-400">
                                        {t.services.length > 1 ? (
                                            <div className="group relative cursor-help">
                                                <span>{t.services[0].name} +{t.services.length - 1} more</span>
                                                <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-48 bg-gray-900 text-white text-xs rounded p-2 z-10 shadow-lg">
                                                    {t.services.map(s => s.name).join(', ')}
                                                </div>
                                            </div>
                                        ) : (
                                            t.services[0]?.name
                                        )}
                                    </td>

                                    {/* Payment Method (Editable) */}
                                    <td className="p-4 text-center">
                                        {editingTransaction === t.id ? (
                                            <select
                                                className="border rounded px-1 py-1 text-xs"
                                                value={editForm.paymentMethod}
                                                onChange={e => setEditForm({ ...editForm, paymentMethod: e.target.value })}
                                            >
                                                <option value="cash">Cash</option>
                                                <option value="digital">Digital</option>
                                                <option value="split">Split</option>
                                            </select>
                                        ) : (
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                                                ${t.paymentMethod === 'cash' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : ''}
                                                ${t.paymentMethod === 'digital' ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400' : ''}
                                                ${t.paymentMethod === 'split' ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' : ''}
                                            `}>
                                                {t.paymentMethod}
                                            </span>
                                        )}
                                        {t.paymentMethod === 'split' && t.splitDetails && editingTransaction !== t.id && (
                                            <div className="text-[10px] text-gray-400 mt-1">
                                                C: {t.splitDetails.cash} | D: {t.splitDetails.digital}
                                            </div>
                                        )}
                                    </td>

                                    {/* Amount (Editable) */}
                                    <td className="p-4 text-sm font-bold text-right text-gray-900 dark:text-white">
                                        {editingTransaction === t.id ? (
                                            <input
                                                type="number"
                                                className="w-20 border rounded px-1 py-1 text-right"
                                                value={editForm.finalAmount}
                                                onChange={e => setEditForm({ ...editForm, finalAmount: Number(e.target.value) })}
                                            />
                                        ) : (
                                            `₹${t.finalAmount.toFixed(2)}`
                                        )}
                                    </td>

                                    {/* Actions */}
                                    <td className="p-4 text-right">
                                        {editingTransaction === t.id ? (
                                            <div className="flex justify-end gap-2">
                                                <button onClick={saveEdit} className="text-green-600 hover:text-green-700">
                                                    <Save size={18} />
                                                </button>
                                                <button onClick={() => setEditingTransaction(null)} className="text-gray-500 hover:text-gray-700">
                                                    <X size={18} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex justify-end gap-2 text-gray-400">
                                                <Link to={`/print-bill/${t.id}`} className="hover:text-blue-600 transition-colors" title="Print Receipt">
                                                    <Printer size={16} />
                                                </Link>
                                                <button onClick={() => startEdit(t)} className="hover:text-amber-600 transition-colors" title="Edit Entry">
                                                    <Edit2 size={16} />
                                                </button>
                                                <button onClick={() => handleDelete(t.id)} className="hover:text-red-600 transition-colors" title="Delete Entry">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="7" className="p-12 text-center text-gray-400">
                                        No transactions found for this period.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card >
        </div >
    );
}
