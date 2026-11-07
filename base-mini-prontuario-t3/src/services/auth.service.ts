/**
 * ============================================================
 * Service de Auth — Identidade (argon2 + JWT) (Trilha AUTH-3)
 * ------------------------------------------------------------
 * Regras de segurança:
 * 1. Senha em texto puro JAMAIS toca o repository/banco:
 *    o hash argon2 nasce aqui antes do create().
 * 2. Falha no login NUNCA revela se o erro foi no e-mail ou
 *    na senha (evita enumeração de usuários).
 * 3. O payload do JWT carrega apenas { id, name, role } —
 *    nunca hash de senha ou dados sensíveis.
 * ============================================================
 */
import "dotenv/config";
import argon2 from "argon2";
import jwt, { type SignOptions } from "jsonwebtoken";
import { ConflictError, UnauthorizedError } from "../errors/HttpError";
import {
  usersRepository,
  type PublicUser,
  type UsersRepository,
} from "../repositories/users.repository";
import type { LoginInput, RegisterInput } from "../validation/auth.schemas";

// Hash Argon2id constante para mitigar enumeração de e-mails por timing attack
const DUMMY_PASSWORD_HASH =
  "$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHR2YWx1ZQ$RdescudvJCsgt3ub+b+dWRWJTmaaJObG";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Variável de ambiente JWT_SECRET não configurada no .env.");
  }
  return secret;
}

export async function registerUser(
  input: RegisterInput,
  repo: UsersRepository = usersRepository,
): Promise<PublicUser> {
  const existing = await repo.findByEmail(input.email);
  if (existing) {
    throw new ConflictError("Já existe um usuário com este e-mail.");
  }

  const passwordHash = await argon2.hash(input.password);

  return repo.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: input.role,
  });
}

export async function loginUser(
  input: LoginInput,
  repo: UsersRepository = usersRepository,
): Promise<{ token: string; user: PublicUser }> {
  const user = await repo.findByEmail(input.email);
  const passwordValid = await argon2.verify(
    user ? user.passwordHash : DUMMY_PASSWORD_HASH,
    input.password,
  );

  if (!user || !passwordValid) {
    throw new UnauthorizedError("Credenciais inválidas.");
  }

  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "15m") as SignOptions["expiresIn"];
  const token = jwt.sign(
    { id: user.id, name: user.name, role: user.role },
    getJwtSecret(),
    { expiresIn },
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}
