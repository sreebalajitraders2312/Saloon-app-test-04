import { useState, useEffect } from 'react';
import { storage } from '../../lib/storage';
import { Plus, Trash2, User, Power, Edit } from 'lucide-react';
import { Button, Card } from '../../components/ui';

export default function StylistsPage() {
    const [stylists, setStylists] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', photo: '' });
    const [editingId, setEditingId] = useState(null);

    const loadStylists = async () => {
        const data = await storage.getStylists();
        setStylists(data);
    };

    useEffect(() => {
        loadStylists();
    }, []);

    const handleEdit = (stylist) => {
        setFormData({ name: stylist.name, photo: stylist.photo });
        setEditingId(stylist.id);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            let finalPhoto = formData.photo;

            // Generate seed if no photo provided
            if (!finalPhoto || finalPhoto.trim() === '') {
                const seed = formData.name.replace(/\s+/g, '');
                finalPhoto = `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
            }

            const stylistData = {
                name: formData.name,
                photo: finalPhoto,
                active: true, // Default active
            };

            if (editingId) {
                await storage.updateStylist(editingId, stylistData);
            } else {
                await storage.addStylist({
                    ...stylistData,
                    joinedAt: new Date().toISOString()
                });
            }

            closeModal();
            loadStylists();
        } catch (error) {
            alert("Error saving stylist: " + error.message);
        }
    };

    const closeModal = () => {
        setFormData({ name: '', photo: '' });
        setEditingId(null);
        setIsModalOpen(false);
    };

    const handleToggleActive = async (stylist) => {
        await storage.updateStylist(stylist.id, { active: !stylist.active });
        loadStylists();
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to deactivate/remove this stylist?')) {
            await storage.deleteStylist(id);
            loadStylists();
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Stylists</h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage your team members</p>
                </div>
                <Button onClick={() => { closeModal(); setIsModalOpen(true); }}>
                    <Plus size={20} />
                    Add Stylist
                </Button>
            </div>

            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {stylists.map((stylist) => (
                    <Card key={stylist.id} className="p-6 flex flex-col items-center text-center hover:shadow-md transition-shadow group relative">
                        <button
                            onClick={() => handleEdit(stylist)}
                            className="absolute top-2 right-2 p-2 text-gray-400 hover:text-amber-500 transition-colors bg-transparent hover:bg-amber-50 rounded-full"
                            title="Edit Stylist"
                        >
                            <Edit size={16} />
                        </button>
                        <div className="relative mb-4">
                            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-gray-100 dark:border-neutral-800 shadow-sm group-hover:border-amber-500 transition-colors">
                                <img src={stylist.photo} alt={stylist.name} className="w-full h-full object-cover" />
                            </div>
                            <div className={`absolute bottom-1 right-1 w-5 h-5 rounded-full border-2 border-white dark:border-neutral-900 ${stylist.active ? 'bg-green-500' : 'bg-gray-400'}`} />
                        </div>

                        <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-1">{stylist.name}</h3>
                        <p className="text-sm text-gray-500 mb-4">Stylist</p>

                        <Button
                            variant="secondary"
                            className={`w-full justify-center mb-2 ${stylist.active ? 'text-green-600' : 'text-gray-400'}`}
                            onClick={() => handleToggleActive(stylist)}
                        >
                            <Power size={16} /> {stylist.active ? 'On Shift' : 'Off Shift'}
                        </Button>
                        <Button variant="danger" className="w-full justify-center bg-transparent hover:bg-red-50 text-red-500 shadow-none border border-red-200 dark:border-red-900/30 dark:hover:bg-red-900/20" onClick={() => handleDelete(stylist.id)}>
                            <Trash2 size={16} /> Remove
                        </Button>
                    </Card>
                ))}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <Card className="w-full max-w-md p-6 bg-white dark:bg-neutral-900 shadow-2xl animate-in fade-in zoom-in duration-200">
                        <h2 className="text-xl font-bold mb-4 dark:text-white">{editingId ? 'Edit Stylist' : 'Add New Stylist'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg px-4 py-2 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. Sarah Jones"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Photo URL (Optional)</label>
                                <input
                                    type="url"
                                    className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg px-4 py-2 dark:text-white focus:ring-2 focus:ring-amber-500 outline-none"
                                    value={formData.photo}
                                    onChange={e => setFormData({ ...formData, photo: e.target.value })}
                                    placeholder="https://example.com/photo.jpg"
                                />
                                <p className="text-xs text-gray-500 mt-1">Leave blank to generate a default avatar.</p>
                            </div>

                            {formData.photo && (
                                <div className="flex justify-center mt-2">
                                    <div className="w-16 h-16 rounded-full overflow-hidden border border-gray-200">
                                        <img
                                            src={formData.photo}
                                            alt="Preview"
                                            className="w-full h-full object-cover"
                                            onError={(e) => { e.target.style.display = 'none' }}
                                            onLoad={(e) => { e.target.style.display = 'block' }}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 mt-6">
                                <Button type="button" variant="secondary" className="flex-1 justify-center" onClick={closeModal}>
                                    Cancel
                                </Button>
                                <Button type="submit" variant="primary" className="flex-1 justify-center">
                                    {editingId ? 'Save Changes' : 'Add Stylist'}
                                </Button>
                            </div>
                        </form>
                    </Card>
                </div>
            )}
        </div>
    );
}
