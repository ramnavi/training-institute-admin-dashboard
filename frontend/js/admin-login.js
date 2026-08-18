const adminLoginForm =
    document.getElementById("adminLoginForm");


adminLoginForm.addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();


        const username =
            document.getElementById("username").value;

        const password =
            document.getElementById("password").value;

        const loginMessage =
            document.getElementById("loginMessage");


        try {

            const response = await fetch(
                "http://127.0.0.1:8000/api/admin/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                }
            );


            const result = await response.json();

            console.log("Login response:", result);


            if (result.success) {

                // Save JWT token

                localStorage.setItem(
                    "adminToken",
                    result.access_token
                );


                loginMessage.textContent =
                    "Login successful!";


                // Go to admin dashboard

                window.location.href = "admin.html";

            } else {

                loginMessage.textContent =
                    "Invalid username or password.";

            }

        } catch (error) {

            console.error("Login error:", error);

            loginMessage.textContent =
                "Unable to connect to the server.";

        }

    }
);