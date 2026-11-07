/**
 * ============================================================
 * Repository de User — Port & Adapter Prisma (Trilha AUTH)
 * ------------------------------------------------------------
 * Isola o acesso à tabela `users` via Prisma Client.
 * ============================================================
 */
import { ConflictError } from "../errors/HttpError";
import type { UserRole } from "../validation/auth.schemas";
import { prisma } from "./prisma";

export type PublicUser = {
  id: number;
  name: string;
  email: string;
  role: UserRole;
};

export type UserWithPassword = PublicUser & {
  passwordHash: string;
};

export type CreateUserRecord = {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
};

/** O PORT — contrato de persistência de usuários para o service de Auth. */
export interface UsersRepository {
  findByEmail(email: string): Promise<UserWithPassword | undefined>;
  findById(id: number): Promise<PublicUser | undefined>;
  create(data: CreateUserRecord): Promise<PublicUser>;
}

/** O ADAPTER Prisma para User. */
export class PrismaUsersRepository implements UsersRepository {
  async findByEmail(email: string): Promise<UserWithPassword | undefined> {
    const row = await prisma.user.findUnique({
      where: { email },
    });
    if (!row) return undefined;
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      passwordHash: row.passwordHash,
      role: row.role as UserRole,
    };
  }

  async findById(id: number): Promise<PublicUser | undefined> {
    const row = await prisma.user.findUnique({
      where: { id },
    });
    if (!row) return undefined;
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role as UserRole,
    };
  }

  async create(data: CreateUserRecord): Promise<PublicUser> {
    try {
      const created = await prisma.user.create({
        data: {
          name: data.name,
          email: data.email,
          passwordHash: data.passwordHash,
          role: data.role,
        },
      });
      return {
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role as UserRole,
      };
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code: unknown }).code === "P2002"
      ) {
        throw new ConflictError("Já existe um usuário com este e-mail.");
      }
      throw error;
    }
  }
}

export let usersRepository: UsersRepository = new PrismaUsersRepository();

export function setUsersRepository(repository: UsersRepository): void {
  usersRepository = repository;
}
