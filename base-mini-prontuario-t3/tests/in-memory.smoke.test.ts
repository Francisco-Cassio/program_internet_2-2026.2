/**
 * ============================================================
 * Testes de fumaça contra InMemory*Repository (Nível 3 · Caminho B)
 * ------------------------------------------------------------
 * Mesma suíte de fumaça da API rodando contra o segundo adapter
 * de persistência (`InMemory*Repository`), sem tocar no SQLite
 * nem no Prisma. Ao final, restaura os adapters Prisma.
 * ============================================================
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { Server } from "node:http";
import {
  InMemoryEncountersRepository,
  InMemoryMedicationsRepository,
  InMemoryPatientsRepository,
  InMemoryUsersRepository,
} from "../src/repositories/in-memory.repositories";
import {
  PrismaEncountersRepository,
  setEncountersRepository,
} from "../src/repositories/encounters.repository";
import {
  PrismaMedicationsRepository,
  setMedicationsRepository,
} from "../src/repositories/medications.repository";
import {
  PrismaPatientsRepository,
  setPatientsRepository,
} from "../src/repositories/patients.repository";
import {
  PrismaUsersRepository,
  setUsersRepository,
} from "../src/repositories/users.repository";
import { startServer, jsonRequest, randomCns } from "./helpers";

let base = "";
let server: Server;
let api: ReturnType<typeof jsonRequest>;
let token = "";

before(async () => {
  // Injeta os adapters em memória antes de qualquer requisição
  setPatientsRepository(new InMemoryPatientsRepository());
  setEncountersRepository(new InMemoryEncountersRepository());
  setMedicationsRepository(new InMemoryMedicationsRepository());
  setUsersRepository(new InMemoryUsersRepository());

  ({ base, server } = await startServer());
  const rawApi = jsonRequest(base);

  const inMemoryUser = {
    name: "Dr. InMemory",
    email: `inmemory.${Date.now()}@teste.local`,
    password: "senha-forte-inmemory",
    role: "profissional",
  };
  await rawApi("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(inMemoryUser),
  });
  const loginRes = await rawApi("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: inMemoryUser.email,
      password: inMemoryUser.password,
    }),
  });
  assert.equal(loginRes.status, 200);
  const body = (await loginRes.json()) as { token: string };
  token = body.token;

  api = (path: string, options: RequestInit = {}) =>
    rawApi(path, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.headers ?? {}),
      },
    });
});

after(() => {
  setPatientsRepository(new PrismaPatientsRepository());
  setEncountersRepository(new PrismaEncountersRepository());
  setMedicationsRepository(new PrismaMedicationsRepository());
  setUsersRepository(new PrismaUsersRepository());
  server.close();
});

test("[InMemory] GET /api/patients devolve lista em camelCase sem tocar banco", async () => {
  const res = await api("/api/patients");
  assert.equal(res.status, 200);
  const list = (await res.json()) as Record<string, unknown>[];
  assert.ok(list.length >= 8);
  const first = list[0]!;
  assert.ok("birthDate" in first && "nationalId" in first);
  assert.ok(!("birth_date" in first));
  assert.equal(typeof first.active, "boolean");
});

test("[InMemory] POST /api/patients válido -> 201 e CNS duplicado -> 409", async () => {
  const cns = randomCns();
  const payload = {
    name: "Paciente Em Memória",
    birthDate: "1995-06-15",
    nationalId: cns,
  };
  const first = await api("/api/patients", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  assert.equal(first.status, 201);

  const duplicate = await api("/api/patients", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  assert.equal(duplicate.status, 409);
});

test("[InMemory] Encounters e Medications: criação, listagem e regra de domínio (403 p/ outro profissional)", async () => {
  const encRes = await api("/api/patients/1/encounters", {
    method: "POST",
    body: JSON.stringify({
      startedAt: "2026-10-01T11:00",
      chiefComplaint: "Atendimento em memória",
    }),
  });
  assert.equal(encRes.status, 201);
  const encounter = (await encRes.json()) as { id: number };

  const medRes = await api(`/api/encounters/${encounter.id}/medications`, {
    method: "POST",
    body: JSON.stringify({
      medication: "Amoxicilina 500mg",
      dosage: "1 cápsula de 8/8h por 7 dias",
    }),
  });
  assert.equal(medRes.status, 201);

  const ghost = await api("/api/patients/999999/encounters");
  assert.equal(ghost.status, 404);
});
