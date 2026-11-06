import nodemailer from "nodemailer";

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT);
const smtpSecure = process.env.SMTP_SECURE === "true";

const smtpUser = process.env.SMTP_USER;
const smtpPassword = process.env.SMTP_PASSWORD;
const smtpFrom = process.env.SMTP_FROM;

if (
  !smtpHost ||
  !Number.isInteger(smtpPort) ||
  !smtpUser ||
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
    user: smtpUser,
    pass: smtpPassword,
  },
});

export async function verifyMailConnection(): Promise<void> {
  await transport.verify();
}

interface SendPasswordResetOtpProps {
  to: string;
  otp: string;
  firstName: string;
  username: string;
}

export async function sendPasswordResetOtp({
  to,
  otp,
  firstName,
  username,
}: SendPasswordResetOtpProps): Promise<void> {
  await transport.sendMail({
    from: smtpFrom,
    to,
    subject: "Jelszó-visszaállítási ellenőrző kód",

    text: [
      `Kedves ${firstName}!`,

      `A jelszó-visszaállítás megerősítéséhez add meg az alábbi ellenőrző kódot: `,

      `Felhasználóneved: ${username}`,
      "A jelszó visszaállításához használd az alábbi ellenőrző kódot:",
      `${otp}`,
      "Az ellenőrző kód 15 percig érvényes.",
      "Ha nem te kezdeményezted ezt a műveletet, hagyd figyelmen kívül ezt az üzenetet.",
    ].join("\n\n"),

    html: `
  <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #212529;">
    <p>Kedves ${firstName}!</p>

    <p>
      Jelszó-visszaállítási kérelmet kaptunk a felhasználói fiókodhoz.
    </p>

    <p>
      Felhasználóneved:
      <strong>${username}</strong>
    </p>

    <p>
      A jelszó visszaállításához használd az alábbi ellenőrző kódot:
    </p>

    <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px;">
      ${otp}
    </p>

    <p>
      Az ellenőrző kód <strong>15 percig</strong> érvényes.
    </p>

    <p>
      Ha nem te kezdeményezted ezt a műveletet,
      hagyd figyelmen kívül ezt az üzenetet.
    </p>
  </div>
`,
  });
}

interface SendUserCreatedEmailProps {
  to: string;
  firstName: string;
  username: string;
}

export async function sendUserCreatedEmail({
  to,
  firstName,
  username,
}: SendUserCreatedEmailProps): Promise<void> {
  await transport.sendMail({
    from: smtpFrom,
    to,

    subject: "ETO Beosztáskezelő felhasználói fiók létrehozása",

    text: [
      `Kedves ${firstName}!`,

      "Elkészült a felhasználói fiókod az ETO Beosztáskezelő rendszerben.",

      `Felhasználóneved: ${username}`,

      `Az első jelszavad beállításához nyisd meg a bejelentkezési oldalt, majd válaszd az „Elfelejtetted a jelszavadat?” lehetőséget.`,

      "Amennyiben nem te kezdeményezted ezt a műveletet, akkor vedd fel a kapcsolatot a rendszer adminisztrátorával.",
    ].join("\n\n"),

    html: `
    <div
  style="
    font-family: Arial, Helvetica, sans-serif;
    line-height: 1.6;
    color: #312528;
  "
>
  <p>Kedves ${firstName}!</p>

  <p>Elkészült a felhasználói fiókod az ETO Beosztáskezelő rendszerben</p>

  <p>Felhasználóneved: <strong>${username} </strong></p>

  <p>
    Az első jelszavad beállításához nyisd meg a bejelentkezési oldalt, majd
    válaszd az <strong>„Elfelejtetted a jelszavadat?”</strong> lehetőséget.
  </p>

  <p style="margin-top: 24px">
    Amennyiben nem te kezdeményezted ezt a műveletet, kérjük, vedd fel a
    kapcsolatot a rendszer adminisztrátorával.
  </p>

  <p style="margin-top: 24px">
    Üdvözlettel,<br />
    <strong>ETO Beosztáskezelő rendszer</strong>
  </p>
</div>

    `,
  });
}
