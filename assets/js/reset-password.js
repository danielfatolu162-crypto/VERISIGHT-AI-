// assets/js/reset-password.js

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("resetPasswordForm");
    const button = document.querySelector(".signin-btn");

    if (!form || !button) {
        console.error("Form or button not found.");
        return;
    }

    const originalButton = button.innerHTML;

    // ==========================
    // Loading Functions
    // ==========================
    function startLoading() {

        button.disabled = true;

        button.innerHTML = `
            <span>
                <i class="fa-solid fa-spinner fa-spin"></i>
                Resetting Password...
            </span>
        `;

    }

    function stopLoading() {

        button.disabled = false;

        button.innerHTML = originalButton;

    }

    // Reset button when page loads
    stopLoading();

    // Reset button if user returns with browser Back button
    window.addEventListener("pageshow", () => {
        stopLoading();
    });

    // ==========================
    // Submit Form
    // ==========================
    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        const password = document.getElementById("password").value.trim();
        const confirmPassword = document.getElementById("confirmPassword").value.trim();

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const token = params.get("token");

        startLoading();

        try {

            const response = await fetch(
                "https://verisight-api-8r6g.onrender.com/api/auth/reset-password",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        token,
                        password
                    })
                }
            );

            const data = await response.json();

            if (data.success) {

                alert("Password reset successful!");

                window.location.href = "signin.html";
                return;

            }

            stopLoading();

            alert(data.message || "Unable to reset password.");

        } catch (error) {

            console.error(error);

            stopLoading();

            alert("Server Error");

        }

    });

});