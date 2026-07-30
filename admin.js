import { auth } from "./firebase-auth.js";

import {
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

const loginForm = document.getElementById("adminLogin");

if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = document
            .getElementById("adminUsername")
            .value
            .trim();

        const password = document
            .getElementById("adminPassword")
            .value;

        if (!email || !password) {

            alert("Please enter email and password.");
            return;

        }

        try {

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            // Save login
            sessionStorage.setItem(
                "adminLoggedIn",
                "true"
            );

            // Trigger dashboard intro
            sessionStorage.setItem(
                "playDashboardIntro",
                "true"
            );

            // Redirect
            window.location.href = "dashboard.html";

        }

        catch (error) {

            console.error(error);

            switch (error.code) {

                case "auth/invalid-credential":
                case "auth/wrong-password":
                case "auth/user-not-found":

                    alert("Invalid email or password.");
                    break;

                case "auth/invalid-email":

                    alert("Invalid email format.");
                    break;

                case "auth/too-many-requests":

                    alert("Too many failed attempts. Please try again later.");
                    break;

                default:

                    alert(error.message);

            }

        }

    });

}

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {

    logoutBtn.addEventListener("click", async (e) => {

        e.preventDefault();

        try {

            await signOut(auth);

            sessionStorage.removeItem("adminLoggedIn");
            sessionStorage.removeItem("playDashboardIntro");

            window.location.href = "login.html";

        }

        catch (error) {

            console.error(error);

            alert("Logout failed.");

        }

    });

}