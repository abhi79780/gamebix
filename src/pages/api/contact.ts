import type { APIRoute } from 'astro';
import { Resend } from 'resend';

export const prerender = false;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const rateLimitStore = new Map<string, number[]>();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateLimitStore.get(ip) || []).filter(
    (ts) => now - ts < RATE_LIMIT_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateLimitStore.set(ip, timestamps);
  return false;
}

function jsonResponse(body: Record<string, unknown>, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return jsonResponse(
        { ok: false, error: 'Too many requests. Please wait a few minutes before trying again.' },
        429
      );
    }

    let payload: Record<string, unknown>;
    try {
      payload = await request.json();
    } catch {
      return jsonResponse({ ok: false, error: 'Invalid request format.' }, 400);
    }

    // Honeypot spam check
    const honeypot = typeof payload._website === 'string' ? payload._website.trim() : '';
    if (honeypot.length > 0) {
      return jsonResponse({ ok: true, message: 'Message received.' }, 200);
    }

    const name = typeof payload.name === 'string' ? payload.name.trim() : '';
    const email = typeof payload.email === 'string' ? payload.email.trim() : '';
    const subject = typeof payload.subject === 'string' ? payload.subject.trim() : '';
    const message = typeof payload.message === 'string' ? payload.message.trim() : '';

    if (name.length < 2 || name.length > 100) {
      return jsonResponse(
        { ok: false, error: 'Please enter your full name (2 to 100 characters).' },
        400
      );
    }

    if (!EMAIL_REGEX.test(email) || email.length > 254) {
      return jsonResponse({ ok: false, error: 'Please enter a valid email address.' }, 400);
    }

    if (subject.length < 2 || subject.length > 150) {
      return jsonResponse(
        { ok: false, error: 'Please select or enter a subject (2 to 150 characters).' },
        400
      );
    }

    if (message.length < 10 || message.length > 3000) {
      return jsonResponse(
        { ok: false, error: 'Please enter a message between 10 and 3,000 characters.' },
        400
      );
    }

    const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
    const toEmail = (process.env.CONTACT_EMAIL || 'gamebixofficial@gmail.com').trim();
    const fromEmail = (process.env.RESEND_FROM_EMAIL || '').trim();

    if (!resendApiKey || !fromEmail) {
      return jsonResponse(
        {
          ok: false,
          error:
            'Email delivery service is not configured yet. Please email gamebixofficial@gmail.com directly.',
        },
        503
      );
    }

    const resend = new Resend(resendApiKey);
    const emailSubject = `[GAMEBIX Contact] ${subject}`;
    const emailText = [
      'New message received through GAMEBIX.',
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      `Subject: ${subject}`,
      'Message:',
      message,
    ].join('\n');

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      replyTo: email,
      subject: emailSubject,
      text: emailText,
    });

    if (error) {
      console.error('[api/contact] Resend error:', {
        name: error.name,
        statusCode: (error as { statusCode?: number }).statusCode ?? null,
        message: error.message,
      });
      return jsonResponse(
        {
          ok: false,
          error: 'Unable to send your message right now. Please try again later or email gamebixofficial@gmail.com.',
        },
        502
      );
    }

    return jsonResponse(
      { ok: true, message: 'Thank you! Your message has been sent to our team.' },
      200
    );
  } catch {
    return jsonResponse(
      { ok: false, error: 'An unexpected error occurred. Please try again later.' },
      500
    );
  }
};
