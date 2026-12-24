const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

transporter.verify((error) => {
    if (error) {
        console.error("SMTP ERROR:", error);
    } else {
        console.log("✅ SMTP Connected Successfully");
    }
});

const sendEmail = async (options) => {
    try {
        const info = await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: options.email,
            subject: options.subject,
            html: options.message,
        });

        console.log("✅ Email Sent!");
        console.log(info);

        return info;

    } catch (err) {
        console.error("❌ EMAIL ERROR");
        console.error(err);

        throw err;
    }
};

module.exports = sendEmail;