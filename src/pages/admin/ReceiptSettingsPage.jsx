import { useState, useEffect } from 'react';
import { storage } from '../../lib/storage';
import { Card, Button } from '../../components/ui';
import { Save, Receipt, Building, Phone, MessageSquare } from 'lucide-react';

export default function ReceiptSettingsPage() {
    const [config, setConfig] = useState({
        shopName: '',
        addressLine1: '',
        addressLine2: '',
        phone: '',
        footerMessage: ''
    });

    useEffect(() => {
        const load = async () => {
            const saved = await storage.getReceiptConfig();
            if (saved) setConfig(saved);
        };
        load();
    }, []);

    const handleSave = async () => {
        await storage.saveReceiptConfig(config);
        alert('Receipt settings saved successfully!');
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Receipt className="text-amber-600" /> Receipt Settings
                </h1>
                <p className="text-gray-500 dark:text-gray-400">Customize your print receipt details</p>
            </div>

            <Card className="p-8 space-y-6">

                {/* Shop Name */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Shop Name <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                        <Building className="absolute left-3 top-2.5 text-gray-400" size={18} />
                        <input
                            type="text"
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:border-amber-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
                            placeholder="My Saloon"
                            value={config.shopName}
                            onChange={(e) => setConfig({ ...config, shopName: e.target.value })}
                        />
                    </div>
                </div>

                {/* Address */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                            Address Line 1
                        </label>
                        <input
                            type="text"
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-amber-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
                            placeholder="123 Street Name"
                            value={config.addressLine1}
                            onChange={(e) => setConfig({ ...config, addressLine1: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                            Address Line 2 (City, Zip)
                        </label>
                        <input
                            type="text"
                            className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-amber-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
                            placeholder="City, State"
                            value={config.addressLine2}
                            onChange={(e) => setConfig({ ...config, addressLine2: e.target.value })}
                        />
                    </div>
                </div>

                {/* Phone */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Contact Phone
                    </label>
                    <div className="relative">
                        <Phone className="absolute left-3 top-2.5 text-gray-400" size={18} />
                        <input
                            type="text"
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:border-amber-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
                            placeholder="+91 00000 00000"
                            value={config.phone}
                            onChange={(e) => setConfig({ ...config, phone: e.target.value })}
                        />
                    </div>
                </div>

                {/* Footer Message */}
                <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Footer Message
                    </label>
                    <div className="relative">
                        <MessageSquare className="absolute left-3 top-2.5 text-gray-400" size={18} />
                        <textarea
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:border-amber-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white h-24"
                            placeholder="Thank you message..."
                            value={config.footerMessage}
                            onChange={(e) => setConfig({ ...config, footerMessage: e.target.value })}
                        />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">This text appears at the bottom of the printed bill.</p>
                </div>

                <div className="pt-4">
                    <Button onClick={handleSave} className="w-full justify-center py-3 text-lg font-bold">
                        <Save size={20} className="mr-2" /> Save Settings
                    </Button>
                </div>

            </Card>

            {/* Preview Hint */}
            <div className="text-center text-sm text-gray-400">
                Changes will reflect on the next bill you print.
            </div>
        </div>
    );
}
