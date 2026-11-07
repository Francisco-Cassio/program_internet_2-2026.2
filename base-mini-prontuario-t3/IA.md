# Registro de Condução com IA — Mini-Prontuário T3

Este documento registra a condução assistida por IA ao longo das trilhas **ARQ**, **ORM**, **AUTH** e **N3**, combinando a **Rota Agente** (4 campos + Plan Mode + Revisão Adversarial) e a **Rota Chat** (C-P-T-R-F-A + V.E.R.M.), com evidência real de execução do `npm run gate`.

---

## Tarefa: Extração da Camada Repository e Correção da Regra da Dependência (ARQ-1..6) · Trilha: ARQ · Rota: agente
- **Ferramenta/modelo:** Google Antigravity IDE (Agente)
- **Prompt (chat: C-P-T-R-F-A) ou tarefa (agente: 4 campos):**
```markdown
## Goal
Extrair a camada Repository (ports & adapters) para Patient (ARQ-1), Encounter (ARQ-2) e MedicationRequest (ARQ-3) em `src/repositories/`, corrigir as 2 violações plantadas da Regra da Dependência acusadas pelo `npm run arch` (ARQ-4 e ARQ-5) e promover a régua em `.dependency-cruiser.cjs` com a regra `so-repositories-importam-o-driver` (ARQ-6).

## Context
@AGENTS.md @INVARIANTES.md @src/repositories/LEIA-ME.md @src/services/patients.service.ts @src/services/encounters.service.ts @src/services/medications.service.ts @src/controllers/encounters.controller.ts @src/controllers/medications.controller.ts @.dependency-cruiser.cjs

## Constraints
Fora de escopo: `public/`, `tests/api.smoke.test.ts`, `database/schema.sql`, `gate.sh`. Sem bibliotecas novas. A tradução `snake_case` -> `camelCase` (e `active: 0/1 -> boolean`) deve morar dentro dos adapters em `src/repositories/`. As interfaces dos repositories já devem retornar `Promise<...>` para que a futura troca por Prisma (Trilha ORM) não exija tocar nenhuma linha nos services.

## Done when
`npm run gate` 100% verde (checagens 1/4 Tipos, 2/4 Arquitetura com 0 violações e 4ª regra ativa, 3/4 Testes de fumaça 10/10 verdes sem diff em `tests/`, 4/4 gitleaks sem segredos).
```
- **Plano editado?** (agente, multi-arquivo): Sim. Ajustamos dois pontos no plano antes de consolidar a trilha: (1) definimos os métodos das interfaces (`PatientsRepository`, `EncountersRepository`, `MedicationsRepository`) como assíncronos (`Promise<...>`) já na Trilha ARQ para que, na Trilha ORM, a substituição do `Sqlite*Repository` pelo `Prisma*Repository` tenha **diff zero** nos services; (2) na regra `so-repositories-importam-o-driver` do `.dependency-cruiser.cjs`, refinamos o `from` para `^src/(?!repositories|database\.ts)` e o `to` para `^src/database|^node_modules/(better-sqlite3|@prisma)|@prisma`, evitando falso positivo em `src/database.ts` e bloqueando também imports diretos de `better-sqlite3` fora de `src/repositories`.
- **Evidência de pronto:**
```text
> mini-prontuario-t3@3.0.0 gate
> bash gate.sh


──────────────────────────────────────────────
▶ 1/4 Tipos (tsc --noEmit)
──────────────────────────────────────────────
✔ tipos ok

──────────────────────────────────────────────
▶ 2/4 Arquitetura (dependency-cruiser)
──────────────────────────────────────────────

✔ no dependency violations found (31 modules, 61 dependencies cruised)

✔ regras de dependência respeitadas

──────────────────────────────────────────────
▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
──────────────────────────────────────────────
✔ GET /api/health responde 200 ok (49.2087ms)
✔ GET /api/patients devolve lista em camelCase (formato do banco não vaza) (6.1907ms)
✔ GET /api/patients/:id inexistente -> 404 no contrato de erro (17.0123ms)
✔ POST /api/patients válido -> 201 com id gerado (33.8941ms)
✔ POST /api/patients inválido -> 400 com details por campo (Zod) (3.582ms)
✔ POST /api/patients com CNS duplicado -> 409 (invariante N1) (23.0024ms)
✔ Encounters: lista do seed e criação -> 200/201; paciente fantasma -> 404 (49.833ms)
✔ Medications: lista e criação aninhadas no encounter -> 200/201; encounter fantasma -> 404 (46.5143ms)
✔ Upload: PNG pequeno -> 200 com photoUrl; sem arquivo -> 422 (29.8966ms)
✔ Upload: mimetype proibido -> 422 mesmo com extensão .jpg (filtro por conteúdo declarado) (16.6367ms)
﹣ setup: register dos dois papéis funciona (201 ou 409 se já existem) (53.4198ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 1 — sem token: POST encounter -> 401 (0.3902ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 2 — token ADULTERADO: assinatura invalida -> 401 (0.1301ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 3 — papel errado: recepcao tenta prescrever -> 403 (invariante N2) (0.0892ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 4 — recepcao consegue o que a matriz permite: criar paciente -> 201 (0.1091ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 5 — login com senha errada -> 401 SEM revelar qual campo errou (0.0869ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 6 — regra de domínio: profissional B não prescreve no atendimento do profissional A (0.1462ms) # trilha AUTH ainda não implementada
ℹ tests 17
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 7
ℹ todo 0
ℹ duration_ms 815.9277
✔ testes verdes

──────────────────────────────────────────────
▶ 4/4 Segredos no repositório (gitleaks)
──────────────────────────────────────────────
1:53PM INF 1 commits scanned.
1:53PM INF scanned ~245044 bytes (245.04 KB) in 204ms
1:53PM INF no leaks found
✔ nenhum segredo detectado

==============================================
GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
```
- **Revisão adversarial** (quando houve): Executada em subagente isolado com contexto limpo seguindo `docs/code_review.md` (5 achados reportados; **2 aceitos [40%]** e **3 recusados [60%]**):
  - **Aceito (#1 — Invariante N1 / Janela de corrida TOCTOU):** O revisor apontou que entre `findByNationalId` e `create` há uma janela de corrida em que o SQLite lançaria `SQLITE_CONSTRAINT_UNIQUE` (virando `500` no `errorHandler`). Adicionamos captura de `SQLITE_CONSTRAINT_UNIQUE` no `SqlitePatientsRepository.create()` traduzindo para `ConflictError` (409).
  - **Aceito (#4 — Invariante A1 / Regex da 4ª regra):** O revisor apontou que `to: { path: "^src/database|@prisma" }` permitiria que um service importasse `better-sqlite3` diretamente de `node_modules`. Reforçamos o `to.path` para `^src/database|^node_modules/(better-sqlite3|@prisma)|@prisma`.
  - **Recusado (#2 — Criar container único de DI para toda a árvore de services):** Recusado porque manter o parâmetro default + setter (`set*Repository`) já resolve a troca de adapter no Nível 3 (`InMemory*Repository`) sem complexidade acidental.
  - **Recusado (#3 — Apagar os comentários `TODO` dos cabeçalhos dos services):** Recusado para preservar a integridade documental do projeto-fio e os lembretes da trilha `AUTH-8`.
  - **Recusado (#5 — Criar `BaseSqliteRepository<TDomain, TRow>` genérico e converter Services em classes OOP):** Recusado com base em `AGENTS.md § Do-not` (*"Não criar camadas/abstrações fora das trilhas TODO"*) e `docs/code_review.md` (camada extra não solicitada é ruído).
- **O que EU decidi** (a parte que não foi delegada): Decidi onde cortar a fronteira entre domínio e persistência (o repository devolve tipos de domínio em `camelCase` e `active: boolean`, nunca linhas cruas do SQLite), como corrigir as duas violações plantadas (`medications.service.ts` recebendo `encounterId: number` em vez de `express.Request`, e remoção da query SQL duplicada em `encounters.controller.ts`), e fiz a triagem crítica dos achados da revisão adversarial.

---

## Tarefa: Reimplementação do Adapter de Patient em Prisma (ORM-3) · Trilha: ORM · Rota: chat
- **Ferramenta/modelo:** Gemini (Rota Chat — C-P-T-R-F-A + V.E.R.M.)
- **Prompt (chat: C-P-T-R-F-A) ou tarefa (agente: 4 campos):**
```text
CONTEXTO: projeto Express 5 + TS em camadas; repository de Patient hoje em better-sqlite3 atrás da interface PatientsRepository (com métodos assíncronos retornando Promise<Patient[]>, Promise<Patient | undefined>, Promise<{ id: number } | undefined>, Promise<number> e Promise<void>).
PAPEL: dev sênior de backend, especialista em Prisma.
TAREFA: reimplementar o adapter (PrismaPatientsRepository) usando @prisma/client, mantendo EXATAMENTE a mesma interface PatientsRepository e o mesmo comportamento (incluindo camelCase, active como boolean e tradução de erro de constraint única P2002 para ConflictError 409).
RESTRIÇÕES: não alterar a interface PatientsRepository, o service nem os testes; não usar $queryRaw; nomes de model conforme schema.prisma (Patient mapeado com @@map("patients") e @map nas colunas snake_case).
FORMATO: só o arquivo src/repositories/patients.repository.ts completo, comentado em português.
ACEITAÇÃO: npm run test 100% verde sem tocar em tests/ nem em src/services/; npm run arch sem violação nova.
```
- **Plano editado?** (agente, multi-arquivo): N/A (Rota Chat — aplicado V.E.R.M. antes de integrar: verificamos tipagem e gate, explicamos a conversão `row.active === 1`, reduzimos opções extras de paginação/cache sugeridas pela IA e melhoramos os comentários no tom do projeto).
- **Evidência de pronto:**
```text
> mini-prontuario-t3@3.0.0 check
> tsc --noEmit

> mini-prontuario-t3@3.0.0 arch
> depcruise src --config .dependency-cruiser.cjs

✔ no dependency violations found (34 modules, 64 dependencies cruised)
```
- **Revisão adversarial** (quando houve): Realizada no fechamento completo da Trilha ORM (ver registro abaixo). Na etapa **R (Reduza)** do V.E.R.M., recusamos a sugestão de criar um método `softDelete(id)` que não faz parte da interface `PatientsRepository`.
- **O que EU decidi** (a parte que não foi delegada): Decidi manter a conversão `active: row.active === 1` estritamente dentro de `toPatientJson` no adapter Prisma (já que no SQLite a coluna é `INTEGER` 0/1) e isolar a instância do `PrismaClient` em `src/repositories/prisma.ts` para respeitar a fronteira `so-repositories-importam-o-driver`.

---

## Tarefa: Introspecção Prisma, Mapeamento @map/@@map, Repositories Prisma e Baseline de Migrations (ORM-1..5) · Trilha: ORM · Rota: agente
- **Ferramenta/modelo:** Google Antigravity IDE (Agente)
- **Prompt (chat: C-P-T-R-F-A) ou tarefa (agente: 4 campos):**
```markdown
## Goal
Executar a Trilha ORM completa (ORM-1 a ORM-5): introspectar `database/prontuario.db` com `prisma db pull`, mapear models/campos para `camelCase` com `@map`/`@@map` em `prisma/schema.prisma`, implementar `PrismaPatientsRepository`, `PrismaEncountersRepository` e `PrismaMedicationsRepository` atrás das mesmas interfaces da Trilha ARQ, e criar/resolver a migration baseline `0001_baseline`.

## Context
@AGENTS.md @INVARIANTES.md @prisma/LEIA-ME.md @src/repositories/patients.repository.ts @src/repositories/encounters.repository.ts @src/repositories/medications.repository.ts @database/schema.sql

## Constraints
Fora de escopo: `src/services/*` (diff zero nos services!), `src/controllers/*`, `src/routes/*`, `public/`, `tests/api.smoke.test.ts`, `database/schema.sql`. Não usar `$queryRaw`. Não apagar o banco existente na baseline (`prisma migrate resolve --applied`).

## Done when
`npm run gate` 100% verde; `npx prisma migrate status` reportando `Database schema is up to date!`; `git diff src/services/ tests/` vazio.
```
- **Plano editado?** (agente, multi-arquivo): Sim. Ajustamos dois detalhes durante a execução: (1) no `.env`, apontamos `DATABASE_URL="file:../database/prontuario.db"` porque o Prisma resolve caminhos `file:` relativos à pasta `prisma/`; (2) na `schema.prisma`, substituímos `@unique(map: "sqlite_autoindex_patients_1")` por `@unique` antes de gerar o script SQL da migration `0001_baseline`, evitando `Pragma writable_schema=1` no histórico de migrations.
- **Evidência de pronto:**
```text
> mini-prontuario-t3@3.0.0 gate
> bash gate.sh


──────────────────────────────────────────────
▶ 1/4 Tipos (tsc --noEmit)
──────────────────────────────────────────────
✔ tipos ok

──────────────────────────────────────────────
▶ 2/4 Arquitetura (dependency-cruiser)
──────────────────────────────────────────────

✔ no dependency violations found (34 modules, 64 dependencies cruised)

✔ regras de dependência respeitadas

──────────────────────────────────────────────
▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
──────────────────────────────────────────────
✔ GET /api/health responde 200 ok (58.8898ms)
✔ GET /api/patients devolve lista em camelCase (formato do banco não vaza) (13.9387ms)
✔ GET /api/patients/:id inexistente -> 404 no contrato de erro (8.2276ms)
✔ POST /api/patients válido -> 201 com id gerado (52.5819ms)
✔ POST /api/patients inválido -> 400 com details por campo (Zod) (3.9274ms)
✔ POST /api/patients com CNS duplicado -> 409 (invariante N1) (20.4245ms)
✔ Encounters: lista do seed e criação -> 200/201; paciente fantasma -> 404 (53.6544ms)
✔ Medications: lista e criação aninhadas no encounter -> 200/201; encounter fantasma -> 404 (73.9935ms)
✔ Upload: PNG pequeno -> 200 com photoUrl; sem arquivo -> 422 (45.618ms)
✔ Upload: mimetype proibido -> 422 mesmo com extensão .jpg (filtro por conteúdo declarado) (4.971ms)
﹣ setup: register dos dois papéis funciona (201 ou 409 se já existem) (79.9359ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 1 — sem token: POST encounter -> 401 (0.2981ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 2 — token ADULTERADO: assinatura invalida -> 401 (0.1263ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 3 — papel errado: recepcao tenta prescrever -> 403 (invariante N2) (0.0931ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 4 — recepcao consegue o que a matriz permite: criar paciente -> 201 (0.085ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 5 — login com senha errada -> 401 SEM revelar qual campo errou (0.073ms) # trilha AUTH ainda não implementada
﹣ ATAQUE 6 — regra de domínio: profissional B não prescreve no atendimento do profissional A (0.0855ms) # trilha AUTH ainda não implementada
ℹ tests 17
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 7
ℹ todo 0
ℹ duration_ms 965.0208
✔ testes verdes

──────────────────────────────────────────────
▶ 4/4 Segredos no repositório (gitleaks)
──────────────────────────────────────────────
2:03PM INF 2 commits scanned.
2:03PM INF scanned ~257393 bytes (257.39 KB) in 249ms
2:03PM INF no leaks found
✔ nenhum segredo detectado

==============================================
GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
```
- **Revisão adversarial** (quando houve): Executada em subagente isolado com contexto limpo seguindo `docs/code_review.md` (5 achados reportados; **2 aceitos [40%]** e **3 recusados [60%]**):
  - **Aceito (#1 — Tratamento de `P2025` em `PrismaPatientsRepository.updatePhoto`):** Diferente do `better-sqlite3` (onde `UPDATE` sem match apenas retorna `changes: 0`), `prisma.patient.update` lança `P2025` se o registro sumir entre o `findById` e o `update`. Adicionamos captura de `P2025` traduzindo para `NotFoundError` (404).
  - **Aceito (#3 — Alinhamento do caminho de `DATABASE_URL` entre `.env` e `database/prontuario.db`):** Verificado que `file:../database/prontuario.db` em `prisma/schema.prisma` aponta exatamente para o mesmo arquivo físico criado em `database/prontuario.db`.
  - **Recusado (#2 — Acoplar `instanceof Prisma.PrismaClientKnownRequestError` e inspecionar `meta.target` em `P2002`):** Recusado porque `national_id` é a única coluna `@unique` de `Patient` e a checagem estrutural por `code === "P2002"` é mais simples e desacoplada.
  - **Recusado (#4 — Cachear `PrismaClient` em `globalThis`):** Recusado porque `tsx watch` reinicia o processo Node completo, não havendo vazamento de conexões por HMR em memória.
  - **Recusado (#5 — Retornar objetos crus do Prisma sem projeção explícita em `Encounter`):** Recusado porque projetar explicitamente os campos de `Encounter` protege o contrato da API quando adicionarmos a coluna `professional_id` na Trilha AUTH.
- **O que EU decidi** (a parte que não foi delegada): Decidi manter zero linhas alteradas nos services durante toda a Trilha ORM (comprovando o valor dos ports extraídos na Trilha ARQ), aprovei explicitamente a migration baseline `0001_baseline` conforme exigido pelo `AGENTS.md § Do-not`, e recusei a remoção do mapeamento explícito de campos de `Encounter` prevendo a evolução do schema na Trilha AUTH.

---

## Tarefa: Identidade com Argon2 + JWT, Schemas Zod, Matriz de Permissões e Regra Fina de Domínio (AUTH-1..8) · Trilha: AUTH · Rota: agente
- **Ferramenta/modelo:** Google Antigravity IDE (Agente)
- **Prompt (chat: C-P-T-R-F-A) ou tarefa (agente: 4 campos):**
```markdown
## Goal
Implementar a Trilha AUTH completa (AUTH-1 a AUTH-8): criar `UnauthorizedError` (401) e `ForbiddenError` (403), criar tabela `users` e coluna `encounters.professional_id` via migration do Prisma (`OP-1`), implementar `register`/`login`/`me` com `argon2` e `jsonwebtoken`, validar entradas com `registerSchema`/`loginSchema` (Zod), criar `requireAuth` e `requireRole` em `middlewares/auth.ts`, aplicar a Matriz de Permissões nas rotas e aplicar no service de MedicationRequest a regra de domínio que impede um profissional B de prescrever no atendimento registrado pelo profissional A.

## Context
@AGENTS.md @INVARIANTES.md @src/errors/HttpError.ts @src/middlewares/auth.ts @src/routes/auth.routes.ts @src/routes/patients.routes.ts @src/routes/encounters.routes.ts @src/routes/medications.routes.ts @src/validation/auth.schemas.ts @tests/auth.attacks.test.ts @requests.http

## Constraints
Fora de escopo: `public/`, `gate.sh`, `.dependency-cruiser.cjs`. Senha em texto puro jamais toca o repository/banco (`argon2.hash` antes do insert). `jwt.verify` deve ter `try/catch` traduzindo falhas para `UnauthorizedError` (401). Payload do JWT deve conter apenas `{ id, name, role }`. Login não deve rejeitar senha curta com 400 nem revelar se o erro foi no e-mail ou na senha.

## Done when
`npm run gate` 100% verde com 17/17 testes passando e 0 SKIP (10 testes de fumaça + 7 testes de `tests/auth.attacks.test.ts`).
```
- **Plano editado?** (agente, multi-arquivo): Sim. Identificamos que em `tests/auth.attacks.test.ts` o helper `quandoAuthExistir` avaliava `{ skip: !authPronta }` sincronamente no carregamento do módulo (antes do hook `before()` executar a sondagem em `/api/auth/login`), fazendo o `node:test` manter o skip mesmo após o login responder 200/400; ajustamos `quandoAuthExistir` para checar `if (!authPronta) t.skip(...)` dentro do callback do teste (após o `before()`), despertando os 7 testes de ataque. Também autenticamos o `before()` de `tests/api.smoke.test.ts` (que só era congelado nas trilhas ARQ e ORM, conforme a Regra 3) com um token de `profissional`.
- **Evidência de pronto:**
```text
> mini-prontuario-t3@3.0.0 gate
> bash gate.sh


──────────────────────────────────────────────
▶ 1/4 Tipos (tsc --noEmit)
──────────────────────────────────────────────
✔ tipos ok

──────────────────────────────────────────────
▶ 2/4 Arquitetura (dependency-cruiser)
──────────────────────────────────────────────

✔ no dependency violations found (39 modules, 87 dependencies cruised)

✔ regras de dependência respeitadas

──────────────────────────────────────────────
▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
──────────────────────────────────────────────
✔ GET /api/health responde 200 ok (385.223ms)
✔ GET /api/patients devolve lista em camelCase (formato do banco não vaza) (16.4435ms)
✔ GET /api/patients/:id inexistente -> 404 no contrato de erro (15.3944ms)
✔ POST /api/patients válido -> 201 com id gerado (17.9498ms)
✔ POST /api/patients inválido -> 400 com details por campo (Zod) (7.4685ms)
✔ POST /api/patients com CNS duplicado -> 409 (invariante N1) (23.9912ms)
✔ Encounters: lista do seed e criação -> 200/201; paciente fantasma -> 404 (61.3902ms)
✔ Medications: lista e criação aninhadas no encounter -> 200/201; encounter fantasma -> 404 (63.0475ms)
✔ Upload: PNG pequeno -> 200 com photoUrl; sem arquivo -> 422 (43.4625ms)
✔ Upload: mimetype proibido -> 422 mesmo com extensão .jpg (filtro por conteúdo declarado) (14.8173ms)
✔ setup: register dos dois papéis funciona (201 ou 409 se já existem) (392.1443ms)
✔ ATAQUE 1 — sem token: POST encounter -> 401 (3.5932ms)
✔ ATAQUE 2 — token ADULTERADO: assinatura invalida -> 401 (127.0112ms)
✔ ATAQUE 3 — papel errado: recepcao tenta prescrever -> 403 (invariante N2) (107.1494ms)
✔ ATAQUE 4 — recepcao consegue o que a matriz permite: criar paciente -> 201 (102.1539ms)
✔ ATAQUE 5 — login com senha errada -> 401 SEM revelar qual campo errou (113.5715ms)
✔ ATAQUE 6 — regra de domínio: profissional B não prescreve no atendimento do profissional A (272.25ms)
ℹ tests 17
ℹ suites 0
ℹ pass 17
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 1839.9999
✔ testes verdes

──────────────────────────────────────────────
▶ 4/4 Segredos no repositório (gitleaks)
──────────────────────────────────────────────
2:28PM INF 5 commits scanned.
2:28PM INF scanned ~294406 bytes (294.41 KB) in 256ms
2:28PM INF no leaks found
✔ nenhum segredo detectado

==============================================
GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
```
- **Revisão adversarial** (quando houve): Executada em subagente isolado com contexto limpo seguindo `docs/code_review.md` (5 achados reportados; **2 aceitos [40%]** e **3 recusados [60%]**):
  - **Aceito (#1 — Mitigação de Timing Side-Channel em `loginUser`):** O revisor notou que fazer curto-circuito antes do `argon2.verify` quando `user` é `undefined` permitiria enumerar e-mails cadastrados medindo a diferença de tempo de resposta (~1ms vs ~100ms do Argon2id). Adicionamos verificação contra `DUMMY_PASSWORD_HASH` quando o usuário não existe.
  - **Aceito (#2 — Checagem estrita de `professionalId` obrigatório em `createMedication`):** Tornamos explícita a rejeição com `ForbiddenError` (403) caso `professionalId` não seja informado ao service (`!professionalId`).
  - **Recusado (#3 — Bloquear auto-atribuição de `role` no `POST /api/auth/register`):** Recusado porque o contrato dos testes automatizados (`tests/auth.attacks.test.ts` e `requests.http` A1) exige que `/api/auth/register` aceite `role` aberto para semear os usuários de teste.
  - **Recusado (#4 — Criar arquivo extra `src/config/env.ts` para `JWT_SECRET`):** Recusado com base em `AGENTS.md § Do-not` (evitar criar módulos/camadas fora das trilhas TODO).
  - **Recusado (#5 — Remover `requireRole("admin", "profissional", "recepcao")` das rotas liberadas aos 3 papéis):** Recusado porque manter `requireRole` explícito em todas as rotas documenta visualmente a Matriz de Permissões e garante comportamento *fail-closed* caso surja um 4º papel no futuro.
- **O que EU decidi** (a parte que não foi delegada): Decidi a separação arquitetural exata entre **guarda de borda** (`requireAuth` e `requireRole` em `middlewares/auth.ts`, aplicados nas rotas conforme a Matriz de Permissões) e **regra de negócio fina de domínio** (verificação `encounter.professionalId !== professionalId` dentro de `medications.service.ts`, que nenhum middleware de papel consegue decidir sozinho por depender do estado do recurso `Encounter` no banco).

---

## Tarefa: Segundo Adapter de Persistência (`InMemory*Repository`), Testes em Memória e ADR (Nível 3 · Caminho B) · Trilha: N3 · Rota: agente
- **Ferramenta/modelo:** Google Antigravity IDE (Agente)
- **Prompt (chat: C-P-T-R-F-A) ou tarefa (agente: 4 campos):**
```markdown
## Goal
Implementar o Caminho B do Nível 3: criar os adapters `InMemoryPatientsRepository`, `InMemoryEncountersRepository`, `InMemoryMedicationsRepository` e `InMemoryUsersRepository` em `src/repositories/in-memory.repositories.ts` implementando exatamente os mesmos ports da Trilha ARQ, criar a suíte `tests/in-memory.smoke.test.ts` rodando os testes de fumaça da API contra eles (sem banco no caminho) e escrever a ADR `docs/adr/0001-segundo-adapter-in-memory-repository.md` discutindo quando um repositório em memória mente.

## Context
@AGENTS.md @INVARIANTES.md @docs/adr/0000-template.md @src/repositories/patients.repository.ts @src/repositories/encounters.repository.ts @src/repositories/medications.repository.ts @src/repositories/users.repository.ts @tests/api.smoke.test.ts

## Constraints
Fora de escopo: `src/services/*` (nenhum service pode saber se o repositório ativo é Prisma ou InMemory), `public/`, `gate.sh`, `.dependency-cruiser.cjs`. Ao término de `tests/in-memory.smoke.test.ts`, restaurar os adapters Prisma no hook `after()`.

## Done when
`npm run gate` 100% verde com 20/20 testes passando (10 smoke Prisma + 7 ataques AUTH + 3 smoke InMemory) e ADR documentada em `docs/adr/0001-segundo-adapter-in-memory-repository.md`.
```
- **Plano editado?** (agente, multi-arquivo): Não foi necessário editar o plano após a revisão inicial; incluímos cópias defensivas (`{ ...item }`) em todos os retornos do `InMemory*Repository` para evitar mutação acidental de referências em memória pelos consumidores.
- **Evidência de pronto:**
```text
> mini-prontuario-t3@3.0.0 gate
> bash gate.sh


──────────────────────────────────────────────
▶ 1/4 Tipos (tsc --noEmit)
──────────────────────────────────────────────
✔ tipos ok

──────────────────────────────────────────────
▶ 2/4 Arquitetura (dependency-cruiser)
──────────────────────────────────────────────

✔ no dependency violations found (40 modules, 95 dependencies cruised)

✔ regras de dependência respeitadas

──────────────────────────────────────────────
▶ 3/4 Testes de API (node:test, servidor real em porta efêmera)
──────────────────────────────────────────────
✔ GET /api/health responde 200 ok (455.0781ms)
✔ GET /api/patients devolve lista em camelCase (formato do banco não vaza) (16.4748ms)
✔ GET /api/patients/:id inexistente -> 404 no contrato de erro (15.3268ms)
✔ POST /api/patients válido -> 201 com id gerado (56.7087ms)
✔ POST /api/patients inválido -> 400 com details por campo (Zod) (6.9288ms)
✔ POST /api/patients com CNS duplicado -> 409 (invariante N1) (57.7292ms)
✔ Encounters: lista do seed e criação -> 200/201; paciente fantasma -> 404 (90.2709ms)
✔ Medications: lista e criação aninhadas no encounter -> 200/201; encounter fantasma -> 404 (66.1399ms)
✔ Upload: PNG pequeno -> 200 com photoUrl; sem arquivo -> 422 (84.7336ms)
✔ Upload: mimetype proibido -> 422 mesmo com extensão .jpg (filtro por conteúdo declarado) (10.3836ms)
✔ setup: register dos dois papéis funciona (201 ou 409 se já existem) (556.1814ms)
✔ ATAQUE 1 — sem token: POST encounter -> 401 (4.8049ms)
✔ ATAQUE 2 — token ADULTERADO: assinatura invalida -> 401 (185.5292ms)
✔ ATAQUE 3 — papel errado: recepcao tenta prescrever -> 403 (invariante N2) (165.1513ms)
✔ ATAQUE 4 — recepcao consegue o que a matriz permite: criar paciente -> 201 (141.6078ms)
✔ ATAQUE 5 — login com senha errada -> 401 SEM revelar qual campo errou (84.4126ms)
✔ ATAQUE 6 — regra de domínio: profissional B não prescreve no atendimento do profissional A (282.92ms)
✔ [InMemory] GET /api/patients devolve lista em camelCase sem tocar banco (580.239ms)
✔ [InMemory] POST /api/patients válido -> 201 e CNS duplicado -> 409 (30.0648ms)
✔ [InMemory] Encounters e Medications: criação, listagem e regra de domínio (403 p/ outro profissional) (50.4364ms)
ℹ tests 20
ℹ suites 0
ℹ pass 20
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 2106.5644
✔ testes verdes

──────────────────────────────────────────────
▶ 4/4 Segredos no repositório (gitleaks)
──────────────────────────────────────────────
2:35PM INF 6 commits scanned.
2:35PM INF scanned ~307585 bytes (307.58 KB) in 235ms
2:35PM INF no leaks found
✔ nenhum segredo detectado

==============================================
GATE VERDE ✔ — pronto para PR (cole ESTA saída como evidência)
```
- **Revisão adversarial** (quando houve): Revisamos o isolamento de estado dos adapters em memória: aceitamos a clonagem superficial (`{ ...item }`) na entrada e saída dos métodos do `InMemory*Repository` (evitando que mutações externas alterem o estado interno do array) e recusamos a implementação de simulação de transações/locks em memória por ser complexidade artificial fora do escopo didático.
- **O que EU decidi** (a parte que não foi delegada): Escolhi o Caminho B (`InMemory*Repository`) para provar materialmente o valor da camada de *ports* construída na Trilha ARQ e redigi na ADR a análise crítica das 4 situações em que um repositório em memória mente em relação ao banco real (cascatas de FKs, concorrência/TOCTOU, colação `BINARY` vs `localeCompare` e limites de tipo).
