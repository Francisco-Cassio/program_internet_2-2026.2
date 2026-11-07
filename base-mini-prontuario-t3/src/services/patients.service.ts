/**
 * ============================================================
 * Service de Patient — a camada que DECIDE.
 * ------------------------------------------------------------
 * Aqui moram: regra de negócio, acesso a dados e a tradução
 * snake_case (banco) -> camelCase (API). Nada de req/res.
 *
 * TODO ARQ-1 — Extrair o Repository de Patient
 * ------------------------------------------------------------
 * Este service DECIDE e também BUSCA — duas responsabilidades.
 * Sua tarefa na trilha ARQ:
 *   1. Criar `repositories/patients.repository.ts` com a
 *      INTERFACE `PatientsRepository` (o "port": findAll,
 *      findById, findByNationalId, create, updatePhoto) e a
 *      implementação `SqlitePatientsRepository` (o "adapter"),
 *      levando TODO o SQL deste arquivo para lá.
 *   2. Este service passa a receber o repository e a conhecer
 *      apenas a interface. O `import { db }` abaixo DESAPARECE.
 * Prova de pronto: `npm run gate` verde E, fechando a trilha,
 * o TODO ARQ-6 (.dependency-cruiser.cjs): a regra que proíbe
 * services de importarem `database` passa a existir — a régua
 * sobe a escada de enforcement junto com o código.
 * ============================================================
 */
import { ConflictError, NotFoundError } from "../errors/HttpError";
import {
  patientsRepository,
  type PatientsRepository,
} from "../repositories/patients.repository";
import type { CreatePatientInput } from "../validation/patients.schemas";

export async function listPatients(
  repo: PatientsRepository = patientsRepository,
) {
  return repo.findAll();
}

export async function getPatientById(
  id: number,
  repo: PatientsRepository = patientsRepository,
) {
  const patient = await repo.findById(id);

  if (!patient) {
    // "Não encontrei" não é problema do servidor: é 404, não 500.
    throw new NotFoundError("Paciente não encontrado.");
  }
  return patient;
}

export async function createPatient(
  input: CreatePatientInput,
  repo: PatientsRepository = patientsRepository,
) {
  // Invariante N1: CNS único. Deixar o INSERT estourar viraria um
  // 500 mentiroso — o servidor está ótimo; o dado é que repetiu.
  const duplicate = await repo.findByNationalId(input.nationalId);

  if (duplicate) {
    throw new ConflictError("Já existe um paciente com este CNS.");
  }

  const createdId = await repo.create(input);
  return getPatientById(createdId, repo);
}

export async function setPatientPhoto(
  id: number,
  photoUrl: string,
  repo: PatientsRepository = patientsRepository,
) {
  await getPatientById(id, repo); // garante o 404 antes de gravar
  await repo.updatePhoto(id, photoUrl);
  return getPatientById(id, repo);
}
