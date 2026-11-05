import nodemailer from "nodemailer";

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT);
const smtpSecure = process.env.SMTP_SECURE === "true";

const smptUser = process.env.SMTP_USER;
const smtpPassword = process.env.SMTP_PASSWORD;
const smtpFrom = process.env.SMTP_FROM;

if (
  !smtpHost ||
  !Number.isInteger(smtpPort) ||
  !smptUser ||
  !smtpPassword ||
  !smtpFrom
) {
  throw new Error(
    "Hiányos SMTP konfiguráció. Ellenőrizd a szükséges környezeti változókat.",
  );
}

const transport = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: smptUser,
    pass: smtpPassword,
  },
});

export async function verifyMailConncection(): Promise<void> {
  await transport.verify();
}

interface SendPasswordResetOtpProps {
  to: string;
  otp: string;
  firstName: string;
}

export async function sendPasswordResetOtp({
  to,
  otp,
  firstName,
}: SendPasswordResetOtpProps): Promise<void> {
  await transport.sendMail({
    from: smtpFrom,
    to,
    subject: "Jelszó-visszaállítási ellenőrző kód",

    text: [
      `Kedves ${firstName}`,
      `A jelszó-visszaállítás megerősítéséhez add meg az alábbi ellenőrző kódot: `,
      `${otp}`,
      "Az ellenőrző kód 15 percig érvényes.",
      "Ha nem te kezdeményezted a jelszó-visszaállítást, akkor hagyd figyelmenkívül ezt az üzenetet.",
    ].join("\n\n"),

    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #212529;">
        <h2>
          Jelszó-visszaállítás
        </h2>

        <p>Kedves ${firstName}!</p>

        <p>
          A jelszó visszaállításához használd az alábbi
          ellenőrző kódot:
        </p>

        <p
          style=";
            font-size: 24px;
            font-weight: bold;
          "
        >
          ${otp}
        </p>

        <p>A kód <strong>15 percig</strong> érvényes.</p>

        <p>
          Ha nem te kérted a jelszó visszaállítását,
          hagyd figyelmen kívül ezt az üzenetet.
        </p>
      </div>
    `,
  });
}
