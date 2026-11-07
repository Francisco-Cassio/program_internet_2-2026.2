/**
 * Service de MedicationRequest (a prescrição de um atendimento).
 *
 * TODO ARQ-3 — extrair `repositories/medications.repository.ts`
 * (interface + adapter SQLite), como nos ARQ-1 e ARQ-2.
 */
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
  repo: MedicationsRepository = medicationsRepository,
) {
  await getEncounterById(encounterId);
  return repo.create(encounterId, input);
}
