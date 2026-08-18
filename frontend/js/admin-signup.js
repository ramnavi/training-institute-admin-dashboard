const API_URL = "http://127.0.0.1:8000";

const token = localStorage.getItem("adminToken");


// ========================================
// CHECK ADMIN LOGIN
// ========================================

if (!token) {

    alert("Please login as an admin first.");

    window.location.href =
        "admin-login.html";

}


// ========================================
// GET ELEMENTS
// ========================================

const signupForm =
    document.getElementById("adminSignupForm");

const signupMessage =
    document.getElementById("signupMessage");


// ========================================
// ADMIN CREATE
// ========================================

signupForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const username =
            document.getElementById("username")
                .value
                .trim();

        const password =
            document.getElementById("password")
                .value;

        const confirmPassword =
            document.getElementById("confirmPassword")
                .value;


        signupMessage.textContent = "";


        // ========================================
        // PASSWORD MATCH
        // ========================================

        if (password !== confirmPassword) {

            signupMessage.textContent =
                "Passwords do not match.";

            return;
        }


        // ========================================
        // PASSWORD LENGTH
        // ========================================

        if (password.length < 6) {

            signupMessage.textContent =
                "Password must contain at least 6 characters.";

            return;
        }


        const button =
            signupForm.querySelector("button");


        button.disabled = true;

        button.textContent = "Creating...";


        try {

            // ========================================
            // CREATE ADMIN REQUEST
            // ========================================

            const response =
                await fetch(
                    `${API_URL}/api/admin/signup`,
                    {
                        method: "POST",

                        headers: {

                            "Authorization":
                                `Bearer ${token}`,

                            "Content-Type":
                                "application/json"

                        },

                        body: JSON.stringify({

                            username: username,

                            password: password

                        })

                    }
                );


            // ========================================
            // READ RESPONSE
            // ========================================

            const result =
                await response.json();


            // ========================================
            // TOKEN INVALID
            // ========================================

            if (response.status === 401) {

                localStorage.removeItem(
                    "adminToken"
                );

                alert(
                    "Session expired. Please login again."
                );

                window.location.href =
                    "admin-login.html";

                return;
            }


            // ========================================
            // ERROR
            // ========================================

            if (!response.ok) {

                signupMessage.textContent =
                    result.detail ||
                    "Unable to create admin.";

                return;
            }


            // ========================================
            // SUCCESS
            // ========================================

            signupMessage.textContent =
                "Admin account created successfully!";


            signupForm.reset();


        } catch (error) {

            console.error(
                "Admin creation error:",
                error
            );

            signupMessage.textContent =
                "Unable to connect to server.";

        } finally {

            button.disabled = false;

            button.textContent =
                "Create Admin";

        }

    }
);

