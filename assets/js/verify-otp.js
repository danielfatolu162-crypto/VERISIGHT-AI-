document.addEventListener("DOMContentLoaded", () => {

    // Auto-fill email from URL
    const params = new URLSearchParams(window.location.search);
    const savedEmail = params.get("email");

    if (savedEmail) {
        document.getElementById("email").value = savedEmail;
    }

    const form = document.getElementById("otpForm");
    const messageBox = document.getElementById("messageBox");

    function showMessage(type, message) {
        messageBox.className = `message-box ${type}`;
        messageBox.innerHTML = message;
    }

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const otp = document.getElementById("otp").value.trim();

        if (!email || !otp) {
            showMessage("error", "Please enter your email and OTP.");
            return;
        }

        try {

            const response = await fetch(
                "https://verisight-api-8r6g.onrender.com/api/auth/verify-otp",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        otp
                    })
                }
            );

            const data = await response.json();

            if (data.success) {

                showMessage("success", "✅ Email verified successfully!");

                setTimeout(() => {

                    window.location.href = "signin.html";

                }, 1500);

            } else {

                showMessage("error", data.message);

            }

        } catch (error) {

            console.error(error);

            showMessage("error", "Unable to connect to the server.");

        }

    });

});