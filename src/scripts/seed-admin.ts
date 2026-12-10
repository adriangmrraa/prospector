/** Creates or rotates an admin using credentials supplied through environment variables. */
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

dotenv.config({ path: [".env.local", ".env"], quiet: true });

async function main() {
  const username = (process.env.PROSPECTOR_ADMIN_USERNAME ?? "admin").trim();
  const password = process.env.PROSPECTOR_ADMIN_PASSWORD;
  if (!process.env.DATABASE_URL || !username || username.length > 100 || !password || password.length < 16) {
    throw new Error("Configurá DATABASE_URL y PROSPECTOR_ADMIN_PASSWORD (al menos 16 caracteres).");
  }
  const [{ db }, { users }] = await Promise.all([import("../db"), import("../db/schema")]);
  const passwordHash = await bcrypt.hash(password, 12);
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.username, username));
  if (existing) await db.update(users).set({ passwordHash }).where(eq(users.id, existing.id));
  else await db.insert(users).values({ username, passwordHash });
  console.log(existing ? "Credencial actualizada." : "Usuario creado.");
}

main().catch(() => {
  console.error("No se pudo crear o actualizar el usuario. Verificá el entorno y la conexión segura.");
  process.exitCode = 1;
});
