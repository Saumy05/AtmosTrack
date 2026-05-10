import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCGbI7usPCMxmNrh4T78CL5O0Bj-Sjrt50",
  authDomain: "atmostrack-7493c.firebaseapp.com",
  projectId: "atmostrack-7493c",
  storageBucket: "atmostrack-7493c.firebasestorage.app",
  messagingSenderId: "156288743813",
  appId: "1:156288743813:web:43ef208764065938276cec",
  measurementId: "G-HRW4SQ0TJL"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
