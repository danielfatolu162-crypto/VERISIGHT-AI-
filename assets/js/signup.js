// assets/js/signup.js

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("signupForm");
    const button = document.querySelector(".submit-btn");
    const buttonLabel = button.querySelector(".btn-label");
    const spinner = button.querySelector(".btn-spinner");
    const messageBox = document.getElementById("messageBox");

    // ==========================================
    // SHOW / HIDE PASSWORD
    // ==========================================

    const toggleButtons = document.querySelectorAll(".toggle-password");

    toggleButtons.forEach(button => {

        button.addEventListener("click", () => {

            const input = button.parentElement.querySelector("input");
            const icon = button.querySelector("i");

            if (input.type === "password") {

                input.type = "text";
                icon.classList.replace("fa-eye", "fa-eye-slash");

            } else {

                input.type = "password";
                icon.classList.replace("fa-eye-slash", "fa-eye");

            }

        });

    });

    function showMessage(type, message) {
        messageBox.className = `message-box ${type}`;
        messageBox.innerHTML = message;
    }

    function clearMessage() {
        messageBox.className = "message-box";
        messageBox.innerHTML = "";
    }

    // ==========================================
    // PASSWORD STRENGTH
    // ==========================================

    const passwordInput = document.getElementById("password");
    const strengthBars = document.querySelectorAll(".strength span");
    const strengthText = document.querySelector(".strength-text");

    passwordInput.addEventListener("input", () => {

        const password = passwordInput.value;

        let score = 0;

        if (password.length >= 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        strengthBars.forEach(bar => {
            bar.style.background = "#39496c";
        });

        switch (score) {

            case 1:
                strengthBars[0].style.background = "#ff4d4f";
                strengthText.textContent = "Weak";
                strengthText.style.color = "#ff4d4f";
                break;

            case 2:
                strengthBars[0].style.background = "#ff9800";
                strengthBars[1].style.background = "#ff9800";
                strengthText.textContent = "Fair";
                strengthText.style.color = "#ff9800";
                break;

            case 3:
                strengthBars[0].style.background = "#00b894";
                strengthBars[1].style.background = "#00b894";
                strengthBars[2].style.background = "#00b894";
                strengthText.textContent = "Good";
                strengthText.style.color = "#00b894";
                break;

            case 4:
                strengthBars.forEach(bar => {
                    bar.style.background = "#2ee6a6";
                });
                strengthText.textContent = "Strong";
                strengthText.style.color = "#2ee6a6";
                break;

            default:
                strengthText.textContent = "";
        }

    });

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

    // Reset button when page loads
    stopLoading();

    // Reset page when user comes back
    window.addEventListener("pageshow", () => {

        stopLoading();
        form.reset();
        clearMessage();

    });
        // ==========================================
    // SIGN UP
    // ==========================================

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        clearMessage();

        const fullname = document.getElementById("fullName").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const terms = document.getElementById("terms").checked;

        // Validate fields
        if (!fullname || !email || !password || !confirmPassword) {
            showMessage("error", "Please fill in all fields.");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("error", "Passwords do not match.");
            return;
        }

        if (!terms) {
            showMessage("error", "Please accept the Terms & Privacy Policy.");
            return;
        }

        startLoading();

        try {

            const response = await fetch("https://verisight-api-8r6g.onrender.com/api/auth/register", {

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

                stopLoading();

                window.location.href =
                    `verify-otp.html?email=${encodeURIComponent(email)}`;

                return;

            }

            showMessage(
                "error",
                data.message || "Registration failed."
            );

            stopLoading();

        } catch (error) {

            console.error(error);

            showMessage(
                "error",
                "Unable to connect to the server."
            );

            stopLoading();

        }

    });
        // ==========================================
    // LIVE VALIDATION
    // ==========================================

    const fullNameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const confirmPasswordInput = document.getElementById("confirmPassword");

    function setError(input) {

        const group = input.closest(".input-group");

        if (!group) return;

        group.classList.remove("success");
        group.classList.add("error");

    }

    function setSuccess(input) {

        const group = input.closest(".input-group");

        if (!group) return;

        group.classList.remove("error");
        group.classList.add("success");

    }

    // Full Name
    fullNameInput.addEventListener("input", () => {

        if (fullNameInput.value.trim().length >= 3) {
            setSuccess(fullNameInput);
        } else {
            setError(fullNameInput);
        }

    });

    // Email
    emailInput.addEventListener("input", () => {

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (emailRegex.test(emailInput.value.trim())) {
            setSuccess(emailInput);
        } else {
            setError(emailInput);
        }

    });

    // Password
    passwordInput.addEventListener("input", () => {

        if (passwordInput.value.length >= 8) {
            setSuccess(passwordInput);
        } else {
            setError(passwordInput);
        }

    });

    // Confirm Password
    confirmPasswordInput.addEventListener("input", () => {

        if (
            confirmPasswordInput.value !== "" &&
            confirmPasswordInput.value === passwordInput.value
        ) {

            setSuccess(confirmPasswordInput);

        } else {

            setError(confirmPasswordInput);

        }

    });

});