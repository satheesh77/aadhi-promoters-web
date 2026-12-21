import net from "net";
import tls from "tls";
import { ensureDatabaseReady } from "@/lib/ensure-db";
import { prisma } from "@/lib/prisma";

export const DEFAULT_ENQUIRY_EMAIL = "aadhipromoter@gmail.com";

export interface EmailConfigPublicDTO {
  enquiryToEmail: string;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  hasSmtpPass: boolean;
}

export interface InquiryEmailPayload {
  id: string;
  name: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
  createdAt: string;
}

export interface EmailSendResult {
  sent: boolean;
  provider?: "resend" | "smtp";
  error?: string;
}

interface ResolvedSmtpConfig {
  enquiryToEmail: string;
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

export async function getPublicEmailConfig(): Promise<EmailConfigPublicDTO> {
  try {
    await ensureDatabaseReady();
    const dbRow = await prisma.emailConfig.findUnique({
      where: { id: "default" },
    });
    const envPass = process.env.SMTP_PASS?.replace(/\s+/g, "") || "";
    const dbPass = dbRow?.smtpPass?.replace(/\s+/g, "") || "";

    return {
      enquiryToEmail:
        process.env.ENQUIRY_TO_EMAIL?.trim() ||
        dbRow?.enquiryToEmail ||
        DEFAULT_ENQUIRY_EMAIL,
      smtpHost:
        process.env.SMTP_HOST?.trim() || dbRow?.smtpHost || "smtp.gmail.com",
      smtpPort: Number(process.env.SMTP_PORT || dbRow?.smtpPort || 465),
      smtpUser:
        process.env.SMTP_USER?.trim() ||
        dbRow?.smtpUser ||
        DEFAULT_ENQUIRY_EMAIL,
      hasSmtpPass: Boolean(envPass || dbPass),
    };
  } catch {
    return {
      enquiryToEmail:
        process.env.ENQUIRY_TO_EMAIL?.trim() || DEFAULT_ENQUIRY_EMAIL,
      smtpHost: process.env.SMTP_HOST?.trim() || "smtp.gmail.com",
      smtpPort: Number(process.env.SMTP_PORT || 465),
      smtpUser: process.env.SMTP_USER?.trim() || DEFAULT_ENQUIRY_EMAIL,
      hasSmtpPass: Boolean(process.env.SMTP_PASS?.trim()),
    };
  }
}

async function resolveSmtpConfig(): Promise<ResolvedSmtpConfig> {
  let dbRow: Awaited<ReturnType<typeof prisma.emailConfig.findUnique>> = null;
  try {
    await ensureDatabaseReady();
    dbRow = await prisma.emailConfig.findUnique({ where: { id: "default" } });
  } catch {
    // Ignore DB errors and fall back to env vars
  }

  const user =
    process.env.SMTP_USER?.trim() ||
    dbRow?.smtpUser?.trim() ||
    DEFAULT_ENQUIRY_EMAIL;
  const pass = (
    process.env.SMTP_PASS?.trim() ||
    dbRow?.smtpPass?.trim() ||
    ""
  ).replace(/\s+/g, "");
  const enquiryToEmail =
    process.env.ENQUIRY_TO_EMAIL?.trim() ||
    dbRow?.enquiryToEmail?.trim() ||
    DEFAULT_ENQUIRY_EMAIL;
  const host =
    process.env.SMTP_HOST?.trim() ||
    dbRow?.smtpHost?.trim() ||
    (user.toLowerCase().endsWith("@gmail.com") ? "smtp.gmail.com" : "");
  const port = Number(process.env.SMTP_PORT || dbRow?.smtpPort || 465);
  const from = process.env.SMTP_FROM?.trim() || user;

  return { enquiryToEmail, host, port, user, pass, from };
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function dotStuffBody(body: string): string {
  return body
    .replace(/\r?\n/g, "\r\n")
    .split("\r\n")
    .map((line) => (line.startsWith(".") ? `.${line}` : line))
    .join("\r\n");
}

async function sendViaResend(
  inquiry: InquiryEmailPayload,
  apiKey: string,
  recipientEmail: string
): Promise<EmailSendResult> {
  const fromAddress =
    process.env.EMAIL_FROM?.trim() ||
    "Aadhi Promoters <onboarding@resend.dev>";

  const subject = `New Property Enquiry: ${sanitizeHeaderValue(inquiry.interest)} - ${sanitizeHeaderValue(inquiry.name)}`;
  const text = [
    "New Property Enquiry Received",
    "=============================",
    `Name: ${inquiry.name}`,
    `Phone: ${inquiry.phone}`,
    `Email: ${inquiry.email}`,
    `Interest: ${inquiry.interest}`,
    `Submitted: ${inquiry.createdAt}`,
    "",
    "Message:",
    inquiry.message,
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [recipientEmail],
      reply_to: inquiry.email.includes("@") ? inquiry.email : undefined,
      subject,
      text,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    return {
      sent: false,
      provider: "resend",
      error: `Resend failed (${res.status}): ${errText}`,
    };
  }

  return { sent: true, provider: "resend" };
}

function createSmtpSession(
  host: string,
  port: number,
  useStartTls: boolean
): Promise<{
  readResponse: () => Promise<{ code: number; text: string }>;
  sendCommand: (cmd: string) => Promise<{ code: number; text: string }>;
  upgradeToTls: () => Promise<void>;
  close: () => void;
}> {
  return new Promise((resolve, reject) => {
    let socket: net.Socket | tls.TLSSocket = useStartTls
      ? net.connect({ host, port })
      : tls.connect({ host, port, servername: host });

    let buffer = "";
    let pendingResolve: ((res: { code: number; text: string }) => void) | null =
      null;
    let pendingReject: ((err: Error) => void) | null = null;

    const attachListeners = (sock: net.Socket | tls.TLSSocket) => {
      sock.setTimeout(15000);
      sock.on("data", (chunk: Buffer) => {
        buffer += chunk.toString("utf8");
        const lines = buffer.split("\r\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (/^\d{3} /.test(line)) {
            const code = Number(line.slice(0, 3));
            const cb = pendingResolve;
            pendingResolve = null;
            pendingReject = null;
            cb?.({ code, text: line });
          }
        }
      });
      sock.on("error", (err) => {
        const cb = pendingReject;
        pendingResolve = null;
        pendingReject = null;
        cb?.(err);
      });
      sock.on("timeout", () => {
        const cb = pendingReject;
        pendingResolve = null;
        pendingReject = null;
        cb?.(new Error("SMTP connection timed out."));
      });
    };

    const readResponse = () =>
      new Promise<{ code: number; text: string }>((res, rej) => {
        pendingResolve = res;
        pendingReject = rej;
      });

    const sendCommand = (cmd: string) => {
      const p = readResponse();
      socket.write(`${cmd}\r\n`);
      return p;
    };

    const upgradeToTls = () =>
      new Promise<void>((res, rej) => {
        socket.removeAllListeners("data");
        socket.removeAllListeners("error");
        socket.removeAllListeners("timeout");
        const upgraded = tls.connect({ socket, servername: host }, () => res());
        upgraded.on("error", rej);
        socket = upgraded;
        attachListeners(socket);
      });

    attachListeners(socket);
    const connectEvent = useStartTls ? "connect" : "secureConnect";
    socket.once(connectEvent, () => {
      resolve({
        readResponse,
        sendCommand,
        upgradeToTls,
        close: () => socket.end(),
      });
    });
    socket.once("error", reject);
  });
}

async function sendViaSmtp(
  inquiry: InquiryEmailPayload,
  cfg: ResolvedSmtpConfig
): Promise<EmailSendResult> {
  if (!cfg.user || !cfg.pass) {
    return {
      sent: false,
      error:
        "Gmail App Password (SMTP_PASS) is not set yet. Add it in Admin -> Users & Security -> Enquiry Email Settings.",
    };
  }
  if (!cfg.host) {
    return { sent: false, error: "SMTP host is not configured." };
  }

  const useStartTls = cfg.port === 587;
  const session = await createSmtpSession(cfg.host, cfg.port, useStartTls);
  try {
    const greeting = await session.readResponse();
    if (greeting.code >= 400) {
      return { sent: false, provider: "smtp", error: greeting.text };
    }

    let ehlo = await session.sendCommand("EHLO aadhipromotors.com");
    if (ehlo.code >= 400) {
      return { sent: false, provider: "smtp", error: ehlo.text };
    }

    if (useStartTls) {
      const startTls = await session.sendCommand("STARTTLS");
      if (startTls.code !== 220) {
        return { sent: false, provider: "smtp", error: startTls.text };
      }
      await session.upgradeToTls();
      ehlo = await session.sendCommand("EHLO aadhipromotors.com");
      if (ehlo.code >= 400) {
        return { sent: false, provider: "smtp", error: ehlo.text };
      }
    }

    const authLogin = await session.sendCommand("AUTH LOGIN");
    if (authLogin.code !== 334) {
      return { sent: false, provider: "smtp", error: authLogin.text };
    }
    const authUser = await session.sendCommand(
      Buffer.from(cfg.user, "utf8").toString("base64")
    );
    if (authUser.code !== 334) {
      return { sent: false, provider: "smtp", error: authUser.text };
    }
    const authPass = await session.sendCommand(
      Buffer.from(cfg.pass, "utf8").toString("base64")
    );
    if (authPass.code !== 235) {
      return { sent: false, provider: "smtp", error: authPass.text };
    }

    const mailFrom = await session.sendCommand(`MAIL FROM:<${cfg.from}>`);
    if (mailFrom.code >= 400) {
      return { sent: false, provider: "smtp", error: mailFrom.text };
    }

    const rcptTo = await session.sendCommand(
      `RCPT TO:<${cfg.enquiryToEmail}>`
    );
    if (rcptTo.code >= 400) {
      return { sent: false, provider: "smtp", error: rcptTo.text };
    }

    const dataStart = await session.sendCommand("DATA");
    if (dataStart.code !== 354) {
      return { sent: false, provider: "smtp", error: dataStart.text };
    }

    const safeSubject = sanitizeHeaderValue(
      `New Property Enquiry: ${inquiry.interest} - ${inquiry.name}`
    );
    const safeReplyTo = sanitizeHeaderValue(inquiry.email);

    const headers = [
      `From: "Aadhi Promoters Website" <${cfg.from}>`,
      `To: <${cfg.enquiryToEmail}>`,
      ...(safeReplyTo.includes("@") ? [`Reply-To: <${safeReplyTo}>`] : []),
      `Subject: ${safeSubject}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
    ].join("\r\n");

    const textBody = [
      "New Property Enquiry Received",
      "=============================",
      `Name: ${inquiry.name}`,
      `Phone: ${inquiry.phone}`,
      `Email: ${inquiry.email}`,
      `Interest: ${inquiry.interest}`,
      `Lead ID: ${inquiry.id}`,
      `Submitted: ${inquiry.createdAt}`,
      "",
      "Message:",
      inquiry.message,
    ].join("\n");

    const dataEnd = await session.sendCommand(
      `${headers}\r\n\r\n${dotStuffBody(textBody)}\r\n.`
    );
    if (dataEnd.code >= 400) {
      return { sent: false, provider: "smtp", error: dataEnd.text };
    }

    await session.sendCommand("QUIT").catch(() => undefined);
    return { sent: true, provider: "smtp" };
  } finally {
    session.close();
  }
}

export async function sendInquiryEmail(
  inquiry: InquiryEmailPayload
): Promise<EmailSendResult> {
  const cfg = await resolveSmtpConfig();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      return await sendViaResend(inquiry, resendKey, cfg.enquiryToEmail);
    } catch (err) {
      console.error("Resend email delivery error:", err);
    }
  }

  try {
    return await sendViaSmtp(inquiry, cfg);
  } catch (err) {
    const message = err instanceof Error ? err.message : "SMTP send failed.";
    console.error("SMTP email delivery error:", message);
    return { sent: false, provider: "smtp", error: message };
  }
}
