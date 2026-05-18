import jwt from "jsonwebtoken";

const fallbackJwtSecret = "change-this-jwt-secret-before-production";
const jwtSecret = process.env.CHURCH_JWT_SECRET ?? fallbackJwtSecret;

if (!process.env.CHURCH_JWT_SECRET) {
  console.warn("[church-api] CHURCH_JWT_SECRET is not set. Using a development fallback secret.");
}

export const createAuthToken = (user) =>
  jwt.sign(
    {
      sub: user.id,
      role: user.role,
      username: user.username,
    },
    jwtSecret,
    {
      expiresIn: "7d",
    },
  );

export const verifyAuthToken = (token) => jwt.verify(token, jwtSecret);
