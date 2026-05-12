/**
 * Email Service using Nodemailer with Gmail App Password authentication.
 * 
 * Gmail App Password Setup:
 * 1. Go to your Google Account > Security.
 * 2. Ensure "2-Step Verification" is turned ON.
 * 3. Search for "App passwords" in the Security settings.
 * 4. Create a new App Password (select "Mail" and "Other" to name it e.g., "AtmosTrack Backend").
 * 5. Copy the 16-character password generated.
 * 6. Set your deployment environment variables:
 *    - EMAIL_USER=your_gmail_address@gmail.com
 *    - EMAIL_PASS=the_16_character_app_password
 * 
 * Render Deployment:
 * Add the EMAIL_USER and EMAIL_PASS variables to your Render Web Service Environment variables.
 */

const nodemailer = require('nodemailer');

// Configure Nodemailer transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

/**
 * Reusable function to send emails
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} text - Email body (HTML or plain text)
 */
const sendEmail = async (to, subject, text) => {
    try {
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
            console.log("Mock Email Alert Sent (Missing EMAIL_USER or EMAIL_PASS):", { to, subject });
            return;
        }

        const mailOptions = {
            from: `"AtmosTrack Alerts" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html: text // Accepting html string directly for text argument
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`[Email Delivery Success] Sent to ${to}: ${info.messageId}`);
        return info;
    } catch (error) {
        console.error(`[Email Delivery Failed] Failed to send to ${to}:`, error.message);
        throw error;
    }
};

/**
 * Production-ready Email Templates
 */
const templates = {
    heatwave: (city, temperature, threshold) => `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 8px;">
            <h2 style="color: #d9534f; border-bottom: 2px solid #d9534f; padding-bottom: 10px;">🔥 Heatwave Alert</h2>
            <p><strong>Urgent:</strong> The temperature in <strong>${city}</strong> has reached a critical level.</p>
            <div style="background: #fdf2f2; padding: 15px; border-radius: 5px; margin: 15px 0;">
                <p style="margin: 5px 0; font-size: 18px;">Current Temperature: <strong style="color: #d9534f;">${temperature}°C</strong></p>
                <p style="margin: 5px 0;">Your Alert Threshold: ${threshold}°C</p>
            </div>
            <p>Please stay hydrated and avoid prolonged exposure to direct sunlight.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="font-size: 12px; color: #888; text-align: center;">You are receiving this alert from your AtmosTrack subscription.</p>
        </div>
    `,
    rain: (city, condition) => `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 8px;">
            <h2 style="color: #0275d8; border-bottom: 2px solid #0275d8; padding-bottom: 10px;">🌧️ Rain Alert</h2>
            <p><strong>Notice:</strong> Precipitation detected in <strong>${city}</strong>.</p>
            <div style="background: #f4f8fd; padding: 15px; border-radius: 5px; margin: 15px 0;">
                <p style="margin: 5px 0; font-size: 18px;">Current Condition: <strong style="color: #0275d8;">${condition}</strong></p>
            </div>
            <p>Consider carrying an umbrella and plan your commute accordingly.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="font-size: 12px; color: #888; text-align: center;">You are receiving this alert from your AtmosTrack subscription.</p>
        </div>
    `,
    aqi: (city, aqiValue, status) => `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 8px;">
            <h2 style="color: #f0ad4e; border-bottom: 2px solid #f0ad4e; padding-bottom: 10px;">🌫️ AQI Alert</h2>
            <p><strong>Warning:</strong> The Air Quality Index in <strong>${city}</strong> has reached unhealthy levels.</p>
            <div style="background: #fcf8e3; padding: 15px; border-radius: 5px; margin: 15px 0;">
                <p style="margin: 5px 0; font-size: 18px;">Current AQI: <strong style="color: #f0ad4e;">${aqiValue}</strong></p>
                <p style="margin: 5px 0;">Status: <strong>${status}</strong></p>
            </div>
            <p>Sensitive groups should reduce prolonged or heavy outdoor exertion.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="font-size: 12px; color: #888; text-align: center;">You are receiving this alert from your AtmosTrack subscription.</p>
        </div>
    `,
    instant: (message) => `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; color: #1e293b; max-width: 650px; margin: auto; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <div style="text-align: center; margin-bottom: 25px;">
                <h2 style="color: #ef4444; margin: 0; font-size: 24px; letter-spacing: -0.5px;">⚠️ AtmosTrack Urgent Notification</h2>
                <div style="width: 50px; height: 3px; background: #ef4444; margin: 15px auto 0;"></div>
            </div>
            
            <p style="font-size: 15px; line-height: 1.6; color: #475569; text-align: center;">This is a priority atmospheric alert triggered from your real-time dashboard.</p>
            
            <div style="background: #f8fafc; padding: 25px; border-radius: 12px; margin: 25px 0; border: 1px solid #f1f5f9;">
                <div style="font-size: 13px; font-weight: 700; color: #94a3b8; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 15px;">Detailed Report</div>
                <div style="margin: 0; font-size: 16px; line-height: 1.8; color: #1e293b; white-space: pre-wrap; font-family: inherit;">${message}</div>
            </div>
            
            <div style="text-align: center; margin-top: 30px;">
                <a href="${process.env.FRONTEND_URL || 'https://atmostracking.vercel.app'}/dashboard" style="background: #ef4444; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px; display: inline-block;">Open Monitoring Dashboard</a>
            </div>

            <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 30px 0;">
            <p style="font-size: 12px; color: #94a3b8; text-align: center; line-height: 1.5;">
                You are receiving this automated alert because high-risk atmospheric conditions were detected or manually triggered for verification. <br>
                © 2026 AtmosTrack India Intelligence.
            </p>
        </div>
    `,
    signup: (name) => `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; color: #1e293b; max-width: 650px; margin: auto; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);">
            <div style="text-align: center; margin-bottom: 25px;">
                <h2 style="color: #1e40af; margin: 0; font-size: 24px;">Welcome to AtmosTrack!</h2>
                <p style="color: #64748b; margin-top: 10px;">Your journey to atmospheric intelligence starts here.</p>
            </div>
            <p>Hello ${name || 'Researcher'},</p>
            <p>Thank you for joining AtmosTrack. You now have access to our full suite of climate intelligence tools, including:</p>
            <ul style="color: #475569; line-height: 1.6;">
                <li>Real-time Environmental Monitoring</li>
                <li>AI-Powered Atmospheric Risk Prediction</li>
                <li>Climate Research Laboratory</li>
                <li>Automated Reporting & Data Export</li>
            </ul>
            <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.FRONTEND_URL || 'https://atmostracking.vercel.app'}/dashboard" style="background: #1e40af; color: #ffffff; padding: 12px 28px; border-radius: 10px; text-decoration: none; font-weight: 600;">Explore Dashboard</a>
            </div>
            <p style="font-size: 13px; color: #94a3b8; text-align: center;">© 2026 AtmosTrack Intelligence Platform</p>
        </div>
    `,
    login: (name, time) => `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 30px; color: #1e293b; max-width: 650px; margin: auto; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
            <div style="border-left: 4px solid #1e40af; padding-left: 20px; margin-bottom: 25px;">
                <h2 style="color: #0f172a; margin: 0; font-size: 20px;">Successful Login Notification</h2>
            </div>
            <p>Hello ${name || 'User'},</p>
            <p>This is a security notification to inform you that your AtmosTrack account was accessed on <strong>${time}</strong>.</p>
            <p>If this was you, you can safely ignore this message. If you do not recognize this activity, please secure your account immediately.</p>
            <div style="background: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0; border: 1px solid #f1f5f9; font-size: 14px;">
                <strong>Security Tip:</strong> Use a strong, unique password and never share your credentials with others.
            </div>
            <p style="font-size: 13px; color: #94a3b8;">Sent by AtmosTrack Security System</p>
        </div>
    `
};

module.exports = { sendEmail, templates };
