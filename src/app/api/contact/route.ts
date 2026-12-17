import { NextRequest, NextResponse } from "next/server";

const EMAILJS_ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
}

export async function POST(req: NextRequest) {
  let body: ContactPayload;
  try {
    body = (await req.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || name.length > 120) {
    return NextResponse.json(
      { error: "Please enter your name (max 120 characters)." },
      { status: 400 }
    );
  }

  if (!email || email.length > 160 || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }

  if (!message || message.length > 4000) {
    return NextResponse.json(
      { error: "Please enter a message (max 4000 characters)." },
      { status: 400 }
    );
  }

  const serviceId = process.env.EMAILJS_SERVICE_ID?.trim();
  const templateId = process.env.EMAILJS_TEMPLATE_ID?.trim();
  const publicKey = process.env.EMAILJS_PUBLIC_KEY?.trim();
  const privateKey = process.env.EMAILJS_PRIVATE_KEY?.trim();

  if (!serviceId || !templateId || !publicKey) {
    return NextResponse.json(
      { error: "Contact email service is not configured on the server." },
      { status: 503 }
    );
  }

  try {
    const emailjsRes = await fetch(EMAILJS_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        ...(privateKey ? { accessToken: privateKey } : {}),
        template_params: {
          name,
          from_name: name,
          email,
          from_email: email,
          reply_to: email,
          message,
          title: `Portfolio inquiry from ${name}`,
          subject: `Portfolio inquiry from ${name}`,
        },
      }),
    });

    if (!emailjsRes.ok) {
      const detail = await emailjsRes.text().catch(() => "");
      console.error("[/api/contact] EmailJS error:", emailjsRes.status, detail);
      return NextResponse.json(
        {
          error:
            "Unable to deliver message right now. Please try again or email directly.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[/api/contact] Network error:", err);
    return NextResponse.json(
      { error: "Network error while sending message. Please try again." },
      { status: 502 }
    );
  }
}
