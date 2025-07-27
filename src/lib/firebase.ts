// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  projectId: "jejak-juara",
  appId: "1:601013425884:web:e8e634a69c099326ca4619",
  storageBucket: "jejak-juara.firebasestorage.app",
  apiKey: "AIzaSyDelwmAkg9AJ3O5aHpHU2IrMsCLBqEoMTo",
  authDomain: "jejak-juara.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "601013425884",
  databaseURL: "https://jejak-juara-default-rtdb.asia-southeast1.firebasedatabase.app",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
