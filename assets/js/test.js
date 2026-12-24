// ===============================
// VeriSight AI - Forgot Password
// ===============================

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("forgotForm");
    const formView = document.getElementById("formView");
    const successView = document.getElementById("successView");
    const sentTo = document.getElementById("sentTo");

    const resendBtn = document.getElementById("resendBtn");
    const changeEmailBtn = document.getElementById("changeEmailBtn");

    // Submit Button
    const submitBtn = form.querySelector("button");
    const originalBtn = submitBtn.innerHTML;

    let currentEmail = "";

    // ==========================
    // Loading Functions
    // ==========================

    function startLoading() {

        submitBtn.disabled = true;

        submitBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Sending Link...
        `;

    }

    function stopLoading() {

        submitBtn.disabled = false;

        submitBtn.innerHTML = originalBtn;

    }

    // ==========================
    // SEND RESET LINK
    // ==========================

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        // Prevent double click
        if (submitBtn.disabled) return;

        currentEmail = document.getElementById("email").value.trim();

        if (!currentEmail) {
            alert("Please enter your email.");
            return;
        }

        startLoading();

        try {

            const response = await fetch(
                "https://verisight-api-8r6g.onrender.com/api/auth/forgot-password",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: currentEmail
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {

                stopLoading();

                alert(data.message);

                return;

            }

            // Development only
            localStorage.setItem("resetToken", data.resetToken);

            sentTo.textContent = currentEmail;

            formView.hidden = true;
            successView.hidden = false;

            successView.focus();

            submitBtn.innerHTML = `
                <i class="fa-solid fa-check"></i>
                Email Sent
            `;

            console.log("Reset Token:", data.resetToken);

        } catch (error) {

            console.error(error);

            stopLoading();

            alert("Server Error");

        }

    });

    // ==========================
    // RESEND LINK
    // ==========================

    resendBtn.addEventListener("click", async () => {

        if (!currentEmail) return;

        resendBtn.disabled = true;

        const originalResend = resendBtn.innerHTML;

        resendBtn.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Sending...
        `;

        try {

            const response = await fetch(
                "https://verisight-api-8r6g.onrender.com/api/auth/forgot-password",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: currentEmail
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {

                localStorage.setItem(
                    "resetToken",
                    data.resetToken
                );

                resendBtn.innerHTML = `
                    <i class="fa-solid fa-check"></i>
                    Sent
                `;

            } else {

                resendBtn.disabled = false;
                resendBtn.innerHTML = originalResend;

                alert(data.message);

            }

        } catch (error) {

            console.error(error);

            resendBtn.disabled = false;
            resendBtn.innerHTML = originalResend;

            alert("Server Error");

        }

    });

    // ==========================
    // CHANGE EMAIL
    // ==========================

    changeEmailBtn.addEventListener("click", () => {

        successView.hidden = true;
        formView.hidden = false;

        stopLoading();

        document.getElementById("email").focus();

    });

});