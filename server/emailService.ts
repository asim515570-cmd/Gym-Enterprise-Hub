import nodemailer from "nodemailer";
import { storage } from "./storage";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD,
  },
});

const getAppUrl = () => {
  const domain = process.env.REPLIT_DEV_DOMAIN;
  return domain ? `https://${domain}` : "http://localhost:5000";
};

const emailWrapper = (content: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@400;600;700&family=Inter:wght@400;500;600&display=swap');
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f3f4f6;font-family:'Inter',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f3f4f6;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.1);">
          <tr>
            <td style="background:linear-gradient(135deg,#3B82F6,#1d4ed8);padding:30px 40px;text-align:center;">
              <h1 style="font-family:'Oswald',Arial,sans-serif;color:#ffffff;margin:0;font-size:28px;font-weight:700;letter-spacing:1px;">ELITE POWER GYM</h1>
              <p style="color:rgba(255,255,255,0.8);margin:5px 0 0;font-size:13px;letter-spacing:2px;">FORGE YOUR LEGACY</p>
            </td>
          </tr>
          <tr>
            <td style="padding:40px;">
              ${content}
            </td>
          </tr>
          <tr>
            <td style="background-color:#f9fafb;padding:20px 40px;text-align:center;border-top:1px solid #e5e7eb;">
              <p style="color:#9ca3af;font-size:12px;margin:0;">© ${new Date().getFullYear()} Elite Power Gym. All rights reserved.</p>
              <p style="color:#9ca3af;font-size:12px;margin:5px 0 0;">
                <a href="${getAppUrl()}" style="color:#3B82F6;text-decoration:none;">Visit our website</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

export async function verifyConnection(): Promise<boolean> {
  try {
    if (!process.env.SMTP_EMAIL || !process.env.SMTP_APP_PASSWORD) {
      console.log("[Email] SMTP credentials not configured - email service disabled");
      return false;
    }
    await transporter.verify();
    console.log("[Email] SMTP connection verified successfully");
    return true;
  } catch (error: any) {
    console.error("[Email] SMTP connection failed:", error.message);
    return false;
  }
}

export async function sendPaymentSubmittedEmail(
  adminEmail: string,
  userData: {
    userName: string;
    planName: string;
    amount: string;
    method: string;
    transactionId: string;
    screenshotUrl: string;
    userId: number;
  }
) {
  const subject = "New Payment Submission - Elite Power Gym";
  const appUrl = getAppUrl();
  const html = emailWrapper(`
    <h2 style="font-family:'Oswald',Arial,sans-serif;color:#1f2937;margin:0 0 20px;font-size:22px;">New Payment Submission</h2>
    <p style="color:#4b5563;margin:0 0 20px;line-height:1.6;">A new payment has been submitted and requires your review.</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:8px;padding:20px;margin-bottom:20px;">
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Member Name</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${userData.userName}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Plan Selected</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${userData.planName}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Amount</td><td style="padding:8px 12px;color:#3B82F6;font-weight:700;font-size:16px;">$${userData.amount}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Payment Method</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${userData.method}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Transaction ID</td><td style="padding:8px 12px;color:#1f2937;font-family:monospace;font-size:14px;">${userData.transactionId}</td></tr>
    </table>
    <p style="color:#4b5563;margin:0 0 10px;font-size:14px;">
      <a href="${appUrl}${userData.screenshotUrl}" style="color:#3B82F6;text-decoration:none;">View Payment Screenshot →</a>
    </p>
    <div style="text-align:center;margin-top:25px;">
      <a href="${appUrl}/admin" style="display:inline-block;background-color:#3B82F6;color:#ffffff;padding:12px 30px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Review in Admin Panel</a>
    </div>
  `);

  try {
    console.log(`[Email] Sending payment submission notification to ${adminEmail}`);
    await transporter.sendMail({
      from: `"Elite Power Gym" <${process.env.SMTP_EMAIL}>`,
      to: adminEmail,
      subject,
      html,
    });
    console.log(`[Email] Payment submission email sent successfully to ${adminEmail}`);
    await storage.createNotificationLog({
      userId: userData.userId,
      type: "email",
      subject,
      message: `Payment submitted: ${userData.planName} - $${userData.amount} via ${userData.method}`,
      status: "sent",
    });
  } catch (error: any) {
    console.error(`[Email] Failed to send payment submission email:`, error.message);
    await storage.createNotificationLog({
      userId: userData.userId,
      type: "email",
      subject,
      message: `Payment submitted: ${userData.planName} - $${userData.amount} via ${userData.method}`,
      status: "failed",
      errorMessage: error.message,
    }).catch(() => {});
  }
}

export async function sendPaymentApprovedEmail(
  userEmail: string,
  data: {
    userName: string;
    planName: string;
    startDate: Date;
    endDate: Date;
    userId: number;
  }
) {
  const subject = "Payment Approved - Membership Activated";
  const formatDate = (d: Date) => d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const html = emailWrapper(`
    <div style="text-align:center;margin-bottom:25px;">
      <div style="width:60px;height:60px;background-color:#10b981;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-bottom:15px;">
        <span style="color:#ffffff;font-size:30px;">✓</span>
      </div>
      <h2 style="font-family:'Oswald',Arial,sans-serif;color:#1f2937;margin:0;font-size:22px;">Payment Approved!</h2>
    </div>
    <p style="color:#4b5563;margin:0 0 20px;line-height:1.6;text-align:center;">
      Congratulations, <strong>${data.userName}</strong>! Your payment has been verified and your membership is now active.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f0f9ff;border:1px solid #bfdbfe;border-radius:8px;padding:20px;margin-bottom:20px;">
      <tr><td style="padding:10px 12px;color:#6b7280;font-size:14px;">Plan</td><td style="padding:10px 12px;color:#1f2937;font-weight:700;font-size:16px;">${data.planName}</td></tr>
      <tr><td style="padding:10px 12px;color:#6b7280;font-size:14px;">Start Date</td><td style="padding:10px 12px;color:#1f2937;font-weight:600;font-size:14px;">${formatDate(data.startDate)}</td></tr>
      <tr><td style="padding:10px 12px;color:#6b7280;font-size:14px;">Expiry Date</td><td style="padding:10px 12px;color:#1f2937;font-weight:600;font-size:14px;">${formatDate(data.endDate)}</td></tr>
    </table>
    <p style="color:#4b5563;margin:0 0 20px;line-height:1.6;font-size:14px;">
      Welcome to Elite Power Gym! You now have full access to all the benefits of your <strong>${data.planName}</strong> plan. Visit our gym and start your fitness journey today!
    </p>
    <div style="text-align:center;margin-top:25px;">
      <a href="${getAppUrl()}/dashboard" style="display:inline-block;background-color:#3B82F6;color:#ffffff;padding:12px 30px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Go to Dashboard</a>
    </div>
  `);

  try {
    console.log(`[Email] Sending payment approval email to ${userEmail}`);
    await transporter.sendMail({
      from: `"Elite Power Gym" <${process.env.SMTP_EMAIL}>`,
      to: userEmail,
      subject,
      html,
    });
    console.log(`[Email] Payment approval email sent successfully to ${userEmail}`);
    await storage.createNotificationLog({
      userId: data.userId,
      type: "email",
      subject,
      message: `Membership activated: ${data.planName} plan`,
      status: "sent",
    });
  } catch (error: any) {
    console.error(`[Email] Failed to send payment approval email:`, error.message);
    await storage.createNotificationLog({
      userId: data.userId,
      type: "email",
      subject,
      message: `Membership activated: ${data.planName} plan`,
      status: "failed",
      errorMessage: error.message,
    }).catch(() => {});
  }
}

export async function sendNewMessageNotification(
  adminEmail: string,
  data: { name: string; email: string; message: string }
) {
  const subject = "New Website Message Received";
  const preview = data.message.length > 100 ? data.message.substring(0, 100) + "..." : data.message;
  const html = emailWrapper(`
    <h2 style="font-family:'Oswald',Arial,sans-serif;color:#1f2937;margin:0 0 20px;font-size:22px;">New Contact Message</h2>
    <p style="color:#4b5563;margin:0 0 20px;line-height:1.6;">You have received a new message from your website contact form.</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:8px;padding:20px;margin-bottom:20px;">
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Name</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.name}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Email</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.email}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;vertical-align:top;">Message Preview</td><td style="padding:8px 12px;color:#1f2937;font-size:14px;line-height:1.5;">${preview}</td></tr>
    </table>
    <div style="text-align:center;margin-top:25px;">
      <a href="${getAppUrl()}/admin" style="display:inline-block;background-color:#3B82F6;color:#ffffff;padding:12px 30px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">View in Admin Panel</a>
    </div>
  `);

  try {
    console.log(`[Email] Sending new message notification to ${adminEmail}`);
    await transporter.sendMail({
      from: `"Elite Power Gym" <${process.env.SMTP_EMAIL}>`,
      to: adminEmail,
      subject,
      html,
    });
    console.log(`[Email] New message notification sent successfully to ${adminEmail}`);
  } catch (error: any) {
    console.error(`[Email] Failed to send new message notification:`, error.message);
  }
}

export async function sendNewLeadNotification(
  adminEmail: string,
  data: { name: string; email: string; phone: string; age?: number; weight?: number; goal: string; service: string; preferredTime: string }
) {
  const subject = "New Gym Inquiry Received";
  const html = emailWrapper(`
    <h2 style="font-family:'Oswald',Arial,sans-serif;color:#1f2937;margin:0 0 20px;font-size:22px;">New Inquiry Received</h2>
    <p style="color:#4b5563;margin:0 0 20px;line-height:1.6;">A new inquiry has been submitted through the website.</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:8px;padding:20px;margin-bottom:20px;">
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Name</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.name}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Email</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.email}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Phone</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.phone}</td></tr>
      ${data.age ? `<tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Age</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.age}</td></tr>` : ""}
      ${data.weight ? `<tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Weight</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.weight} kg</td></tr>` : ""}
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Goal</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.goal}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Service</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.service}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Preferred Time</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.preferredTime}</td></tr>
    </table>
    <div style="text-align:center;margin-top:25px;">
      <a href="${getAppUrl()}/admin" style="display:inline-block;background-color:#3B82F6;color:#ffffff;padding:12px 30px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">View in Admin Panel</a>
    </div>
  `);

  try {
    console.log(`[Email] Sending new lead notification to ${adminEmail}`);
    await transporter.sendMail({
      from: `"Elite Power Gym" <${process.env.SMTP_EMAIL}>`,
      to: adminEmail,
      subject,
      html,
    });
    console.log(`[Email] New lead notification sent successfully to ${adminEmail}`);
  } catch (error: any) {
    console.error(`[Email] Failed to send new lead notification:`, error.message);
  }
}

export async function sendOtpEmail(
  email: string,
  data: { name: string; otpCode: string }
) {
  const subject = "Verify Your Inquiry - Elite Power Gym";
  const html = emailWrapper(`
    <div style="text-align:center;margin-bottom:25px;">
      <h2 style="font-family:'Oswald',Arial,sans-serif;color:#1f2937;margin:0 0 10px;font-size:22px;">Verify Your Inquiry</h2>
      <p style="color:#4b5563;margin:0;font-size:14px;line-height:1.6;">Hello <strong>${data.name}</strong>, use the code below to verify your inquiry.</p>
    </div>
    <div style="text-align:center;margin:30px 0;">
      <div style="display:inline-block;background-color:#f0f9ff;border:2px solid #3B82F6;border-radius:12px;padding:20px 40px;">
        <span style="font-family:'Oswald',monospace;font-size:36px;font-weight:700;color:#1d4ed8;letter-spacing:8px;">${data.otpCode}</span>
      </div>
    </div>
    <p style="color:#6b7280;text-align:center;font-size:13px;margin:20px 0 0;">This code will expire in <strong>10 minutes</strong>.</p>
    <p style="color:#9ca3af;text-align:center;font-size:12px;margin:10px 0 0;">If you did not submit this form, please ignore this email.</p>
  `);

  try {
    console.log(`[Email] Sending OTP to ${email}`);
    await transporter.sendMail({
      from: `"Elite Power Gym" <${process.env.SMTP_EMAIL}>`,
      to: email,
      subject,
      html,
    });
    console.log(`[Email] OTP sent successfully to ${email}`);
  } catch (error: any) {
    console.error(`[Email] Failed to send OTP:`, error.message);
    throw error;
  }
}

export async function sendVerifiedInquiryNotification(
  adminEmail: string,
  data: { name: string; email: string; phone: string; age?: number; weight?: string; goal: string; service: string; preferredTime: string }
) {
  const subject = "New Verified Inquiry Received - Elite Power Gym";
  const html = emailWrapper(`
    <h2 style="font-family:'Oswald',Arial,sans-serif;color:#1f2937;margin:0 0 20px;font-size:22px;">New Verified Inquiry</h2>
    <p style="color:#4b5563;margin:0 0 5px;line-height:1.6;">A new inquiry has been verified via email OTP.</p>
    <div style="display:inline-block;background-color:#d1fae5;color:#065f46;font-size:12px;font-weight:600;padding:4px 12px;border-radius:20px;margin-bottom:20px;">Email Verified</div>
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f9fafb;border-radius:8px;padding:20px;margin-bottom:20px;">
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Name</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.name}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Email</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.email}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Phone</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.phone}</td></tr>
      ${data.age ? `<tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Age</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.age}</td></tr>` : ""}
      ${data.weight ? `<tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Weight</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.weight} kg</td></tr>` : ""}
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Goal</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.goal}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Service</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.service}</td></tr>
      <tr><td style="padding:8px 12px;color:#6b7280;font-size:14px;">Preferred Time</td><td style="padding:8px 12px;color:#1f2937;font-weight:600;font-size:14px;">${data.preferredTime}</td></tr>
    </table>
    <div style="text-align:center;margin-top:25px;">
      <a href="${getAppUrl()}/admin" style="display:inline-block;background-color:#3B82F6;color:#ffffff;padding:12px 30px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">View in Admin Panel</a>
    </div>
  `);

  try {
    console.log(`[Email] Sending verified inquiry notification to ${adminEmail}`);
    await transporter.sendMail({
      from: `"Elite Power Gym" <${process.env.SMTP_EMAIL}>`,
      to: adminEmail,
      subject,
      html,
    });
    console.log(`[Email] Verified inquiry notification sent to ${adminEmail}`);
  } catch (error: any) {
    console.error(`[Email] Failed to send verified inquiry notification:`, error.message);
  }
}

export async function sendPaymentRejectedEmail(
  userEmail: string,
  data: {
    userName: string;
    reason: string;
    userId: number;
  }
) {
  const subject = "Payment Rejected - Elite Power Gym";
  const html = emailWrapper(`
    <div style="text-align:center;margin-bottom:25px;">
      <div style="width:60px;height:60px;background-color:#ef4444;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;margin-bottom:15px;">
        <span style="color:#ffffff;font-size:30px;">✕</span>
      </div>
      <h2 style="font-family:'Oswald',Arial,sans-serif;color:#1f2937;margin:0;font-size:22px;">Payment Rejected</h2>
    </div>
    <p style="color:#4b5563;margin:0 0 20px;line-height:1.6;text-align:center;">
      Hi <strong>${data.userName}</strong>, unfortunately your payment could not be verified.
    </p>
    <div style="background-color:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:16px 20px;margin-bottom:20px;">
      <p style="color:#991b1b;margin:0;font-size:14px;font-weight:600;">Reason:</p>
      <p style="color:#b91c1c;margin:8px 0 0;font-size:14px;line-height:1.5;">${data.reason}</p>
    </div>
    <p style="color:#4b5563;margin:0 0 20px;line-height:1.6;font-size:14px;">
      Please review the rejection reason and resubmit your payment with the correct details. If you believe this is an error, please contact our support team.
    </p>
    <div style="text-align:center;margin-top:25px;">
      <a href="${getAppUrl()}/pricing" style="display:inline-block;background-color:#3B82F6;color:#ffffff;padding:12px 30px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;">Resubmit Payment</a>
    </div>
  `);

  try {
    console.log(`[Email] Sending payment rejection email to ${userEmail}`);
    await transporter.sendMail({
      from: `"Elite Power Gym" <${process.env.SMTP_EMAIL}>`,
      to: userEmail,
      subject,
      html,
    });
    console.log(`[Email] Payment rejection email sent successfully to ${userEmail}`);
    await storage.createNotificationLog({
      userId: data.userId,
      type: "email",
      subject,
      message: `Payment rejected: ${data.reason}`,
      status: "sent",
    });
  } catch (error: any) {
    console.error(`[Email] Failed to send payment rejection email:`, error.message);
    await storage.createNotificationLog({
      userId: data.userId,
      type: "email",
      subject,
      message: `Payment rejected: ${data.reason}`,
      status: "failed",
      errorMessage: error.message,
    }).catch(() => {});
  }
}
