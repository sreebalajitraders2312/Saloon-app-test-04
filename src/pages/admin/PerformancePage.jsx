import { useState, useEffect } from 'react';
import { storage } from '../../lib/storage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, Button } from '../../components/ui';
import { Calendar, Users, Download } from 'lucide-react';

export default function PerformancePage() {
    const [dailyData, setDailyData] = useState([]);
    const [stylistData, setStylistData] = useState([]);

    // Filters State
    const today = new Date().toISOString().split('T')[0];
    const lastMonth = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toISOString().split('T')[0];

    const [dateRange, setDateRange] = useState({ from: lastMonth, to: today });
    const [allStylists, setAllStylists] = useState([]);
    const [selectedStylistIds, setSelectedStylistIds] = useState([]);
    const [filteredData, setFilteredData] = useState([]);

    useEffect(() => {
        const init = async () => {
            // Initial Load of Stylists
            const stylists = await storage.getStylists();
            setAllStylists(stylists);
            // Select all by default
            setSelectedStylistIds(stylists.map(s => s.id));
        };
        init();
    }, []);

    useEffect(() => {
        const loadStats = async () => {
            const transactions = await storage.getTransactions();

            // Filter Transactions by Date
            const fromDate = new Date(dateRange.from);
            const toDate = new Date(dateRange.to);
            toDate.setHours(23, 59, 59, 999);

            const filteredTransactions = transactions.filter(t => {
                const tDate = new Date(t.timestamp);
                return tDate >= fromDate && tDate <= toDate;
            });

            // 1. Daily Revenue (in Range)
            const dateMap = {};
            // Iterate through filtered transactions to build daily map
            setFilteredData(filteredTransactions); // Store for export

            filteredTransactions.forEach(t => {
                const dateStr = new Date(t.timestamp).toDateString();
                if (!dateMap[dateStr]) dateMap[dateStr] = 0;
                // Only count if stylist is selected
                if (selectedStylistIds.includes(t.stylistId)) {
                    dateMap[dateStr] += (t.finalAmount || 0);
                }
            });

            const dailyStats = Object.keys(dateMap).map(dateStr => ({
                name: dateStr.split(' ').slice(1, 3).join(' '), // "Dec 27"
                dateObj: new Date(dateStr),
                revenue: dateMap[dateStr]
            })).sort((a, b) => a.dateObj - b.dateObj);

            // 2. Revenue by Stylist (Filtered by selection)
            const stylistStats = allStylists
                .filter(s => selectedStylistIds.includes(s.id))
                .map(s => {
                    const sTransactions = filteredTransactions.filter(t => t.stylistId === s.id);
                    const revenue = sTransactions.reduce((acc, t) => acc + (t.finalAmount || 0), 0);
                    return {
                        name: s.name,
                        revenue
                    };
                })
                .sort((a, b) => b.revenue - a.revenue);

            setDailyData(dailyStats);
            setStylistData(stylistStats);
        };

        if (allStylists.length > 0) {
            loadStats();
        }

    }, [dateRange, selectedStylistIds, allStylists]);

    const toggleStylist = (id) => {
        if (selectedStylistIds.includes(id)) {
            setSelectedStylistIds(selectedStylistIds.filter(sid => sid !== id));
        } else {
            setSelectedStylistIds([...selectedStylistIds, id]);
        }
    };

    const toggleAllStylists = (check) => {
        if (check) {
            setSelectedStylistIds(allStylists.map(s => s.id));
        } else {
            setSelectedStylistIds([]);
        }
    };

    const handleExport = () => {
        if (filteredData.length === 0) {
            alert("No data to export for selected range.");
            return;
        }

        // Define headers
        const headers = ['Date', 'Stylist Name', 'Customer Name', 'Services', 'Payment Method', 'Subtotal', 'Discount %', 'Final Amount'];

        // Convert Data to CSV Rows
        const rows = filteredData.map(t => {
            const date = new Date(t.timestamp).toLocaleDateString();
            const services = (t.services || []).map(s => s.name).join('; ');

            const safe = (str) => `"${(str || '').toString().replace(/"/g, '""')}"`;

            return [
                safe(date),
                safe(t.stylistName),
                safe(t.customerName || 'Walk-in'),
                safe(services),
                safe(t.paymentMethod),
                t.subtotal,
                t.discountPercent || 0,
                t.finalAmount
            ].join(',');
        });

        const csvContent = [headers.join(','), ...rows].join('\n');

        // Add BOM
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });

        // Download
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `performance-data-${dateRange.from}-to-${dateRange.to}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Performance Tracking</h1>
                <p className="text-gray-500 dark:text-gray-400">Analyze revenue and staff performance</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Filters Panel (Left/Top) */}
                <div className="xl:col-span-1 space-y-6">
                    <Card className="p-6">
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

                        <Button
                            variant="secondary"
                            className="w-full justify-center mt-4 border-gray-200 dark:border-neutral-700"
                            onClick={handleExport}
                        >
                            <Download size={16} />
                            Export Data (CSV)
                        </Button>
                    </Card>

                    <Card className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Users size={18} /> Stylists
                            </h3>
                            <button
                                className="text-xs text-amber-600 font-medium hover:underline"
                                onClick={() => toggleAllStylists(selectedStylistIds.length !== allStylists.length)}
                            >
                                {selectedStylistIds.length === allStylists.length ? 'Unselect All' : 'Select All'}
                            </button>
                        </div>

                        <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                            {allStylists.map(stylist => (
                                <label key={stylist.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-neutral-800 rounded-lg cursor-pointer transition-colors">
                                    <input
                                        type="checkbox"
                                        className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-gray-300"
                                        checked={selectedStylistIds.includes(stylist.id)}
                                        onChange={() => toggleStylist(stylist.id)}
                                    />
                                    <div className="flex items-center gap-2">
                                        <img src={stylist.photo} className="w-6 h-6 rounded-full" />
                                        <span className="text-sm font-medium dark:text-gray-200">{stylist.name}</span>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </Card>
                </div>

                {/* Charts Panel (Right/Bottom) */}
                <div className="xl:col-span-2 space-y-8">
                    <Card className="p-6">
                        <h3 className="text-lg font-bold mb-6 text-gray-900 dark:text-white">Daily Revenue</h3>
                        {dailyData.length > 0 ? (
                            <div className="h-80 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={dailyData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                        <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                                        <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                                        <Tooltip
                                            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                        />
                                        <Bar dataKey="revenue" fill="#F59E0B" radius={[4, 4, 0, 0]} barSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-80 flex items-center justify-center text-gray-400 italic">
                                No data for selected range.
                            </div>
                        )}
                    </Card>

                    <Card className="p-6">
                        <h3 className="text-lg font-bold mb-6 text-gray-900 dark:text-white">Revenue by Selected Stylists</h3>
                        {stylistData.length > 0 ? (
                            <div className="h-80 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stylistData} layout="vertical">
                                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#E5E7EB" />
                                        <XAxis type="number" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                                        <YAxis dataKey="name" type="category" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} width={100} />
                                        <Tooltip
                                            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                                        />
                                        <Bar dataKey="revenue" fill="#8B5CF6" radius={[0, 4, 4, 0]} barSize={20} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-80 flex items-center justify-center text-gray-400 italic">
                                No stylists selected relative to data range.
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}
