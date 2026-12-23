const form = document.getElementById("resetPasswordForm");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        alert("Passwords do not match.");
        return;
    }

    // Get token from URL
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/reset-password",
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
        } else {
            alert(data.message);
        }

    } catch (err) {
        console.error(err);
        alert("Server Error");
    }
});