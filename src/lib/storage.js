import { db } from './firebase';
import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    query,
    orderBy,
    setDoc,
    getDoc
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { firebaseStorage } from './firebase';

const STORAGE_KEYS = {
    SERVICES: 'services',
    STYLISTS: 'stylists',
    TRANSACTIONS: 'transactions',
    RECEIPT: 'receipt_config',
    USERS: 'users'
};

// Helper to convert snapshot to array
const snapshotToData = (snapshot) => {
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const storage = {
    KEYS: STORAGE_KEYS,

    // Services
    getServices: async () => {
        const q = query(collection(db, STORAGE_KEYS.SERVICES));
        const snapshot = await getDocs(q);
        return snapshotToData(snapshot);
    },
    addService: async (service) => {
        const { id, ...data } = service; // Remove ID if present, let Firestore generate or use it
        // If we want to preserve ID, use setDoc. But easier to let Firestore generate.
        // For seeds, we might want specific IDs.
        const docRef = await addDoc(collection(db, STORAGE_KEYS.SERVICES), data);
        return { id: docRef.id, ...data };
    },
    updateService: async (id, data) => {
        const docRef = doc(db, STORAGE_KEYS.SERVICES, id);
        await updateDoc(docRef, data);
    },
    deleteService: async (id) => {
        const docRef = doc(db, STORAGE_KEYS.SERVICES, id);
        await deleteDoc(docRef);
    },

    // Stylists
    getStylists: async () => {
        const q = query(collection(db, STORAGE_KEYS.STYLISTS));
        const snapshot = await getDocs(q);
        return snapshotToData(snapshot);
    },
    addStylist: async (stylist) => {
        const docRef = await addDoc(collection(db, STORAGE_KEYS.STYLISTS), stylist);
        return { id: docRef.id, ...stylist };
    },
    updateStylist: async (id, data) => {
        const docRef = doc(db, STORAGE_KEYS.STYLISTS, id);
        await updateDoc(docRef, data);
    },
    deleteStylist: async (id) => {
        const docRef = doc(db, STORAGE_KEYS.STYLISTS, id);
        await deleteDoc(docRef);
    },

    // Transactions
    getTransactions: async () => {
        // Default sort by timestamp desc
        const q = query(collection(db, STORAGE_KEYS.TRANSACTIONS), orderBy('timestamp', 'desc'));
        const snapshot = await getDocs(q);
        return snapshotToData(snapshot);
    },
    addTransaction: async (transaction) => {
        const newTrans = { ...transaction, timestamp: new Date().toISOString() };
        // If ID is manually generated (like in NewEntryPage), we can use it, or let Firestore generate.
        // Let's use Firestore ID.
        if (newTrans.id) delete newTrans.id;

        const docRef = await addDoc(collection(db, STORAGE_KEYS.TRANSACTIONS), newTrans);
        return { id: docRef.id, ...newTrans };
    },
    updateTransaction: async (id, data) => {
        const docRef = doc(db, STORAGE_KEYS.TRANSACTIONS, id);
        await updateDoc(docRef, data);
    },
    deleteTransaction: async (id) => {
        const docRef = doc(db, STORAGE_KEYS.TRANSACTIONS, id);
        await deleteDoc(docRef);
    },

    // Receipt Config (Single Doc)
    getReceiptConfig: async () => {
        const docRef = doc(db, STORAGE_KEYS.RECEIPT, 'main');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data();
        } else {
            // Return default
            return {
                shopName: 'Saloon Name',
                addressLine1: '123 Fashion Street',
                addressLine2: 'City, State',
                phone: '+91 98765 43210',
                footerMessage: 'Thank you for visiting!\nPlease come again.'
            };
        }
    },
    saveReceiptConfig: async (config) => {
        const docRef = doc(db, STORAGE_KEYS.RECEIPT, 'main');
        await setDoc(docRef, config);
    },

    // Init (Seeding)
    init: async () => {
        // Check if services exist, if not seed
        const services = await storage.getServices();
        if (services.length === 0) {
            const initialServices = [
                { name: 'Haircut (Men)', price: 30, duration: 30 },
                { name: 'Haircut (Women)', price: 50, duration: 60 },
                { name: 'Facial', price: 40, duration: 45 },
                { name: 'Hair Color', price: 80, duration: 120 },
            ];
            for (const s of initialServices) await storage.addService(s);
        }

        const stylists = await storage.getStylists();
        if (stylists.length === 0) {
            const initialStylists = [
                { name: 'Alice', photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice', active: true },
                { name: 'Bob', photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob', active: true },
                { name: 'Charlie', photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie', active: true },
            ];
            for (const s of initialStylists) await storage.addStylist(s);
        }
    },

    // File Upload
    uploadFile: async (file, path = 'stylists') => {
        if (file.size > 2 * 1024 * 1024) {
            throw new Error("File size exceeds 2MB limit.");
        }

        const storageRef = ref(firebaseStorage, `uploads/${path}/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        return await getDownloadURL(snapshot.ref);
    }
};

export const KEYS = STORAGE_KEYS;
