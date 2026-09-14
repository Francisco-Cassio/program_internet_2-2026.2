# 📖 E-book: Separação das Responsabilidades (SoC)

> **Tratado Canônico de Engenharia de Software**  
> *Da Epistemologia de Dijkstra e Teoria da Carga Cognitiva às Arquiteturas Limpas, SOLID, Métricas de Acoplamento e Desenvolvimento com Inteligência Artificial.*

---

## 🌐 Acesso Online (GitHub Pages)

O e-book está hospedado e disponível para leitura interativa (desktop e celular) através dos links abaixo:

* 🚀 **[Acessar E-book Online (Link Principal)](https://francisco-cassio.github.io/program_internet_2-2026.2/)**
* 📄 **[Link Direto do Arquivo HTML](https://francisco-cassio.github.io/program_internet_2-2026.2/atividade_ebook/ebook_atividade.html)**

---

## 📑 Sobre a Obra

Este e-book foi desenvolvido com rigor técnico e didático, estruturado em páginas diagramadas por tópicos essenciais, contendo:

1. **Fundamentos Históricos & Epistemologia:**
   * Edsger W. Dijkstra (1974) e o manuscrito seminal EWD447.
   * David Parnas (1972) e o princípio de *Information Hiding*.
   * Ontologia do *Concern* e a Tríade de Variação (Razão, Volatilidade e Domínio).

2. **Psicologia Cognitiva & Física do Software:**
   * Teoria da Carga Cognitiva de John Sweller e o Limite de George Miller ($7 \pm 2$ chunks).
   * Teoria dos Grafos em Arquitetura: Ciclos vs. Grafos Acíclicos Direcionados (DAGs).
   * Teoria da Conassência de Meilir Page-Jones (Conassência Estática e Dinâmica).
   * A Lei de Conway e a Manobra Inversa de Conway.

3. **Diagnóstico de Patologias do Acoplamento:**
   * O antipadrão *Big Ball of Mud* (Foote & Yoder, 1997).
   * Anatomia e prontuário clínico de *God Objects* corporativos.
   * Efeitos cascata: *Shotgun Surgery* vs. *Divergent Change* (Martin Fowler).
   * Paralisia de versionamento em equipe (*Merge Conflicts* e contenção de branches).
   * Curva exponencial do custo de mudança e quebra da pirâmide de testes.

4. **Efeitos Colaterais & Pragmatismo:**
   * O perigo do *Over-Engineering* e a "Arquitetura de Astronauta" (Joel Spolsky).
   * Febre de interfaces vazias e o antipadrão *Lasagna Architecture*.
   * O dilema de latência, consumo de heap e pressão de *Garbage Collector*.
   * Falácias da computação distribuída em microsserviços prematuros.
   * Heurísticas de sobrevivência: Regra de Três, YAGNI e KISS.

5. **Engenharia de Software Clássica & SOLID:**
   * Coesão e Acoplamento segundo Yourdon & Constantine (1979): os 7 níveis canônicos.
   * As métricas de pacotes de Robert C. Martin: $C_a$, $C_e$, Instabilidade ($I$), Abstração ($A$) e Sequência Principal (Zona da Dor vs. Zona da Inutilidade).
   * Decomposição atômica de SoC nos 5 princípios SOLID (SRP, OCP, LSP, ISP, DIP).

6. **Evolução das Arquiteturas de Referência:**
   * Arquiteturas em Camadas (N-Tier: Abertas vs. Fechadas).
   * MVC clássico (Xerox PARC 1979) e sua deformação na web (*Fat Controllers*).
   * Evolução para MVP, MVVM e Flux/Redux (fluxo unidirecional de dados).
   * Arquitetura Hexagonal (*Ports and Adapters* de Alistair Cockburn).
   * Onion Architecture (Jeffrey Palermo) e Clean Architecture (Robert C. Martin).
   * Vertical Slice Architecture (Jimmy Bogard) e CQRS com Event Sourcing.
   * Matriz comparativa definitiva com critérios de escolha arquitetural.

7. **Estudo de Caso Prático (Antes vs. Depois):**
   * Sistema de checkout e faturamento corporativo.
   * Código monólito inicial (Python) com 5 responsabilidades entrelaçadas.
   * Auditoria detalhada das vulnerabilidades e acoplamento.
   * Refatoração em 6 etapas: *Value Objects*, Serviços de Domínio puros, Portas/Contratos abstratos, Casos de Uso com Injeção de Dependências, Adaptadores de Infraestrutura (SQLite, REST Antifraude) e Controladores *Driving* (FastAPI e CLI).
   * Suíte de testes unitários ultrarrápida executando em 0.3ms por teste.

8. **A Separação de Responsabilidades na Era da IA:**
   * A física dos Transformers: janelas de contexto e complexidade atencional $\mathcal{O}(N^2)$.
   * O fenômeno *Lost in the Middle* e mitigação de alucinações via encapsulamento modular.
   * Agentes autônomos de software (*Agentic Coding*) e prevenção do *Agentic Crash Loop*.
   * Características de repositórios *Agent-Friendly*.
   * *Prompt Engineering* como contrato arquitetural e enxames de subagentes especializados.

9. **Governança & Síntese:**
   * Arquitetura como código e testes de *fitness* arquitetural automatizados (*ArchUnit*, *pytest-archon*).
   * Modelo de Maturidade em Separação de Responsabilidades (Níveis 1 a 5).
   * Checklist operacional para *Code Review* e Pull Requests.
   * Glossário enciclopédico de 20 termos canônicos.
   * Os 10 Axiomas Universais de Separação de Responsabilidades.

---

## 🎨 Recursos Técnicos e de Diagramação

* **Responsividade Mobile-First:** Otimizado para smartphones, tablets e desktops com paleta escura OLED de alto contraste.
* **Barra de Navegação Interativa:** Contém seletor rápido para qualquer página, modal de sumário dinâmico, barra de progresso de leitura e ajuste de tamanho de fonte (`A-` / `A+`).
* **9 Diagramas Vetoriais SVG Integrados:** Ilustrações nítidas e escaláveis sem perda de qualidade.
* **Otimizado para Exportação em PDF:** Suporte a impressão direta via navegador (`Ctrl + P` ou botão `🖨️ PDF`) calibrado para papel A4/A5, gerando exatamente 1 folha física por página diagramada.

---

## 💻 Execução Local

Caso deseje abrir o arquivo localmente sem internet:

1. Clone o repositório ou navegue até esta pasta:
   ```bash
   cd atividade_ebook
   ```
2. Abra o arquivo `ebook_atividade.html` com qualquer navegador:
   * **Linux:** `google-chrome ebook_atividade.html` ou `xdg-open ebook_atividade.html`
   * **VS Code:** Clique com o botão direito em `ebook_atividade.html` e selecione *Open with Live Server* ou *Open in Default Browser*.

