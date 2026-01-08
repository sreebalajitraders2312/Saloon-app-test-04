import { useState } from 'react';
import { Download, FileText, Calendar } from 'lucide-react';
import { storage } from '../../lib/storage';
import { Card, Button } from '../../components/ui';

export default function ExportPage() {
    // Default to first day of current month and today
    const today = new Date().toISOString().split('T')[0];
    const firstDay = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

    const [dateRange, setDateRange] = useState({
        from: firstDay,
        to: today
    });

    const handleExportJSON = async () => {
        const [services, stylists, transactions] = await Promise.all([
            storage.getServices(),
            storage.getStylists(),
            storage.getTransactions()
        ]);

        const data = {
            services,
            stylists,
            transactions,
            exportedAt: new Date().toISOString()
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        downloadFile(blob, `saloon-backup-${new Date().toISOString().split('T')[0]}.json`);
    };

    const handleExportCSV = async () => {
        const allTransactions = await storage.getTransactions();

        // Filter by Date Range (Compare string YYYY-MM-DD to avoid timezone issues)
        const filteredTransactions = allTransactions.filter(t => {
            const tDate = new Date(t.timestamp).toLocaleDateString('en-CA'); // YYYY-MM-DD
            return tDate >= dateRange.from && tDate <= dateRange.to;
        });

        if (!filteredTransactions.length) {
            alert("No transactions found for the selected date range.");
            return;
        }

        // Define CSV Headers
        const headers = ['Date', 'Stylist Name', 'Customer Name', 'Services', 'Payment Method', 'Subtotal', 'Discount %', 'Final Amount'];

        // Convert Data to CSV Rows
        const rows = filteredTransactions.map(t => {
            const date = new Date(t.timestamp).toLocaleDateString();
            const services = (t.services || []).map(s => s.name).join('; '); // Safe navigation

            // Helper to escape CSV fields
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

        // Add BOM for Excel UTF-8 compatibility
        const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
        downloadFile(blob, `saloon-report-${dateRange.from}-to-${dateRange.to}.csv`);
    };

    const downloadFile = (blob, filename) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 mt-10">
            <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Data Export</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">
                    Download your data for backup or reporting purposes.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* JSON Export */}
                <Card className="p-8 flex flex-col items-center justify-center text-center bg-white dark:bg-neutral-900 border-2 border-dashed border-gray-200 dark:border-neutral-800 hover:border-blue-500 transition-colors">
                    <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center mb-6 text-blue-600 dark:text-blue-400">
                        <Download size={32} />
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">System Backup (JSON)</h3>
                    <p className="text-gray-500 text-sm mb-6 min-h-[40px]">
                        Complete dump of all database tables. Use this for backing up your system.
                    </p>

                    <Button onClick={handleExportJSON} size="lg" className="w-full justify-center bg-blue-600 hover:bg-blue-500">
                        Download Backup
                    </Button>
                </Card>

                {/* CSV Export */}
                <Card className="p-8 flex flex-col text-center bg-white dark:bg-neutral-900 border-2 border-dashed border-gray-200 dark:border-neutral-800 hover:border-green-500 transition-colors">
                    <div className="mx-auto w-16 h-16 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mb-6 text-green-600 dark:text-green-400">
                        <FileText size={32} />
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Sales Report (CSV)</h3>

                    {/* Date Range Selectors */}
                    <div className="w-full grid grid-cols-2 gap-3 mb-6 bg-gray-50 dark:bg-neutral-800 p-3 rounded-lg border border-gray-100 dark:border-neutral-700">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1 text-left">From</label>
                            <input
                                type="date"
                                className="w-full bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded px-2 py-1 text-sm dark:text-white focus:outline-none focus:border-green-500"
                                value={dateRange.from}
                                onChange={(e) => setDateRange(prev => ({ ...prev, from: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 mb-1 text-left">To</label>
                            <input
                                type="date"
                                className="w-full bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700 rounded px-2 py-1 text-sm dark:text-white focus:outline-none focus:border-green-500"
                                value={dateRange.to}
                                onChange={(e) => setDateRange(prev => ({ ...prev, to: e.target.value }))}
                            />
                        </div>
                    </div>

                    <Button onClick={handleExportCSV} size="lg" className="w-full justify-center bg-green-600 hover:bg-green-500 shadow-green-900/20">
                        Download Report
                    </Button>
                </Card>
            </div>
        </div>
    );
}
