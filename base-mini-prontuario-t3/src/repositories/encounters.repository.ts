/**
 * ============================================================
 * Repository de Encounter — Port & Adapter Prisma (Trilha ORM-4)
 * ------------------------------------------------------------
 * Reimplementa `EncountersRepository` usando `@prisma/client`
 * sem alterar a interface nem o service.
 * ============================================================
 */
import type { CreateEncounterInput } from "../validation/encounters.schemas";
import { prisma } from "./prisma";

export type Encounter = {
  id: number;
  patientId: number;
  startedAt: string;
  chiefComplaint: string;
  notes: string | null;
};

/** O PORT — contrato que o service de Encounter enxerga. */
export interface EncountersRepository {
  findByPatientId(patientId: number): Promise<Encounter[]>;
  findById(id: number): Promise<Encounter | undefined>;
  create(patientId: number, input: CreateEncounterInput): Promise<number>;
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
      startedAt: row.startedAt,
      chiefComplaint: row.chiefComplaint,
      notes: row.notes,
    };
  }

  async create(
    patientId: number,
    input: CreateEncounterInput,
  ): Promise<number> {
    const created = await prisma.encounter.create({
      data: {
        patientId,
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
