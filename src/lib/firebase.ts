import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDgr0HXTN2DKQI6b2E_856n85no4rdSF4A",
  authDomain: "impactful-task-phnbb.firebaseapp.com",
  projectId: "impactful-task-phnbb",
  storageBucket: "impactful-task-phnbb.firebasestorage.app",
  messagingSenderId: "17296773374",
  appId: "1:17296773374:web:e41719f2dcfe476ae415af"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore with the custom database ID from config
export const db = getFirestore(app, "ai-studio-8ac793f1-843d-4596-a3a3-b4c61cc95a33");

// Initialize Auth
export const auth = getAuth(app);

// Test Firestore connection as required by firebase-integration skill
async function testConnection() {
  try {
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration or network status.", error);
    }
  }
}
testConnection();
