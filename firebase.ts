// Import the functions you need from the SDKs you need
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { getReactNativePersistence } from "@react-native-firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getApps, initializeApp } from "firebase/app";
import { initializeAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDQkU_gdAFZkTFilkv2yyVyijdy-irynYo",
  authDomain: "notes-app-with-login.firebaseapp.com",
  projectId: "notes-app-with-login",
  storageBucket: "notes-app-with-login.firebasestorage.app",
  messagingSenderId: "111996785739",
  appId: "1:111996785739:web:5784608d2bb009075a29ce",
  measurementId: "G-459D5Z6V0J"
};

// Initialize Firebase
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
export const db = getFirestore(app);
