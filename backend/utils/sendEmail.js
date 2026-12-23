const nodemailer = require("nodemailer");

console.log("EMAIL:", process.env.EMAIL_USER);
console.log("PASS:", process.env.EMAIL_PASS);

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

transporter.verify(function (error, success) {
    if (error) {
        console.log("SMTP ERROR:");
        console.log(error);
    } else {
        console.log("SMTP Ready");
    }
});

const sendEmail = async (options) => {
    await transporter.sendMail({
        from: `"VeriSight AI" <${process.env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        html: options.message
    });
};

module.exports = sendEmail;