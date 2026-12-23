// assets/js/signup.js

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("signupForm");
    const button = document.querySelector(".submit-btn");
    const buttonLabel = button.querySelector(".btn-label");
    const spinner = button.querySelector(".btn-spinner");
    const messageBox = document.getElementById("messageBox");

    function showMessage(type, message) {
        messageBox.className = `message-box ${type}`;
        messageBox.innerHTML = message;
    }

    function clearMessage() {
        messageBox.className = "message-box";
        messageBox.innerHTML = "";
    }

    function startLoading() {
        button.disabled = true;
        buttonLabel.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Creating Account...
        `;
        spinner.style.display = "block";
    }

    function stopLoading() {
        button.disabled = false;
        buttonLabel.innerHTML = `
            Create Account
            <i class="fa-solid fa-arrow-right"></i>
        `;
        spinner.style.display = "none";
    }

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        clearMessage();

        const fullname = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const terms = document.getElementById("terms").checked;

        if (!fullname || !email || !password || !confirmPassword) {
            return showMessage("error", "Please fill in all fields.");
        }

        if (password !== confirmPassword) {
            return showMessage("error", "Passwords do not match.");
        }

        if (!terms) {
            return showMessage("error", "Please accept the Terms & Privacy Policy.");
        }

        startLoading();

        try {

            const response = await fetch("http://localhost:5000/api/auth/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullname,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (data.success) {

                form.reset();

                window.location.href = "signin.html";
                return;

            }

            showMessage("error", data.message || "Registration failed.");
            stopLoading();

        } catch (error) {

            console.error(error);

            showMessage("error", "Unable to connect to the server.");
            stopLoading();

        }

    });

});