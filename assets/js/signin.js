// assets/js/signin.js

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("signinForm");
    const button = form.querySelector(".signin-btn");
    const messageBox = document.getElementById("messageBox");

    // -----------------------------
    // Reset button
    // -----------------------------
    function stopLoading() {
        button.disabled = false;
        button.innerHTML = `
            Sign In
            <i class="fa-solid fa-arrow-right"></i>
        `;
    }

    // Make sure button is normal whenever page opens
    stopLoading();

    // -----------------------------
    // Show Error
    // -----------------------------
    function showError(message) {
        if (!messageBox) return;

        messageBox.className = "message-box error";
        messageBox.textContent = message;
    }

    // -----------------------------
    // Clear Message
    // -----------------------------
    function clearMessage() {
        if (!messageBox) return;

        messageBox.className = "message-box";
        messageBox.textContent = "";
    }

    // -----------------------------
    // If page is restored from Back button
    // -----------------------------
    window.addEventListener("pageshow", () => {
        stopLoading();
        form.reset();
        clearMessage();
    });

    // -----------------------------
    // Sign In
    // -----------------------------
    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        clearMessage();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        button.disabled = true;
        button.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Signing In...
        `;

        try {

            const response = await fetch("https://verisight-api-8r6g.onrender.com/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (data.success) {

                localStorage.setItem("token", data.token);

                localStorage.setItem(
                    "verisight_user",
                    JSON.stringify({
                        fullName: data.user.fullname,
                        email: data.user.email,
                        avatarUrl: ""
                    })
                );

                window.location.href = "../dashboard/dashboard.html";
                return;
            }

            showError(data.message || "Invalid email or password.");

        } catch (error) {

            console.error(error);

            showError("Unable to connect to the server.");

        }

        stopLoading();

    });

});