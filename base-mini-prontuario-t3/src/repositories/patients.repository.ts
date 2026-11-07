/**
 * ============================================================
 * Repository de Patient — Port & Adapter (Trilha ARQ-1)
 * ------------------------------------------------------------
 * O port (`PatientsRepository`) define o contrato que o service
 * enxerga, falando a língua do domínio (camelCase, boolean).
 * O adapter (`SqlitePatientsRepository`) encapsula o SQL e a
 * tradução snake_case -> camelCase.
 * ============================================================
 */
import { db } from "../database";
import { ConflictError } from "../errors/HttpError";
import type { CreatePatientInput } from "../validation/patients.schemas";

export type Patient = {
  id: number;
  name: string;
  birthDate: string;
  nationalId: string;
  photoUrl: string | null;
  active: boolean;
};

type PatientRow = {
  id: number;
  name: string;
  birth_date: string;
  national_id: string;
  photo_url: string | null;
  active: number;
};

/** O PORT — contrato que o service consome, independente de tecnologia. */
export interface PatientsRepository {
  findAll(): Promise<Patient[]>;
  findById(id: number): Promise<Patient | undefined>;
  findByNationalId(nationalId: string): Promise<{ id: number } | undefined>;
  create(input: CreatePatientInput): Promise<number>;
  updatePhoto(id: number, photoUrl: string): Promise<void>;
}

/** Tradução banco -> domínio. O formato interno (snake_case, 0/1) nunca vaza. */
function toPatientJson(row: PatientRow): Patient {
  return {
    id: row.id,
    name: row.name,
    birthDate: row.birth_date,
    nationalId: row.national_id,
    photoUrl: row.photo_url,
    active: row.active === 1,
  };
}

const SELECT =
  "SELECT id, name, birth_date, national_id, photo_url, active FROM patients";

/** O ADAPTER SQLite — único lugar que conhece `db` para Patient. */
export class SqlitePatientsRepository implements PatientsRepository {
  async findAll(): Promise<Patient[]> {
    const rows = db.prepare(`${SELECT} ORDER BY name`).all() as PatientRow[];
    return rows.map(toPatientJson);
  }

  async findById(id: number): Promise<Patient | undefined> {
    const row = db
      .prepare(`${SELECT} WHERE id = ?`)
      .get(id) as PatientRow | undefined;
    return row ? toPatientJson(row) : undefined;
  }

  async findByNationalId(
    nationalId: string,
  ): Promise<{ id: number } | undefined> {
    const row = db
      .prepare("SELECT id FROM patients WHERE national_id = ?")
      .get(nationalId) as { id: number } | undefined;
    return row;
  }

  async create(input: CreatePatientInput): Promise<number> {
    try {
      const result = db
        .prepare(
          `INSERT INTO patients (name, birth_date, national_id, active)
           VALUES (?, ?, ?, 1)`,
        )
        .run(input.name, input.birthDate, input.nationalId);
      return Number(result.lastInsertRowid);
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code: unknown }).code === "SQLITE_CONSTRAINT_UNIQUE"
      ) {
        throw new ConflictError("Já existe um paciente com este CNS.");
      }
      throw error;
    }
  }

  async updatePhoto(id: number, photoUrl: string): Promise<void> {
    db.prepare("UPDATE patients SET photo_url = ? WHERE id = ?").run(
      photoUrl,
      id,
    );
  }
}

export let patientsRepository: PatientsRepository =
  new SqlitePatientsRepository();

export function setPatientsRepository(repository: PatientsRepository): void {
  patientsRepository = repository;
}
