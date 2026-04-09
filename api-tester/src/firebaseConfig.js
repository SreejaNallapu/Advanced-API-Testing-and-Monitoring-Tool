import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "YOUR_COPIED_KEY",
  authDomain: "api-monitor-druv-124.firebaseapp.com",
  projectId: "api-monitor-druv-124",
  storageBucket: "api-monitor-druv-124.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);