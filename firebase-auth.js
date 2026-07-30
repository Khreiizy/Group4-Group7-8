// firebase-auth.js — Firebase Authentication initialization for Crustella
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDJFLPpVt3a4Rpp0lju-UO55ijvZIPykRM",
  authDomain: "sweet-crumbs-bakery-c4996.firebaseapp.com",
  projectId: "sweet-crumbs-bakery-c4996",
  storageBucket: "sweet-crumbs-bakery-c4996.appspot.com",
  messagingSenderId: "374945140422",
  appId: "1:374945140422:web:c3a679328840e1c56c51c7",
  measurementId: "G-34SBJV7ZW2"
};

// Guard against re-initializing the app twice if both firebase.js and
// firebase-auth.js happen to load on the same page.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

export { auth };
