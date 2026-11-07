/**
 * Service de MedicationRequest (a prescrição de um atendimento).
 *
 * TODO ARQ-3 — extrair `repositories/medications.repository.ts`
 * (interface + adapter SQLite), como nos ARQ-1 e ARQ-2.
 */
import { ForbiddenError } from "../errors/HttpError";
import {
  medicationsRepository,
  type MedicationsRepository,
} from "../repositories/medications.repository";
import { getEncounterById } from "./encounters.service";
import type { CreateMedicationInput } from "../validation/medications.schemas";

export async function listMedicationsByEncounter(
  encounterId: number,
  repo: MedicationsRepository = medicationsRepository,
) {
  await getEncounterById(encounterId); // 404 se o atendimento não existe
  return repo.findByEncounterId(encounterId);
}

export async function createMedication(
  encounterId: number,
  input: CreateMedicationInput,
  professionalId?: number,
  repo: MedicationsRepository = medicationsRepository,
) {
  const encounter = await getEncounterById(encounterId);

  // Regra fina de domínio (Invariante N2 / AUTH-8):
  // Apenas o profissional que registrou o atendimento pode prescrever nele.
  if (
    !professionalId ||
    (encounter.professionalId !== null &&
      encounter.professionalId !== professionalId)
  ) {
    throw new ForbiddenError(
      "Apenas o profissional que registrou este atendimento pode prescrever nele.",
    );
  }

  return repo.create(encounterId, input);
}
