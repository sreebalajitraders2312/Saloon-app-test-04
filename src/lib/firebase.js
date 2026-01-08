// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyA0YoVpJXkVPDy9iAPkNIB7pjrOXUUCSho",
    authDomain: "saloon-test-db.firebaseapp.com",
    projectId: "saloon-test-db",
    storageBucket: "saloon-test-db.firebasestorage.app",
    messagingSenderId: "479515760686",
    appId: "1:479515760686:web:5de5533095460ceb1727bf",
    measurementId: "G-RDLPPBG6ZV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const firebaseStorage = getStorage(app);
