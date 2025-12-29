import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../../lib/storage';
import { Check, User, Scissors, DollarSign, Printer, X } from 'lucide-react';
import { Card, Button } from '../../components/ui';

export default function NewEntryPage() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: Stylist, 2: Services, 3: Review/Pay
    const [stylists, setStylists] = useState([]);
    const [services, setServices] = useState([]);

    // Selection State
    const [selectedStylist, setSelectedStylist] = useState(null);
    const [selectedServices, setSelectedServices] = useState([]);

    // Payment State
    const [paymentAmount, setPaymentAmount] = useState(0);
    const [paymentMethod, setPaymentMethod] = useState('cash'); // 'cash' | 'digital' | 'split'
    const [splitAmounts, setSplitAmounts] = useState({ cash: '', digital: '' });

    useEffect(() => {
        const load = async () => {
            const allStylists = await storage.getStylists();
            setStylists(allStylists.filter(s => s.active));
            const allServices = await storage.getServices();
            setServices(allServices);
        };
        load();
    }, []);

    // Calculations
    const subtotal = selectedServices.reduce((acc, s) => acc + s.price, 0);

    // Auto-set payment amount to subtotal when services change (reset)
    useEffect(() => {
        setPaymentAmount(subtotal);
    }, [subtotal]);

    // Smart Logic: Tip vs Discount
    let discountAmount = 0;
    let tipAmount = 0;

    if (paymentAmount < subtotal) {
        discountAmount = subtotal - paymentAmount;
    } else if (paymentAmount > subtotal) {
        tipAmount = paymentAmount - subtotal;
    }

    // Reset split amounts when payment amount changes
    useEffect(() => {
        if (paymentMethod === 'split') {
            setSplitAmounts({ cash: '', digital: '' });
        }
    }, [paymentAmount, paymentMethod]);

    const toggleService = (service) => {
        if (selectedServices.find(s => s.id === service.id)) {
            setSelectedServices(selectedServices.filter(s => s.id !== service.id));
        } else {
            setSelectedServices([...selectedServices, service]);
        }
    };

    const handleFinalize = async () => {
        if (!selectedStylist || selectedServices.length === 0) return;

        // Validation for Split
        let finalSplit = null;
        if (paymentMethod === 'split') {
            const cash = parseFloat(splitAmounts.cash) || 0;
            const digital = parseFloat(splitAmounts.digital) || 0;

            // Allow small float difference
            if (Math.abs((cash + digital) - paymentAmount) > 0.5) {
                alert(`Split amounts (₹${cash + digital}) must equal Total (₹${paymentAmount.toFixed(2)})`);
                return;
            }
            finalSplit = { cash, digital };
        }

        const transaction = {
            id: Date.now().toString(), // Generates ID here to use for navigation
            stylistId: selectedStylist.id,
            stylistName: selectedStylist.name,
            services: selectedServices,
            subtotal: subtotal,
            discountAmount: discountAmount,
            tipAmount: tipAmount,
            finalAmount: paymentAmount, // Store fully paid amount for history
            revenue: paymentAmount - tipAmount, // Actual revenue logic
            paymentMethod,
            splitDetails: finalSplit,
            customerName: 'Walk-in',
            timestamp: new Date().toISOString()
        };

        // Note: storage.addTransaction usually adds ID if missing. 
        // We will modify storage.js slightly or just rely on it overwriting if it checks, 
        // but actually storage.addTransaction in our mock implementation (lines 56-60 of storage.js) 
        // ALWAYS overwrites ID: `const newTransaction = { ...transaction, id: Date.now().toString(), ... };`
        // So we need to fetch the returned transaction to get the ID.

        // Let's rely on storage.addTransaction return value.
        const savedTransaction = await storage.addTransaction(transaction);

        navigate(`/print-bill/${savedTransaction.id}`);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 min-h-[calc(100vh-100px)]">
            {/* Left Panel: Flow */}
            <div className="lg:col-span-2 space-y-6">

                {/* Step 1: Stylist */}
                <section>
                    <div className="flex items-center gap-3 mb-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${step >= 1 ? 'bg-amber-600' : 'bg-gray-300'}`}>1</div>
                        <h2 className="text-xl font-bold dark:text-white">Select Stylist</h2>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {stylists.map(stylist => (
                            <div
                                key={stylist.id}
                                onClick={() => { setSelectedStylist(stylist); setStep(2); }}
                                className={`cursor-pointer rounded-xl p-4 border-2 transition-all ${selectedStylist?.id === stylist.id
                                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                                    : 'border-transparent bg-white dark:bg-neutral-800 hover:border-gray-200'
                                    }`}
                            >
                                <img src={stylist.photo} alt={stylist.name} className="w-16 h-16 rounded-full mx-auto mb-2 object-cover" />
                                <p className="text-center font-medium dark:text-white">{stylist.name}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Step 2: Services */}
                {step >= 2 && (
                    <section className="animate-in slide-in-from-bottom-4 duration-500">
                        <div className="flex items-center gap-3 mb-4 mt-8">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${step >= 2 ? 'bg-amber-600' : 'bg-gray-300'}`}>2</div>
                            <h2 className="text-xl font-bold dark:text-white">Select Services</h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {services.map(service => {
                                const isSelected = selectedServices.find(s => s.id === service.id);
                                return (
                                    <div
                                        key={service.id}
                                        onClick={() => toggleService(service)}
                                        className={`cursor-pointer rounded-xl p-4 border transition-all flex justify-between items-center ${isSelected
                                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                                            : 'border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 hover:border-amber-300'
                                            }`}
                                    >
                                        <div>
                                            <p className="font-medium dark:text-white">{service.name}</p>
                                            <p className="text-sm text-gray-500">{service.duration} mins</p>
                                        </div>
                                        <p className="font-bold text-amber-600 dark:text-amber-500">₹{service.price}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}
            </div>

            {/* Right Panel: Summary */}
            <div className="lg:col-span-1">
                <Card className="sticky top-24 p-6 bg-white dark:bg-neutral-900 shadow-xl border-t-4 border-t-amber-500">
                    <h2 className="text-xl font-bold mb-6 flex items-center gap-2 dark:text-white">
                        <DollarSign className="text-amber-500" />
                        Bill Summary
                    </h2>

                    <div className="space-y-4 mb-6">
                        {selectedStylist && (
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-500">Stylist</span>
                                <span className="font-medium dark:text-white">{selectedStylist.name}</span>
                            </div>
                        )}

                        <div className="border-t border-dashed border-gray-200 dark:border-neutral-700 my-2" />

                        {selectedServices.map(s => (
                            <div key={s.id} className="flex justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-300">{s.name}</span>
                                <span className="font-medium dark:text-white">₹{s.price}</span>
                            </div>
                        ))}

                        {selectedServices.length === 0 && (
                            <p className="text-sm text-gray-400 italic text-center py-4">No services selected</p>
                        )}
                    </div>

                    <div className="space-y-3 bg-gray-50 dark:bg-neutral-800 p-4 rounded-lg mb-6">
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-500">Bill Total (Subtotal)</span>
                            <span className="font-bold dark:text-white">₹{subtotal}</span>
                        </div>

                        {/* Payment Amount Input */}
                        <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-900 dark:text-white font-bold">Payment Amount</span>
                            <div className="relative w-24">
                                <span className="absolute left-2 top-1 text-gray-500 text-xs">₹</span>
                                <input
                                    type="number"
                                    min="0"
                                    className="w-full bg-white dark:bg-neutral-700 border border-gray-200 dark:border-neutral-600 rounded px-2 pl-5 py-1 text-right focus:outline-none focus:border-amber-500 font-bold text-gray-900 dark:text-white"
                                    value={paymentAmount}
                                    onChange={e => setPaymentAmount(parseFloat(e.target.value) || 0)}
                                />
                            </div>
                        </div>

                        {/* Calculated Fields */}
                        {discountAmount > 0 && (
                            <div className="flex justify-between text-sm text-green-600">
                                <span>Discount Applied</span>
                                <span>- ₹{discountAmount.toFixed(2)}</span>
                            </div>
                        )}
                        {tipAmount > 0 && (
                            <div className="flex justify-between text-sm text-amber-600">
                                <span>Tip (Extra)</span>
                                <span>+ ₹{tipAmount.toFixed(2)}</span>
                            </div>
                        )}

                        <div className="flex justify-between text-lg font-bold border-t border-gray-200 dark:border-neutral-700 pt-3 mt-1">
                            <span className="dark:text-white">Total Received</span>
                            <span className="text-amber-600 dark:text-amber-500">₹{paymentAmount.toFixed(2)}</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Payment Method</label>
                            <div className="flex gap-2">
                                {['cash', 'digital', 'split'].map(method => (
                                    <button
                                        key={method}
                                        onClick={() => setPaymentMethod(method)}
                                        className={`flex-1 py-2 text-xs font-bold rounded uppercase border transition-all ${paymentMethod === method
                                            ? 'bg-amber-600 text-white border-amber-600'
                                            : 'bg-transparent text-gray-500 border-gray-200 hover:border-gray-400'
                                            }`}
                                    >
                                        {method}
                                    </button>
                                ))}
                            </div>

                            {/* SPLIT INPUTS */}
                            {paymentMethod === 'split' && (
                                <div className="grid grid-cols-2 gap-3 mb-2 mt-3">
                                    <div>
                                        <label className="text-xs text-gray-500">Cash</label>
                                        <div className="relative">
                                            <span className="absolute left-2 top-1.5 text-gray-400 text-sm">₹</span>
                                            <input
                                                type="number"
                                                className="w-full pl-6 pr-2 py-1 border rounded text-sm focus:outline-none focus:border-amber-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
                                                value={splitAmounts.cash}
                                                onChange={e => setSplitAmounts({ ...splitAmounts, cash: e.target.value })}
                                                placeholder="0"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-500">Digital</label>
                                        <div className="relative">
                                            <span className="absolute left-2 top-1.5 text-gray-400 text-sm">₹</span>
                                            <input
                                                type="number"
                                                className="w-full pl-6 pr-2 py-1 border rounded text-sm focus:outline-none focus:border-amber-500 dark:bg-neutral-800 dark:border-neutral-700 dark:text-white"
                                                value={splitAmounts.digital}
                                                onChange={e => setSplitAmounts({ ...splitAmounts, digital: e.target.value })}
                                                placeholder="0"
                                            />
                                        </div>
                                    </div>
                                    <div className="col-span-2 text-xs text-right text-gray-400">
                                        Need: {paymentAmount.toFixed(2)} | Current: {((parseFloat(splitAmounts.cash) || 0) + (parseFloat(splitAmounts.digital) || 0)).toFixed(2)}
                                    </div>
                                </div>
                            )}
                        </div>

                        <Button
                            onClick={handleFinalize}
                            disabled={!selectedStylist || selectedServices.length === 0 || paymentAmount <= 0}
                            className="w-full justify-center py-4 text-lg font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Printer size={20} />
                            Finalize & Print
                        </Button>
                    </div>
                </Card>
            </div>
        </div>
    );
}
