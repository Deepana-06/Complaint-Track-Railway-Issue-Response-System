// firebaseConfig.js
// Import the required Firebase SDK modules
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase configuration object
const firebaseConfig = {
  apiKey: "AIzaSyAth9C58p4ues2bKlJSx4pZE47SaxQqauo",
  authDomain: "jpro-firebase.firebaseapp.com",
  projectId: "jpro-firebase",
  storageBucket: "jpro-firebase.firebasestorage.app",
  messagingSenderId: "747381925733",
  appId: "1:747381925733:web:372a903a009406635b638c",
  measurementId: "G-WHT8YLLE30",
};

// Initialize Firebase only once
const app = initializeApp(firebaseConfig);

// Initialize Analytics (optional, if used in your project)
let analytics;
if (typeof window !== "undefined") {
  analytics = getAnalytics(app);
}

// Initialize Firebase services
export const auth = getAuth(app); // Authentication service
export const db = getFirestore(app); // Firestore service

// Export the initialized app and analytics (if needed)
export { app, analytics };
