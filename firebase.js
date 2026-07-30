// firebase.js — Realtime Database initialization for Crustella
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/12.16.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDJFLPpVt3a4Rpp0lju-UO55ijvZIPykRM",
  authDomain: "sweet-crumbs-bakery-c4996.firebaseapp.com",
  databaseURL: "https://sweet-crumbs-bakery-c4996-default-rtdb.firebaseio.com",
  projectId: "sweet-crumbs-bakery-c4996",
  storageBucket: "sweet-crumbs-bakery-c4996.appspot.com",
  messagingSenderId: "374945140422",
  appId: "1:374945140422:web:c3a679328840e1c56c51c7",
  measurementId: "G-34SBJV7ZW2"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export { app, database };
