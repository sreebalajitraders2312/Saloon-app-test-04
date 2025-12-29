import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storage } from '../../lib/storage';
import { Button } from '../../components/ui';
import { Printer, ArrowLeft, CheckCircle } from 'lucide-react';

export default function PrintBillPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [transaction, setTransaction] = useState(null);
    const [config, setConfig] = useState({
        shopName: 'Loading...',
        addressLine1: '',
        addressLine2: '',
        phone: '',
        footerMessage: ''
    });

    useEffect(() => {
        const load = async () => {
            // Load Transaction
            const allTrans = await storage.getTransactions();
            const trans = allTrans.find(t => t.id === id);

            // Load Receipt Config
            const savedConfig = await storage.getReceiptConfig();

            if (trans) setTransaction(trans);
            if (savedConfig) setConfig(savedConfig);

            // Auto-print delay
            if (trans) {
                setTimeout(() => {
                    window.print();
                }, 500);
            }
        };
        load();
    }, [id]);

    if (!transaction) return <div className="p-10 text-center">Loading Receipt...</div>;

    const {
        stylistName,
        services,
        subtotal,
        discountAmount,
        tipAmount,
        finalAmount,
        paymentMethod,
        splitDetails,
        timestamp
    } = transaction;

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-neutral-900 flex flex-col items-center justify-center p-4">

            {/* NO-PRINT CONTROLS */}
            <div className="mb-6 flex gap-4 print:hidden">
                <Button onClick={() => navigate('/receptionist')} variant="secondary">
                    <ArrowLeft size={18} className="mr-2" /> Back to Dashboard
                </Button>
                <Button onClick={() => window.print()}>
                    <Printer size={18} className="mr-2" /> Print Again
                </Button>
            </div>

            {/* RECEIPT CARD */}
            <div className="bg-white text-black p-8 w-full max-w-sm shadow-xl rounded-none print:shadow-none print:w-full print:max-w-none">

                {/* Header */}
                <div className="text-center border-b-2 border-dashed border-gray-300 pb-4 mb-4">
                    <h1 className="text-2xl font-bold uppercase tracking-wider">{config.shopName}</h1>
                    {config.addressLine1 && <p className="text-sm text-gray-500">{config.addressLine1}</p>}
                    {config.addressLine2 && <p className="text-sm text-gray-500">{config.addressLine2}</p>}
                    {config.phone && <p className="text-sm text-gray-500">Tel: {config.phone}</p>}
                </div>

                {/* Info */}
                <div className="mb-4 text-sm">
                    <div className="flex justify-between">
                        <span className="text-gray-500">Date:</span>
                        <span>{new Date(timestamp).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Time:</span>
                        <span>{new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="flex justify-between mt-1">
                        <span className="text-gray-500">Stylist:</span>
                        <span className="font-medium">{stylistName}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">Receipt #:</span>
                        <span>{id.slice(-6)}</span>
                    </div>
                </div>

                {/* Items */}
                <div className="border-t border-b border-gray-200 py-3 mb-4 space-y-2">
                    {services.map((s, i) => (
                        <div key={i} className="flex justify-between text-sm">
                            <span>{s.name}</span>
                            <span>₹{s.price.toFixed(2)}</span>
                        </div>
                    ))}
                </div>

                {/* Totals */}
                <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Subtotal</span>
                        <span>₹{subtotal.toFixed(2)}</span>
                    </div>

                    {discountAmount > 0 && (
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>Discount</span>
                            <span>- ₹{discountAmount.toFixed(2)}</span>
                        </div>
                    )}

                    {tipAmount > 0 && (
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>Tip</span>
                            <span>+ ₹{tipAmount.toFixed(2)}</span>
                        </div>
                    )}

                    <div className="flex justify-between text-lg font-bold border-t border-dashed border-gray-300 pt-2 mt-2">
                        <span>Total Paid</span>
                        <span>₹{finalAmount.toFixed(2)}</span>
                    </div>
                </div>

                {/* Payment Breakdown */}
                <div className="text-center text-xs text-gray-500 border-t border-gray-200 pt-3">
                    <p className="uppercase font-bold mb-1">Payment Mode: {paymentMethod}</p>
                    {paymentMethod === 'split' && splitDetails && (
                        <p>Cash: ₹{splitDetails.cash} | Digital: ₹{splitDetails.digital}</p>
                    )}
                </div>

                {/* Footer */}
                <div className="text-center mt-8 text-xs text-gray-400 whitespace-pre-wrap">
                    {config.footerMessage}
                </div>

            </div>
        </div>
    );
}
