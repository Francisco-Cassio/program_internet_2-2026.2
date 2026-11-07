/**
 * ============================================================
 * TRILHA AUTH — o guarda na porta
 * ------------------------------------------------------------
 * Na Arquitetura Hexagonal, este arquivo é um ADAPTER DE ENTRADA:
 * o guarda fica na PORTA (middleware), nunca dentro da cozinha
 * (service). O service recebe "quem é o usuário" já resolvido.
 * ============================================================
 */
import "dotenv/config";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ForbiddenError, UnauthorizedError } from "../errors/HttpError";

/** O que o token comprova sobre quem chamou. */
export type AuthenticatedUser = {
  id: number;
  name: string;
  role: "admin" | "profissional" | "recepcao";
};

// Anexamos o usuário autenticado ao Request para os controllers lerem.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

/* ------------------------------------------------------------
   TODO AUTH-5 — requireAuth (autenticação: QUEM é você?)
   ------------------------------------------------------------ */
export function requireAuth(
  request: Request,
  _response: Response,
  next: NextFunction,
) {
  const header = request.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    throw new UnauthorizedError("Token de autenticação ausente ou malformado.");
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    throw new UnauthorizedError("Token de autenticação ausente.");
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("Variável de ambiente JWT_SECRET não configurada no .env.");
  }

  try {
    const decoded = jwt.verify(token, secret);
    if (
      typeof decoded !== "object" ||
      decoded === null ||
      typeof decoded.id !== "number" ||
      typeof decoded.name !== "string" ||
      (decoded.role !== "admin" &&
        decoded.role !== "profissional" &&
        decoded.role !== "recepcao")
    ) {
      throw new UnauthorizedError("Payload do token inválido.");
    }

    request.user = {
      id: decoded.id,
      name: decoded.name,
      role: decoded.role,
    };
    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError("Token inválido ou expirado.");
  }
}

/* ------------------------------------------------------------
   TODO AUTH-6 — Autorização por papel (QUEM pode passar pela porta?)
   ------------------------------------------------------------ */
export function requireRole(...allowedRoles: AuthenticatedUser["role"][]) {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!request.user) {
      throw new UnauthorizedError("Não autenticado.");
    }

    if (!allowedRoles.includes(request.user.role)) {
      throw new ForbiddenError("Você não tem permissão para realizar esta ação.");
    }

    next();
  };
}
