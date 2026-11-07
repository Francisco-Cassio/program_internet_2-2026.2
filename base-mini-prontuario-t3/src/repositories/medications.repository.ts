/**
 * ============================================================
 * Repository de MedicationRequest — Port & Adapter (Trilha ARQ-3)
 * ------------------------------------------------------------
 * Isola o SQL de prescrições e a conversão snake_case -> camelCase.
 * ============================================================
 */
import { db } from "../database";
import type { CreateMedicationInput } from "../validation/medications.schemas";

export type MedicationRequest = {
  id: number;
  encounterId: number;
  medication: string;
  dosage: string;
};

type MedicationRow = {
  id: number;
  encounter_id: number;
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

function toMedicationJson(row: MedicationRow): MedicationRequest {
  return {
    id: row.id,
    encounterId: row.encounter_id,
    medication: row.medication,
    dosage: row.dosage,
  };
}

const SELECT =
  "SELECT id, encounter_id, medication, dosage FROM medication_requests";

/** O ADAPTER SQLite para MedicationRequest. */
export class SqliteMedicationsRepository implements MedicationsRepository {
  async findByEncounterId(encounterId: number): Promise<MedicationRequest[]> {
    const rows = db
      .prepare(`${SELECT} WHERE encounter_id = ? ORDER BY id`)
      .all(encounterId) as MedicationRow[];
    return rows.map(toMedicationJson);
  }

  async create(
    encounterId: number,
    input: CreateMedicationInput,
  ): Promise<MedicationRequest> {
    const result = db
      .prepare(
        `INSERT INTO medication_requests (encounter_id, medication, dosage)
         VALUES (?, ?, ?)`,
      )
      .run(encounterId, input.medication, input.dosage);

    const row = db
      .prepare(`${SELECT} WHERE id = ?`)
      .get(result.lastInsertRowid) as MedicationRow;
    return toMedicationJson(row);
  }
}

export let medicationsRepository: MedicationsRepository =
  new SqliteMedicationsRepository();

export function setMedicationsRepository(
  repository: MedicationsRepository,
): void {
  medicationsRepository = repository;
}
