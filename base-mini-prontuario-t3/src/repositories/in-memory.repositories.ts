/**
 * ============================================================
 * Adapters em Memória — InMemory*Repository (Nível 3 · Caminho B)
 * ------------------------------------------------------------
 * Prova material de que os Ports (interfaces da Trilha ARQ)
 * valem o que custaram: um segundo adapter de persistência
 * 100% em memória implementando exatamente os mesmos contratos
 * (`PatientsRepository`, `EncountersRepository`,
 * `MedicationsRepository`, `UsersRepository`), permitindo rodar
 * toda a suíte de fumaça da API sem tocar em nenhum banco.
 * ============================================================
 */
import { ConflictError, NotFoundError } from "../errors/HttpError";
import type { CreateEncounterInput } from "../validation/encounters.schemas";
import type { CreateMedicationInput } from "../validation/medications.schemas";
import type { CreatePatientInput } from "../validation/patients.schemas";
import type {
  Encounter,
  EncountersRepository,
} from "./encounters.repository";
import type {
  MedicationRequest,
  MedicationsRepository,
} from "./medications.repository";
import type { Patient, PatientsRepository } from "./patients.repository";
import type {
  CreateUserRecord,
  PublicUser,
  UsersRepository,
  UserWithPassword,
} from "./users.repository";

const INITIAL_PATIENTS: Patient[] = [
  {
    id: 1,
    name: "Ana Beatriz Nogueira",
    birthDate: "1991-03-14",
    nationalId: "700012345678901",
    photoUrl: null,
    active: true,
  },
  {
    id: 2,
    name: "Carlos Eduardo Matias",
    birthDate: "1978-11-02",
    nationalId: "700012345678902",
    photoUrl: null,
    active: true,
  },
  {
    id: 3,
    name: "Dulcineia Rocha Lima",
    birthDate: "1955-07-23",
    nationalId: "700012345678903",
    photoUrl: null,
    active: true,
  },
  {
    id: 4,
    name: "Eduardo Vasconcelos",
    birthDate: "2003-01-09",
    nationalId: "700012345678904",
    photoUrl: null,
    active: false,
  },
  {
    id: 5,
    name: "Fernanda Passos Alves",
    birthDate: "1986-09-30",
    nationalId: "700012345678905",
    photoUrl: null,
    active: true,
  },
  {
    id: 6,
    name: "Gustavo Rios Camelo",
    birthDate: "1999-05-17",
    nationalId: "700012345678906",
    photoUrl: null,
    active: true,
  },
  {
    id: 7,
    name: "Helena Marques Sa",
    birthDate: "1968-12-05",
    nationalId: "700012345678907",
    photoUrl: null,
    active: false,
  },
  {
    id: 8,
    name: "Igor Bastos Teixeira",
    birthDate: "1994-08-21",
    nationalId: "700012345678908",
    photoUrl: null,
    active: true,
  },
];

const INITIAL_ENCOUNTERS: Encounter[] = [
  {
    id: 1,
    patientId: 1,
    professionalId: null,
    startedAt: "2026-08-03T08:15",
    chiefComplaint: "Cefaleia ha tres dias",
    notes: "Orientada hidratacao. Retorno em 7 dias.",
  },
  {
    id: 2,
    patientId: 1,
    professionalId: null,
    startedAt: "2026-08-10T14:40",
    chiefComplaint: "Retorno - cefaleia",
    notes: "Melhora do quadro. Alta.",
  },
  {
    id: 3,
    patientId: 2,
    professionalId: null,
    startedAt: "2026-07-29T10:05",
    chiefComplaint: "Dor lombar apos esforco",
    notes: "Repouso relativo e analgesia.",
  },
  {
    id: 4,
    patientId: 3,
    professionalId: null,
    startedAt: "2026-08-11T09:00",
    chiefComplaint: "Controle de pressao arterial",
    notes: "PA 130x80. Mantida a medicacao.",
  },
  {
    id: 5,
    patientId: 5,
    professionalId: null,
    startedAt: "2026-08-12T16:20",
    chiefComplaint: "Tosse seca persistente",
    notes: null,
  },
];

const INITIAL_MEDICATIONS: MedicationRequest[] = [
  {
    id: 1,
    encounterId: 1,
    medication: "Dipirona 500mg",
    dosage: "1 comprimido de 6/6h se dor, por 3 dias",
  },
  {
    id: 2,
    encounterId: 3,
    medication: "Ciclobenzaprina 5mg",
    dosage: "1 comprimido a noite por 5 dias",
  },
  {
    id: 3,
    encounterId: 4,
    medication: "Losartana 50mg",
    dosage: "1 comprimido pela manha, uso continuo",
  },
];

export class InMemoryPatientsRepository implements PatientsRepository {
  private items: Patient[];
  private nextId: number;

  constructor(seed: Patient[] = INITIAL_PATIENTS) {
    this.items = seed.map((item) => ({ ...item }));
    this.nextId =
      this.items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  }

  async findAll(): Promise<Patient[]> {
    return [...this.items]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((item) => ({ ...item }));
  }

  async findById(id: number): Promise<Patient | undefined> {
    const found = this.items.find((item) => item.id === id);
    return found ? { ...found } : undefined;
  }

  async findByNationalId(
    nationalId: string,
  ): Promise<{ id: number } | undefined> {
    const found = this.items.find((item) => item.nationalId === nationalId);
    return found ? { id: found.id } : undefined;
  }

  async create(input: CreatePatientInput): Promise<number> {
    const duplicate = this.items.some(
      (item) => item.nationalId === input.nationalId,
    );
    if (duplicate) {
      throw new ConflictError("Já existe um paciente com este CNS.");
    }

    const id = this.nextId++;
    this.items.push({
      id,
      name: input.name,
      birthDate: input.birthDate,
      nationalId: input.nationalId,
      photoUrl: null,
      active: true,
    });
    return id;
  }

  async updatePhoto(id: number, photoUrl: string): Promise<void> {
    const target = this.items.find((item) => item.id === id);
    if (!target) {
      throw new NotFoundError("Paciente não encontrado.");
    }
    target.photoUrl = photoUrl;
  }
}

export class InMemoryEncountersRepository implements EncountersRepository {
  private items: Encounter[];
  private nextId: number;

  constructor(seed: Encounter[] = INITIAL_ENCOUNTERS) {
    this.items = seed.map((item) => ({ ...item }));
    this.nextId =
      this.items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  }

  async findByPatientId(patientId: number): Promise<Encounter[]> {
    return this.items
      .filter((item) => item.patientId === patientId)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .map((item) => ({ ...item }));
  }

  async findById(id: number): Promise<Encounter | undefined> {
    const found = this.items.find((item) => item.id === id);
    return found ? { ...found } : undefined;
  }

  async create(
    patientId: number,
    input: CreateEncounterInput,
    professionalId: number | null = null,
  ): Promise<number> {
    const id = this.nextId++;
    this.items.push({
      id,
      patientId,
      professionalId,
      startedAt: input.startedAt,
      chiefComplaint: input.chiefComplaint,
      notes: input.notes ?? null,
    });
    return id;
  }
}

export class InMemoryMedicationsRepository implements MedicationsRepository {
  private items: MedicationRequest[];
  private nextId: number;

  constructor(seed: MedicationRequest[] = INITIAL_MEDICATIONS) {
    this.items = seed.map((item) => ({ ...item }));
    this.nextId =
      this.items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  }

  async findByEncounterId(encounterId: number): Promise<MedicationRequest[]> {
    return this.items
      .filter((item) => item.encounterId === encounterId)
      .sort((a, b) => a.id - b.id)
      .map((item) => ({ ...item }));
  }

  async create(
    encounterId: number,
    input: CreateMedicationInput,
  ): Promise<MedicationRequest> {
    const created: MedicationRequest = {
      id: this.nextId++,
      encounterId,
      medication: input.medication,
      dosage: input.dosage,
    };
    this.items.push(created);
    return { ...created };
  }
}

export class InMemoryUsersRepository implements UsersRepository {
  private items: UserWithPassword[] = [];
  private nextId = 1;

  async findByEmail(email: string): Promise<UserWithPassword | undefined> {
    const found = this.items.find((item) => item.email === email);
    return found ? { ...found } : undefined;
  }

  async findById(id: number): Promise<PublicUser | undefined> {
    const found = this.items.find((item) => item.id === id);
    if (!found) return undefined;
    return {
      id: found.id,
      name: found.name,
      email: found.email,
      role: found.role,
    };
  }

  async create(data: CreateUserRecord): Promise<PublicUser> {
    const duplicate = this.items.some((item) => item.email === data.email);
    if (duplicate) {
      throw new ConflictError("Já existe um usuário com este e-mail.");
    }

    const created: UserWithPassword = {
      id: this.nextId++,
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role,
    };
    this.items.push(created);
    return {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
    };
  }
}
