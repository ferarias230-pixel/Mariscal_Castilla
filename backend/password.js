// backend/password.js
// Hash de contraseñas usando scrypt (módulo nativo "crypto" de Node).
// No requiere instalar bcrypt: funciona solo con lo que ya trae Node.
import crypto from "crypto";

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(":")) return false;
  const [salt, hash] = stored.split(":");
  const hashIntento = crypto.scryptSync(password, salt, 64).toString("hex");
  const bufA = Buffer.from(hash, "hex");
  const bufB = Buffer.from(hashIntento, "hex");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
