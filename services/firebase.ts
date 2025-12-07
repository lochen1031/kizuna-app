import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// 注意：將 API Key 放在前端程式碼中是 Firebase 的標準做法。
// 為了確保資料安全，請務必在 Firebase Console 的 Firestore Rules 中設定權限：
// allow read, write: if request.auth != null;
const firebaseConfig = {
  apiKey: "AIzaSyBywN3xmQI4XCJIQaG27pbDIPXtsPuziHw",
  authDomain: "kizuna-12755.firebaseapp.com",
  projectId: "kizuna-12755",
  storageBucket: "kizuna-12755.firebasestorage.app",
  messagingSenderId: "977830516064",
  appId: "1:977830516064:web:56a138771011c09313ba05",
  measurementId: "G-Y9EN8JZZ2Y"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);