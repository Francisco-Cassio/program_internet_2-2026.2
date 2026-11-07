/**
 * ============================================================
 * Repository de Encounter — Port & Adapter Prisma (Trilha ORM-4 + AUTH-8)
 * ------------------------------------------------------------
 * Reimplementa `EncountersRepository` usando `@prisma/client`
 * e armazena `professionalId` (quem registrou o atendimento).
 * ============================================================
 */
import type { CreateEncounterInput } from "../validation/encounters.schemas";
import { prisma } from "./prisma";

export type Encounter = {
  id: number;
  patientId: number;
  professionalId: number | null;
  startedAt: string;
  chiefComplaint: string;
  notes: string | null;
};

/** O PORT — contrato que o service de Encounter enxerga. */
export interface EncountersRepository {
  findByPatientId(patientId: number): Promise<Encounter[]>;
  findById(id: number): Promise<Encounter | undefined>;
  create(
    patientId: number,
    input: CreateEncounterInput,
    professionalId?: number | null,
  ): Promise<number>;
}

/** O ADAPTER Prisma para Encounter. */
export class PrismaEncountersRepository implements EncountersRepository {
  async findByPatientId(patientId: number): Promise<Encounter[]> {
    const rows = await prisma.encounter.findMany({
      where: { patientId },
      orderBy: { startedAt: "desc" },
    });
    return rows.map((row) => ({
      id: row.id,
      patientId: row.patientId,
      professionalId: row.professionalId,
      startedAt: row.startedAt,
      chiefComplaint: row.chiefComplaint,
      notes: row.notes,
    }));
  }

  async findById(id: number): Promise<Encounter | undefined> {
    const row = await prisma.encounter.findUnique({
      where: { id },
    });
    if (!row) return undefined;
    return {
      id: row.id,
      patientId: row.patientId,
      professionalId: row.professionalId,
      startedAt: row.startedAt,
      chiefComplaint: row.chiefComplaint,
      notes: row.notes,
    };
  }

  async create(
    patientId: number,
    input: CreateEncounterInput,
    professionalId: number | null = null,
  ): Promise<number> {
    const created = await prisma.encounter.create({
      data: {
        patientId,
        professionalId,
        startedAt: input.startedAt,
        chiefComplaint: input.chiefComplaint,
        notes: input.notes ?? null,
      },
    });
    return created.id;
  }
}

export let encountersRepository: EncountersRepository =
  new PrismaEncountersRepository();

export function setEncountersRepository(
  repository: EncountersRepository,
): void {
  encountersRepository = repository;
}
