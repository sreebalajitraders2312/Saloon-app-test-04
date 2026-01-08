import { useState, useEffect } from 'react';
import { storage } from '../../lib/storage';
import { Plus, Edit2, Trash2, Scissors } from 'lucide-react';
import { Button, Card } from '../../components/ui';

export default function ServicesPage() {
    const [services, setServices] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingService, setEditingService] = useState(null);

    // Form State
    const [formData, setFormData] = useState({ name: '', price: '', duration: '' });

    const loadServices = async () => {
        const data = await storage.getServices();
        setServices(data);
    };

    useEffect(() => {
        loadServices();
    }, []);

    const handleOpenModal = (service = null) => {
        if (service) {
            setEditingService(service);
            setFormData({ name: service.name, price: service.price, duration: service.duration });
        } else {
            setEditingService(null);
            setFormData({ name: '', price: '', duration: '' });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const serviceData = {
            ...formData,
            price: Number(formData.price),
            duration: Number(formData.duration)
        };

        if (editingService) {
            // Edit
            await storage.updateService(editingService.id, serviceData);
        } else {
            // Add
            await storage.addService(serviceData);
        }

        setIsModalOpen(false);
        loadServices();
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this service?')) {
            await storage.deleteService(id);
            loadServices();
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Services</h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage your saloon services and pricing</p>
                </div>
                <Button onClick={() => handleOpenModal()}>
                    <Plus size={20} />
                    Add Service
                </Button>
            </div>

            <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                    <Card key={service.id} className="p-6 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-lg">
                                    <Scissors size={24} />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white">{service.name}</h3>
                                    <span className="text-sm text-gray-500">{service.duration} mins</span>
                                </div>
                            </div>
                            <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-3 py-1 rounded-full font-bold text-sm">
                                ₹{service.price}
                            </span>
                        </div>

                        <div className="flex gap-2 border-t border-gray-100 dark:border-neutral-800 pt-4 mt-2">
                            <Button variant="secondary" className="flex-1 justify-center text-sm" onClick={() => handleOpenModal(service)}>
                                <Edit2 size={16} /> Edit
                            </Button>
                            <Button variant="danger" className="px-3" onClick={() => handleDelete(service.id)}>
                                <Trash2 size={16} />
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <Card className="w-full max-w-md p-6 bg-white dark:bg-neutral-900 shadow-2xl animate-in fade-in zoom-in duration-200">
                        <h2 className="text-xl font-bold mb-4 dark:text-white">
                            {editingService ? 'Edit Service' : 'Add New Service'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Service Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg px-4 py-2 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price (₹)</label>
                                    <input
                                        type="number"
                                        required
                                        min="0"
                                        className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg px-4 py-2 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Duration (min)</label>
                                    <input
                                        type="number"
                                        required
                                        min="5"
                                        step="5"
                                        className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg px-4 py-2 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                        value={formData.duration}
                                        onChange={e => setFormData({ ...formData, duration: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <Button type="button" variant="secondary" className="flex-1 justify-center" onClick={() => setIsModalOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" variant="primary" className="flex-1 justify-center">
                                    Save Service
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}
