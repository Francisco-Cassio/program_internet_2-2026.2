/**
 * ============================================================
 * Repository de Patient — Port & Adapter Prisma (Trilha ORM-3)
 * ------------------------------------------------------------
 * O port (`PatientsRepository`) permanece idêntico ao da Trilha
 * ARQ — o service não percebe que better-sqlite3 deu lugar ao
 * `@prisma/client`. A conversão `active` (0/1 -> boolean)
 * continua encapsulada aqui no adapter.
 * ============================================================
 */
import type { Patient as PrismaPatient } from "@prisma/client";
import { ConflictError, NotFoundError } from "../errors/HttpError";
import type { CreatePatientInput } from "../validation/patients.schemas";
import { prisma } from "./prisma";

export type Patient = {
  id: number;
  name: string;
  birthDate: string;
  nationalId: string;
  photoUrl: string | null;
  active: boolean;
};

/** O PORT — contrato que o service consome, independente de tecnologia. */
export interface PatientsRepository {
  findAll(): Promise<Patient[]>;
  findById(id: number): Promise<Patient | undefined>;
  findByNationalId(nationalId: string): Promise<{ id: number } | undefined>;
  create(input: CreatePatientInput): Promise<number>;
  updatePhoto(id: number, photoUrl: string): Promise<void>;
}

/** Tradução model Prisma (active Int 0/1) -> domínio (active boolean). */
function toPatientJson(row: PrismaPatient): Patient {
  return {
    id: row.id,
    name: row.name,
    birthDate: row.birthDate,
    nationalId: row.nationalId,
    photoUrl: row.photoUrl,
    active: row.active === 1,
  };
}

/** O ADAPTER Prisma — mesma interface, novo motor de persistência. */
export class PrismaPatientsRepository implements PatientsRepository {
  async findAll(): Promise<Patient[]> {
    const rows = await prisma.patient.findMany({
      orderBy: { name: "asc" },
    });
    return rows.map(toPatientJson);
  }

  async findById(id: number): Promise<Patient | undefined> {
    const row = await prisma.patient.findUnique({
      where: { id },
    });
    return row ? toPatientJson(row) : undefined;
  }

  async findByNationalId(
    nationalId: string,
  ): Promise<{ id: number } | undefined> {
    const row = await prisma.patient.findUnique({
      where: { nationalId },
      select: { id: true },
    });
    return row ?? undefined;
  }

  async create(input: CreatePatientInput): Promise<number> {
    try {
      const created = await prisma.patient.create({
        data: {
          name: input.name,
          birthDate: input.birthDate,
          nationalId: input.nationalId,
          active: 1,
        },
      });
      return created.id;
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code: unknown }).code === "P2002"
      ) {
        throw new ConflictError("Já existe um paciente com este CNS.");
      }
      throw error;
    }
  }

  async updatePhoto(id: number, photoUrl: string): Promise<void> {
    try {
      await prisma.patient.update({
        where: { id },
        data: { photoUrl },
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code: unknown }).code === "P2025"
      ) {
        throw new NotFoundError("Paciente não encontrado.");
      }
      throw error;
    }
  }
}

export let patientsRepository: PatientsRepository =
  new PrismaPatientsRepository();

export function setPatientsRepository(repository: PatientsRepository): void {
  patientsRepository = repository;
}
