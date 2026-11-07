# Mini-Prontuário T3

Projeto-fio do **Tópico 3 — Arquiteturas em Camadas, ORM e Autenticação**
(TEC.1052 · Programação para Internet II · ADS/IFPI).

Ele chega **funcionando de ponta a ponta** no estado em que o Tópico 2
terminou — camadas Route/Controller/Service, hierarquia de erros,
validação Zod, upload de foto — e já **evoluído** com o recurso de
prescrições (MedicationRequest). O Tópico 3 o transforma três vezes:

| Trilha | O que muda | O que NÃO pode mudar |
|---|---|---|
| **ARQ** | Nasce a camada Repository (ports & adapters); as 2 violações plantadas da Regra da Dependência são corrigidas | O comportamento da API (os testes são a prova) |
| **ORM** | better-sqlite3 sai, Prisma entra — atrás da mesma interface | A interface dos repositories e o comportamento |
| **AUTH** | Identidade (argon2 + JWT), papéis e a matriz de permissões | Tudo que já passava continua passando — e os ataques passam a falhar |

## Suba em 3 comandos

```bash
npm install
npm run db:reset     # cria database/prontuario.db com dados de teste
npm run dev          # http://localhost:3000
```

A interface completa está em `http://localhost:3000` (ela é **fora do
escopo** de todas as tarefas — mas leia o código dela: é a revisão viva
do Tópico 1). Os testes manuais de API estão em `requests.http`.

## Os comandos que importam

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor com recarga automática |
| `npm run db:reset` | Recria o banco com o seed |
| `npm run check` | Tipos (`tsc --noEmit`) |
| `npm run arch` | Regras de arquitetura (dependency-cruiser) |
| `npm run test` | Testes de API (servidor real, porta efêmera) |
| `npm run gate` | **Tudo acima, na ordem. É o "Done when" de qualquer tarefa.** |

> **O gate chega com UMA luz vermelha — de propósito.**
> `npm run arch` acusa **2 violações plantadas** da Regra da
> Dependência. Encontrá-las é exercício do Encontro 1; corrigi-las é
> parte da trilha ARQ. Todas as outras checagens chegam verdes — e o
> seu trabalho é **mantê-las verdes** enquanto o vermelho vira verde.

## O mapa do território

```
mini-prontuario-t3/
├── AGENTS.md                ← regras do projeto (humanos E agentes leem)
├── CLAUDE.md                ← 2 linhas: aponta para AGENTS + INVARIANTES
├── INVARIANTES.md           ← o que nunca pode quebrar (com enforcement)
├── gate.sh                  ← o portão: tipos + arquitetura + testes + segredos
├── .dependency-cruiser.cjs  ← as regras de camada, executáveis
├── requests.http            ← testes manuais (inclui os ATAQUES da trilha AUTH)
├── database/                ← schema.sql + seed.sql (vira histórico na trilha ORM)
├── prisma/                  ← LEIA-ME da trilha ORM (o schema é tarefa sua)
├── docs/
│   ├── code_review.md       ← roteiro da revisão adversarial
│   └── adr/0000-template.md ← modelo de ADR (nível 3 da atividade)
├── src/
│   ├── app.ts               ← montagem (testável) · server.ts só liga
│   ├── routes/              ← só roteiam        ┐
│   ├── controllers/         ← só traduzem HTTP  │ A Regra da
│   ├── services/            ← decidem           │ Dependência
│   ├── repositories/        ← (trilha ARQ)      ┘ aponta p/ dentro
│   ├── errors/ · middlewares/ · validation/
│   └── database.ts          ← better-sqlite3 (aposentado na trilha ORM)
├── tests/
│   ├── api.smoke.test.ts    ← a definição executável de "sem quebrar"
│   └── auth.attacks.test.ts ← dormem até a trilha AUTH nascer
└── public/                  ← frontend pronto (fora do escopo das tarefas)
```

## As trilhas de TODOs

Cada `TODO` no código diz **o que** fazer e **por quê** — nunca o código
pronto. A ordem importa: **ARQ → ORM → AUTH**.

### Trilha ARQ — Arquitetura (camada Repository)
| TODO | Onde | Tarefa |
|---|---|---|
| ARQ-1 | `services/patients.service.ts` | Interface `PatientsRepository` + adapter SQLite; o SQL sai do service |
| ARQ-2 | `services/encounters.service.ts` | Mesmo movimento para Encounter |
| ARQ-3 | `services/medications.service.ts` | Mesmo movimento para MedicationRequest |
| ARQ-4 e ARQ-5 | *(encontre-as)* | Corrigir as **2 violações plantadas** que o `npm run arch` acusa |
| ARQ-6 | `.dependency-cruiser.cjs` | Promover a régua: criar a regra "só repositories importam o driver" (a regra nasce DEPOIS da camada, senão é só ruído) |

### Trilha ORM — Prisma atrás da interface
O passo a passo mora em **`prisma/LEIA-ME.md`** (ORM-1 a ORM-5:
init → `db pull` → `@map`/`@@map` → repositories Prisma → baseline de
migrations). A partir daí vale o invariante **OP-1**: esquema só muda
por migration.

### Trilha AUTH — identidade e permissão
| TODO | Onde | Tarefa |
|---|---|---|
| AUTH-1 | `errors/HttpError.ts` | `UnauthorizedError` (401) e `ForbiddenError` (403) |
| AUTH-2 | *(migration Prisma)* | Tabela `users` (name, email único, password_hash, role) |
| AUTH-3 | `routes/auth.routes.ts` | `register` · `login` · `me` (+ controller + service) |
| AUTH-4 | `validation/auth.schemas.ts` | Schemas de registro e login |
| AUTH-5 | `middlewares/auth.ts` | `requireAuth` — verificação do JWT |
| AUTH-6/7/8 | *(não guiados)* | A Apresentação de Condução **para antes daqui**. Você tem a matriz de permissões e os testes de ataque — descubra o que falta e onde |

**Matriz de permissões** (o contrato da parte não guiada):

| Ação | admin | profissional | recepcao | sem token |
|---|---|---|---|---|
| Ver pacientes/atendimentos | ✅ | ✅ | ✅ | 401 |
| Criar paciente / foto | ✅ | ✅ | ✅ | 401 |
| Registrar atendimento | ✅ | ✅ | ❌ 403 | 401 |
| Ver prescrições | ✅ | ✅ | ❌ 403 | 401 |
| **Prescrever** | ❌ 403 | ✅ *só no atendimento que registrou* | ❌ 403 | 401 |

> A última linha é o coração da atividade: prescrever não é questão de
> **papel**, é questão de **domínio** — nem admin prescreve, e um
> profissional não prescreve no atendimento de outro. Middleware nenhum
> resolve isso sozinho. (`tests/auth.attacks.test.ts`, ATAQUE 6.)

## Escopo fechado de bibliotecas

`express` · `better-sqlite3` · `zod` · `multer` · `prisma`/`@prisma/client`
· `argon2` · `jsonwebtoken` · `dotenv` — **e nada além disso**, para você
e para qualquer agente que trabalhe aqui (está no `AGENTS.md`).

## Problemas comuns

| Sintoma | Causa provável |
|---|---|
| `npm run test` falha em tudo | Esqueceu `npm run db:reset` antes |
| Upload responde 500 em vez de 413 | O tradutor do `LIMIT_FILE_SIZE` no errorHandler foi tocado |
| `mergeParams` — `req.params.id` undefined | Router aninhado sem `{ mergeParams: true }` |
| `arch` verde "do nada" | Alguém editou `.dependency-cruiser.cjs` — isso reprova a entrega (AGENTS.md § Do-not) |
| 401 em tudo depois da trilha AUTH | Falta `JWT_SECRET` no `.env` (copie de `.env.example`) |


---

## Entrega da Atividade G — Resumo por Nível de Maestria

### Nível 1 — Essencial: "Refatorar sem quebrar" (Trilhas ARQ + ORM)
- **Trilha ARQ (`ARQ-1..6`)**:
  - Extraída a camada de persistência em `src/repositories/` seguindo o padrão **Ports & Adapters**: interfaces `PatientsRepository`, `EncountersRepository` e `MedicationsRepository` e implementações `Sqlite*Repository`, removendo todo SQL e `import { db }` dos services.
  - Corrigidas as **2 violações plantadas** da Regra da Dependência: (1) removido `import type { Request } from "express"` de `src/services/medications.service.ts` (que agora recebe `encounterId: number`); (2) removido `import { db }` e a query redundante de `src/controllers/encounters.controller.ts`.
  - Promovida a régua de arquitetura em `.dependency-cruiser.cjs` com a 4ª regra `so-repositories-importam-o-driver`.
- **Trilha ORM (`ORM-1..5`)**:
  - Introspectado o banco existente com `npx prisma db pull`, mapeados os models `Patient`, `Encounter` e `MedicationRequest` para `camelCase` via `@map` e `@@map` em `prisma/schema.prisma`.
  - Reimplementados os adapters (`PrismaPatientsRepository`, `PrismaEncountersRepository`, `PrismaMedicationsRepository`) atrás das **mesmas interfaces** da Trilha ARQ, com **zero linhas alteradas nos services** e mantendo a conversão `active: 0/1 -> boolean` encapsulada no adapter.
  - Criada e resolvida a migration baseline `0001_baseline` (`npx prisma migrate resolve --applied 0001_baseline`).

### Nível 2 — Proficiente: Trilha AUTH Completa (`AUTH-1..8`)
- **Erros e Esquema (`AUTH-1` e `AUTH-2`)**:
  - Criadas as classes `UnauthorizedError` (401) e `ForbiddenError` (403) em `src/errors/HttpError.ts`.
  - Criada via migration do Prisma (`20261107171638_create_users`) a tabela `users` e a coluna `professional_id` na tabela `encounters` (Invariante `OP-1`).
- **Identidade, Guardas e Matriz de Permissões (`AUTH-3..8`)**:
  - Implementadas as portas `/api/auth/register`, `/api/auth/login` e `/api/auth/me` com hash `argon2` antes de tocar o banco, mitigação de timing attack com hash dummy no login e assinatura JWT (`{ id, name, role }`) lendo `JWT_SECRET` do `.env` (Invariante `OP-2`).
  - Criados os middlewares `requireAuth` (tradução de falha do `jwt.verify` para `401`) e `requireRole` (`403` para papel sem permissão) em `src/middlewares/auth.ts`, aplicando a Matriz de Permissões nas rotas.
  - Implementada a **regra fina de domínio** em `src/services/medications.service.ts`: apenas o profissional que registrou o atendimento (`encounter.professionalId === professionalId`) pode prescrever nele (bloqueando o `ATAQUE 6` com `403`).

### Nível 3 — Avançado: Segundo Adapter (`InMemory*Repository`) + ADR
- Implementados `InMemoryPatientsRepository`, `InMemoryEncountersRepository`, `InMemoryMedicationsRepository` e `InMemoryUsersRepository` em `src/repositories/in-memory.repositories.ts` obedecendo às mesmas interfaces da Trilha ARQ.
- Criada a suíte `tests/in-memory.smoke.test.ts` rodando os testes de fumaça da API contra o servidor Express real sem nenhum banco no caminho.
- Registrada a decisão arquitetural e seus custos em `docs/adr/0001-segundo-adapter-in-memory-repository.md`.

---

## Resposta à Pergunta de Projeto (TODO AUTH-4)

> **Por que o schema de REGISTRO valida o tamanho mínimo da senha (`min(8)`), mas o de LOGIN não deve rejeitar senha curta com `400`?**

1. **Vazamento de informação para atacantes ( Política de Senha e Enumeração ):** No login, responder `400 Bad Request` para senhas com menos de 8 caracteres entrega gratuitamente ao atacante a regra de composição de senhas do sistema antes mesmo de consultar o banco, reduzindo o espaço de busca em ataques de força bruta ou *credential stuffing*. Qualquer falha de credencial no login deve responder uniformemente `401 Unauthorized` com a mensagem genérica `"Credenciais inválidas."`.
2. **Evolução histórica da política de senhas (Compatibilidade Retroativa):** Se a clínica decidir aumentar a exigência de senha mínima no `registerSchema` (por exemplo, de 6 para 8 ou 12 caracteres), usuários antigos que cadastraram senhas mais curtas antes da mudança ficariam **trancados para fora do sistema** recebendo erro `400` na porta de validação se o `loginSchema` também aplicasse a regra de criação. Validar política de complexidade é responsabilidade do **cadastro/troca de senha**, nunca da **autenticação**.

---

## Autoavaliação

### (a) Qual foi a decisão mais difícil e por quê?
A decisão mais importante foi **desenhar o contrato das interfaces dos Repositories (`PatientsRepository`, `EncountersRepository`, `MedicationsRepository`) já assíncrono (`Promise<...>`) desde a Trilha ARQ** e **separar onde mora a verificação de papel versus a verificação de autoria na Trilha AUTH**.
- Na Trilha ARQ, como o `better-sqlite3` é síncrono, a tentação imediata seria criar interfaces síncronas (`Patient[]`). Porém, prevendo que a Trilha ORM substituiria o adapter pelo `@prisma/client` (que é assíncrono por natureza), definir o *port* retornando `Promise<...>` já na Trilha ARQ permitiu que a migração para o Prisma na Trilha ORM ocorresse com **zero linhas modificadas nos services**, provando na prática o isolamento da Arquitetura Hexagonal.
- Na Trilha AUTH, a última linha da Matriz de Permissões (*"Prescrever: profissional, só no atendimento que registrou"*) exigiu separar o que é **autorização de borda por papel** (`requireRole("profissional")` no middleware da rota, que barra `admin` e `recepcao` com `403` sem ir ao banco) do que é **regra fina de domínio** (`encounter.professionalId !== professionalId` dentro de `medications.service.ts`, pois depende de carregar a entidade `Encounter` e comparar seu estado com o usuário autenticado).

### (b) Um achado de IA que recusamos e o motivo
Durante as revisões adversariais, o agente revisor sugeriu **extrair uma classe genérica `BaseRepository<TDomain, TRow>` e converter os Services funcionais em classes OOP com container de injeção de dependência**, além de sugerir **remover `requireRole("admin", "profissional", "recepcao")` das rotas em que os três papéis atuais têm acesso**.
- **Motivo da recusa:** Recusamos a criação de `BaseRepository` com base direta no `AGENTS.md § Do-not` (*"Não criar camadas/abstrações fora das trilhas TODO"*) — criar hierarquia de herança para 3 repositórios pequenos adiciona indireção sem ganho real. Também recusamos remover o `requireRole` explícito nas rotas de leitura/criação de pacientes porque manter os papéis declarados explicitamente torna a Matriz de Permissões autodocumentada na rota e garante segurança *fail-closed* caso um quarto papel (ex.: `auditor` ou `paciente`) seja adicionado no futuro.

### (c) O que faríamos diferente começando de novo?
Desde o primeiro minuto antes de instalar pacotes ou rodar o Prisma, teríamos verificado a compatibilidade da versão do Node.js da máquina (`Node v24` vs binários nativos pré-compilados do `better-sqlite3`) e a resolução de caminhos relativos do `DATABASE_URL` pelo Prisma (`file:../database/prontuario.db` relativo à pasta `prisma/`). Além disso, manteríamos desde o primeiro passo o hábito de rodar a revisão adversarial em contexto limpo logo após cada fatia pequena, pois ela capturou detalhes valiosos como o tratamento de erros `P2002`/`P2025` no Prisma e o risco de *timing side-channel* na verificação do Argon2 no login.
