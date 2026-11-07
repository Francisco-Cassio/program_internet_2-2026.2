/**
 * Service de Encounter.
 *
 * TODO ARQ-2 — mesmo movimento do ARQ-1: extrair
 * `repositories/encounters.repository.ts` (interface + adapter
 * SQLite) e remover o `import { db }` daqui.
 *
 * TODO AUTH-8 — (parte NÃO guiada) quando `professional_id`
 * existir em encounters, `createEncounter` passa a registrar
 * QUEM registrou — e nasce aqui a regra de domínio da matriz
 * de permissões que middleware nenhum resolve sozinho.
 */
import { NotFoundError } from "../errors/HttpError";
import {
  encountersRepository,
  type EncountersRepository,
} from "../repositories/encounters.repository";
import { getPatientById } from "./patients.service";
import type { CreateEncounterInput } from "../validation/encounters.schemas";

export async function listEncountersByPatient(
  patientId: number,
  repo: EncountersRepository = encountersRepository,
) {
  await getPatientById(patientId); // 404 se o paciente não existe
  return repo.findByPatientId(patientId);
}

export async function getEncounterById(
  id: number,
  repo: EncountersRepository = encountersRepository,
) {
  const encounter = await repo.findById(id);
  if (!encounter) {
    throw new NotFoundError("Atendimento não encontrado.");
  }
  return encounter;
}

export async function createEncounter(
  patientId: number,
  input: CreateEncounterInput,
  professionalId: number | null = null,
  repo: EncountersRepository = encountersRepository,
) {
  await getPatientById(patientId);
  const createdId = await repo.create(patientId, input, professionalId);
  return getEncounterById(createdId, repo);
}
