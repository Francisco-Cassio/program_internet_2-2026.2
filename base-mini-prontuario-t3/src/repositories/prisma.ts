/**
 * ============================================================
 * Instância única do PrismaClient (Trilha ORM)
 * ------------------------------------------------------------
 * Mora dentro de `src/repositories/` porque, pela regra
 * `so-repositories-importam-o-driver` (.dependency-cruiser.cjs),
 * apenas esta camada pode conhecer `@prisma/client`.
 * ============================================================
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
