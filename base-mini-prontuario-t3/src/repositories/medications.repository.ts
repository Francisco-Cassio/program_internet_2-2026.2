/**
 * ============================================================
 * Repository de MedicationRequest — Port & Adapter Prisma (Trilha ORM-4)
 * ------------------------------------------------------------
 * Reimplementa `MedicationsRepository` usando `@prisma/client`
 * sem alterar a interface nem o service.
 * ============================================================
 */
import type { CreateMedicationInput } from "../validation/medications.schemas";
import { prisma } from "./prisma";

export type MedicationRequest = {
  id: number;
  encounterId: number;
  medication: string;
  dosage: string;
};

/** O PORT — contrato que o service de MedicationRequest enxerga. */
export interface MedicationsRepository {
  findByEncounterId(encounterId: number): Promise<MedicationRequest[]>;
  create(
    encounterId: number,
    input: CreateMedicationInput,
  ): Promise<MedicationRequest>;
}

/** O ADAPTER Prisma para MedicationRequest. */
export class PrismaMedicationsRepository implements MedicationsRepository {
  async findByEncounterId(encounterId: number): Promise<MedicationRequest[]> {
    const rows = await prisma.medicationRequest.findMany({
      where: { encounterId },
      orderBy: { id: "asc" },
    });
    return rows.map((row) => ({
      id: row.id,
      encounterId: row.encounterId,
      medication: row.medication,
      dosage: row.dosage,
    }));
  }

  async create(
    encounterId: number,
    input: CreateMedicationInput,
  ): Promise<MedicationRequest> {
    const created = await prisma.medicationRequest.create({
      data: {
        encounterId,
        medication: input.medication,
        dosage: input.dosage,
      },
    });
    return {
      id: created.id,
      encounterId: created.encounterId,
      medication: created.medication,
      dosage: created.dosage,
    };
  }
}

export let medicationsRepository: MedicationsRepository =
  new PrismaMedicationsRepository();

export function setMedicationsRepository(
  repository: MedicationsRepository,
): void {
  medicationsRepository = repository;
}
