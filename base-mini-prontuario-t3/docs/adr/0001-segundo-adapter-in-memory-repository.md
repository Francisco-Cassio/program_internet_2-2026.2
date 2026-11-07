# ADR-0001: Segundo Adapter de Persistência em Memória (`InMemory*Repository`)

- **Status:** aceito
- **Data:** 2026-11-07
- **Autores:** Cassio Moura

## Contexto
Após extrairmos a camada de *ports* (`PatientsRepository`, `EncountersRepository`, `MedicationsRepository`, `UsersRepository`) na Trilha ARQ e substituirmos `better-sqlite3` por `@prisma/client` na Trilha ORM sem tocar nos services, precisávamos comprovar materialmente que as fronteiras da Arquitetura Hexagonal permitem plugar um segundo adaptador de persistência para execução de testes rápidos de API sem depender de I/O de disco ou banco SQLite.

## Decisão
Implementaremos um segundo conjunto de adapters (`InMemoryPatientsRepository`, `InMemoryEncountersRepository`, `InMemoryMedicationsRepository` e `InMemoryUsersRepository` em `src/repositories/in-memory.repositories.ts`) obedecendo estritamente às mesmas interfaces da Trilha ARQ, exercitados por uma suíte dedicada de fumaça (`tests/in-memory.smoke.test.ts`).

## Alternativas consideradas
- **Mockar funções de Service com bibliotecas de spy/stub:** rejeitada porque testa apenas o encadeamento sintático do controller e não exercita as regras de negócio reais dos services (como unicidade de CNS e autoria do atendimento na prescrição).
- **Usar SQLite `:memory:` via Prisma:** rejeitada para este experimento porque continua acoplada ao motor relacional e ao ciclo de migrations do Prisma, não provando o desacoplamento do *port* em relação à tecnologia de persistência.

## Consequências

### O que fica melhor
- **Execução instantânea e determinística:** testes de regras de domínio e de contrato HTTP rodam em poucos milissegundos em memória RAM, sem estado residual em `database/prontuario.db`.
- **Prova executável de isolamento dos Ports:** `patients.service.ts`, `encounters.service.ts`, `medications.service.ts` e `auth.service.ts` operam sobre `InMemory*Repository` e `Prisma*Repository` sem uma única linha de `if` condicional nos services.

### O que fica pior e o custo cobrado — *Quando um repositório em memória mente para você?*
Um `InMemory*Repository` é uma simulação escrita em TypeScript/JavaScript; ele **mente** (dando falsos positivos nos testes) sempre que o comportamento real em produção depende da semântica do SGBD:
1. **Integridade referencial e cascatas (`FOREIGN KEY ... ON DELETE CASCADE` / `ON DELETE SET NULL`):** no SQLite/Prisma, deletar um paciente remove automaticamente seus atendimentos (`ON DELETE CASCADE`), e deletar um usuário anula `professional_id` (`ON DELETE SET NULL`). Em memória, arrays separados (`InMemoryPatientsRepository` e `InMemoryEncountersRepository`) não aplicam chaves estrangeiras nem cascatas a menos que reimplementemos um SGBD inteiro manualmente.
2. **Concorrência, isolamento transacional e corridas (TOCTOU):** o event loop single-thread do Node executa operações de array em memória de forma atômica entre `await`s, mascarando condições de corrida reais e *deadlocks* de lock de arquivo do SQLite (`SQLITE_BUSY`) ou violações concorrentes de constraint (`P2002`).
3. **Colação, ordenação e sensibilidade a caixa (`ORDER BY` / `UNIQUE`):** `Array.prototype.sort((a, b) => a.name.localeCompare(b.name))` usa regras Unicode do V8/ICU, enquanto `ORDER BY name ASC` no SQLite usa colação `BINARY` por padrão (onde `"Z" < "a"`). Da mesma forma, buscas por texto e acentuação divergem entre JS e SQL.
4. **Coerções e limites de tipo do schema:** em memória, uma string fora de formato ou um número decimal cabe num objeto JS; no banco real, constraints de tipo, tamanho ou índices compostos falham na escrita.

Por isso, o `InMemory*Repository` complementa — mas **jamais substitui** — os testes de integração contra o banco real (`tests/api.smoke.test.ts` e `tests/auth.attacks.test.ts` no `gate.sh`).
