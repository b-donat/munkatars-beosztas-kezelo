import dotenv from "dotenv";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import pg from "pg";

dotenv.config({ path: "../.env" });

const PgSession = connectPgSimple(session);
const connectionString = process.env.DATABASE_URL;
const sessionSecret = process.env.SESSION_SECRET;

if (!connectionString) {
  throw new Error("DATABASE_URL hiányzik / DATABASE_URL is missing.");
}

if (!sessionSecret) {
  throw new Error("SESSION_SECRET hiányzik / SESSION_SECRET is missing");
}

const sessionPool = new pg.Pool({
  connectionString,
});

export const SESSION_COOKIE_NAME = "workforce.sid";

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export const sessionMiddleware = session({
  name: SESSION_COOKIE_NAME,
  store: new PgSession({
    pool: sessionPool,
    tableName: "user_sessions",
    createTableIfMissing: false,
  }),

  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,

  cookie: {
    ...sessionCookieOptions,
    maxAge: 12 * 60 * 60 * 1000,
  },
});
