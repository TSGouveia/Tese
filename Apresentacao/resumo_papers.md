# Resumo dos papers (para a defesa)

Lido a partir dos PDFs em `Documentos Atualizado/papers/` (abstract + conclusão). ★ = citado no paper.
A última linha de cada um ("→") diz como ele se relaciona contigo, que é o que o júri vai querer ouvir.

---

## 1. Os concorrentes diretos (saber estes de cor)

**★ Alexopoulos et al. 2025 — A Model-Based Approach to Automated DT Generation in Manufacturing**
Plataforma que gera e implementa automaticamente o DT (em Unity) a partir de planos de fábrica em AutomationML, com um gerador de cenários por IA generativa e reconfiguração automática da linha física. Os próprios autores admitem limitações ao escalar para linhas com dezenas de máquinas interdependentes.
→ É o mais parecido contigo. Diferença: parte de AML (ficheiro de engenharia) e produz um build pré-compilado; tu usas AAS como fonte de verdade em runtime e montas a cena em memória.

**★ Chowdhury, Stockman, De Kooning 2025 — Automating Asset Generation of Motion Systems from CAD in a Game Engine Using FMI**
Pipeline totalmente automático que converte CAD em formatos prontos para game engine (Unreal), extrai hierarquias de peças e juntas, e usa FMI + base de dados em grafo para atualizações. Reduziu o tempo de desenvolvimento em 86,4% e as horas-homem em 97,5%.
→ Mais forte que tu na geometria (CAD automático). Mas é proprietário, sem AAS, sem ligação a hardware real. **Tem números de poupança de tempo, que tu não tens.**

**★ Schaper et al. 2025 — Automatic Behavior Simulation Model Generation for VC of Machine Tools**
Gera automaticamente modelos de comportamento (FMU/SSP) para VC de máquinas-ferramenta, juntando dados de fornecedores e ECAD representados em AAS e integrados num knowledge graph (RDF) com uma ontologia de VC.
→ Mais forte em co-simulação FMI e integração semântica. Mas é VC offline, sem 3D/física de contacto nem ligação ao PLC real.

**★ Perez (Vaz) et al. 2025 — Automated Configuration of BaSyx DataBridge using AAS Interface Modelling**
Gera automaticamente os ficheiros JSON de configuração do BaSyx DataBridge a partir dos submodelos AID (02017) e AIMC (02027); reduz a configuração de horas para minutos.
→ Usa os templates IDTA de interfaces que tu não usaste. Só trata sinais, sem 3D. Boa referência se perguntarem "porque não AID".

**★ Pajpach et al. 2023 — Educational-development Platform for DTs using OPC UA and AAS**
Desenho de uma plataforma educativa que junta OPC UA, componentes I4.0 com AAS e um gémeo em Unity 3D, segundo RAMI 4.0 (conceito 5D-DT).
→ Mesmos ingredientes (AAS + Unity + PLC), mas modelos separados e cena feita à mão no editor.

**★ Pajpach et al. 2022 — Educational-development Workplace for DTs using OPC UA and Unity 3D**
Versão anterior: bancada educativa que liga um gémeo em Unity a hardware via OPC UA, de baixo custo e aberta.
→ Antecessor do de 2023; mostra que Unity + PLC é um caminho comum na investigação.

**★ Pajpach et al. 2025 — AAS: Key-enabling Technology of Interoperability in I4.0**
Explica o AAS e cria um AAS **estático** de um tapete de uma linha educativa no AASX Package Explorer, com submodelos Nameplate, Technical Data, Operational Data, **Unity Data** e **PLC Communication**.
→ Atenção: eles também têm submodelos "Unity Data" e "PLC Communication" num tapete! Diferença: o AAS deles é estático/documental; o teu é executado em runtime para montar a cena.

**★ Garcia et al. 2025 — AAS to support the Operator as a Service vision**
Operadores remotos ligam-se a linhas autónomas através de um dataspace AAS (BaSyx + "AAS Dataspace for Everybody"); validado na Hannover Messe 2025. Tiveram de usar OPC UA direto porque as atualizações via BaSyx eram demasiado lentas para movimento 3D contínuo.
→ Justifica a tua decisão de **não** passar a telemetria pelo servidor AAS.

---

## 2. Geração automática de DTs (o resto do campo)

**★ Gollner et al. 2022 — Use Case Driven Digital Twin Generation**
Um "Digital Twin Generator" analisa um modelo de caso de uso e vai buscar os dados espalhados pelas ferramentas da empresa para gerar automaticamente as AAS necessárias.
→ Gera o AAS (informação), não um gémeo simulável.

**★ Lüder et al. 2020 — Generating I4.0 AAS with Data from Engineering Data Logistics**
Método de "completação" do AAS a partir das cadeias de dados de engenharia em AutomationML entre equipas multidisciplinares.
→ Mostra que AML pode alimentar o AAS: argumento para "AML entra na L0/L1".

**★ Koch et al. 2024 — Automatic Generation of Simulation Models for DTs from State-of-the-Art Frameworks**
Workflow que digitaliza medições e diagramas numa descrição genérica do sistema e daí gera automaticamente simulações em vários frameworks (testado com fluxo de peões, agentes e elementos finitos).
→ Mesma ideia "descrição única → simulação gerada", mas noutro domínio e offline.

**★ Herzog et al. 2025 — Integration of Generatable DTs into Model-Driven Engineering**
DTs gerados a partir de modelos SysML v2, integrados em processos MBSE/iDevOps; o "simulated twin" do caso de estudo foi construído à mão.
→ Geração a partir de modelos de sistema, sem 3D nem PLC.

**★ Lugaresi, Matta 2021 — Automated DT Generation for Manufacturing Systems: a Case Study**
Usa process mining sobre logs de eventos para reconstruir automaticamente o modelo da linha (rotas, buffers).
→ Modelo estatístico, sem geometria nem física.

**★ Garcia et al. 2023 — Automatic Generation of DTs in Advanced Manufacturing: Feasibility Study**
Gera DTs a partir de dados históricos (seleção de variáveis + identificação de sistemas) para prever a potência de um motor; desempenho semelhante a um modelo físico simples.
→ Data-driven / surrogate, não comportamento 3D.

**★ Dong, Ren 2024 — DT Modeling Code Generation Framework based on LLM**
LLM transforma prompts em linguagem natural em código de modelação no NVIDIA Omniverse (geração em árvore + completação aleatória).
→ Se perguntarem por IA: LLMs não são determinísticos para gerar interlocks de segurança.

**★ Xia et al. 2024 — Generation of AAS with LLM Agents**
Sistema multi-agente com LLMs que gera instâncias AAS a partir de datasheets; 62–79% de geração sem erros.
→ Possível trabalho futuro: gerar partes do teu AAS a partir da documentação. Mas 21–38% de erro mostra porque não serve para lógica de controlo.

**★ Reichardt et al. 2024 — AI Meets DT: the AI Asset Administration Shell**
Propõe três submodelos AAS para cobrir o ciclo de vida de modelos de IA (dataset, desenvolvimento, deployment).
→ Exemplo de alguém a propor novos submodelos, tal como tu.

**★ Pretz (Richard) et al. 2025 — Agent-based Initialization of AMRs Leveraging the AAS**
Um agente lê o AAS de um robô móvel e instala/configura sozinho o ROS2 e o resto do software, reduzindo o tempo de comissionamento.
→ Outro caso de "AAS como receita executável", aqui para software de robôs.

---

## 3. AAS e normas

**★ Abdel-Aty, Negri, Galparoli 2022 — AAS in Manufacturing: Applications and Relationship with DT**
Revisão sistemática de 29 implementações de AAS: criar um AAS exige competências de TI (há poucas ferramentas para não técnicos, como o AASX Package Explorer e o BaSyx) e a maioria modela recursos.
→ Suporta o teu NFR4 (modelação sem código).

**★ Barnard 2024 — DT Frameworks: Comparative Study of AAS, OPC UA and AML**
Compara AAS, OPC UA e AML em arquitetura, modelação de dados, interoperabilidade, escalabilidade e segurança, com casos industriais.
→ A tua fonte para "porquê AAS e não AML/OPC UA" (slide de backup 34).

**★ Drath et al. 2008 — AutomationML: the Glue for Seamless Automation Engineering**
Apresenta o AutomationML (Daimler, ABB, Siemens…): formato neutro para trocar topologia, geometria, lógica e cinemática entre ferramentas de engenharia.
→ O AML descreve quase tudo o que precisas, mas é um ficheiro, sem API de runtime nem registo.

**★ Lu et al. 2025 — Industry Device Function Model with AutomationML based on AAS**
Metodologia e ferramenta para modelar funções de dispositivos em AML alinhado com o AAS (mecânico, elétrico, controlo).
→ Mostra que AML e AAS são complementares.

**★ Ahvanouee et al. 2025 — AAS for Integrated Toolchains: Insights from Factory-X**
Usa o AAS para trocar informação de componentes entre fornecedores, integradores e operadores na cadeia de engenharia; os dois submodelos propostos só cobrem parcialmente os requisitos.
→ Argumento de que o AAS reduz passos manuais na engenharia.

**★ IDTA 02005 — Provision of Simulation Models**
Template para entregar modelos de simulação como FMU, mas trata o modelo como caixa preta (sem 3D, física de contacto ou ligação sensor↔pino).
→ A razão principal para teres criado o teu esquema.

---

## 4. Fundamentos de DT e Virtual Commissioning

**★ Kritzinger et al. 2018 — DT in Manufacturing: Categorical Literature Review**
Distingue Digital Model, Digital Shadow e Digital Twin pelo nível de integração automática dos dados; conclui que a área estava na infância, com muitos papers conceptuais e poucos casos reais.
→ A tua definição de DT (slide 4).

**★ Striffler, Voigt 2023 — Concepts and Trends of VC: a Comprehensive Review**
Revisão completa de VC: a construção de modelos continua cara e por isso VC é usado sobretudo por grandes empresas, não por PMEs; aponta o uso do modelo de VC ao longo do ciclo de vida como tendência.
→ A tua citação mais usada: justifica o problema (PMEs) e o FR4 (VC → DT).

**★ Lee, Park 2014 — Survey on VC of Manufacturing Systems**
VC liga uma planta virtual a um controlador real; o obstáculo é construir o modelo físico (geometria + cinemática) e o lógico (DEVS) de cada dispositivo.
→ Os mesmos dois obstáculos que resolves com BehaviorMapping + ControlLogic.

**★ Tao et al. 2019 — DT in Industry: State-of-the-Art**
Revê 50 publicações e 8 patentes: tecnologias-chave (modelação, fusão de dados, interação, serviços) e aplicações industriais de DT.
→ Referência geral de arquitetura de DT.

**★ Ashtari Talkhestani et al. 2019 — Architecture of an Intelligent DT in a CPPS**
Um DT precisa de sincronização com o ativo real, aquisição ativa de dados e capacidade de simulação; propõe uma arquitetura de DT inteligente para plug-and-produce.
→ As três características batem com o teu sistema.

**★ Moyne et al. 2020 — A Requirements Driven DT Framework**
Requisitos para frameworks de DT: reutilização, interoperabilidade, intercambiabilidade, manutenção, extensibilidade e autonomia.
→ A origem dos teus NFR2 e NFR3.

**★ Jones et al. 2020 — Characterising the DT: Systematic Literature Review**
Revisão de 92 papers que consolida 13 características do DT (entidades física e virtual, twinning, taxa de twinning, ligações P→V e V→P…).
→ Útil se perguntarem pela "taxa de twinning" (a tua latência).

**★ Semeraro et al. 2021 — DT Paradigm: Systematic Literature Review**
Responde a o quê, onde, quando, porquê e como de um DT, e aos desafios de implementação.

**★ Gil et al. 2024 — Survey on Open-Source DT Frameworks**
Analisa 14 frameworks open source de DT em 10 dimensões e implementa um caso de estudo com cinco deles.
→ Suporta "o esforço de construir DTs é alto, sobretudo para PMEs".

**★ Khan et al. 2025 — Impact of DTs on Real Practices in Manufacturing**
Revê aplicações reais de DT (têxtil, maquinaria, eletrónica) com ganhos de eficiência e redução de paragens e desperdício.
→ Motivação geral.

**★ Rocha et al. 2024 — Human-Centric DT-Driven Approach for Plug-and-Produce in Modular CPPS**
(Teu grupo; és coautor.) Framework de três camadas (ativos físicos, CPPS modular multi-agente, DT) para plug-and-produce: ao ligar um recurso, um agente apresenta-o ao DT.
→ A bancada e o conceito modular vêm daqui. Trabalho futuro: um agente por ativo.

---

## 5. Contexto Indústria 4.0

**★ Kagermann, Wahlster 2022 — Ten Years of Industrie 4.0**: balanço de 10 anos de I4.0 e próximos passos (IA industrial, edge, 5G, interoperabilidade semântica).
**★ Hermann, Pentek, Otto 2016 — Design Principles for Industrie 4.0 Scenarios**: define os princípios de desenho da I4.0 a partir de revisão de literatura.
**★ Alemão et al. 2022 — Scheduling Solutions using RAMI 4.0**: requisitos e princípios (axiomatic design) para soluções de escalonamento segundo RAMI 4.0.
**★ Zheng et al. 2024 — DT System for Substations based on Unity**: DT de subestação em Unity com dados de sensores e análise em Python. → Mais um exemplo de Unity para DT.

---

## 5b. Templates IDTA recentes (não citados, mas úteis para defender o esquema próprio)

**IDTA 02075 — Factory Automation Data for Plant Planning (v1.0, 10/06/2026)**
Template baseado em AutomationML para exportar automaticamente dados das instalações técnicas e da nave (tubagens, condutas, válvulas, sensores, pontos de transferência) das ferramentas de CAD para planeamento e simulação. Exclui explicitamente os dados de sensores em tempo real e a telemetria.
→ Mesmo o template IDTA mais recente para dados de fábrica é estático; o runtime (o teu caso) continua de fora.

**Johne et al. 2026 — Deriving AAS Submodel Templates from Domain Presentation Standards, Demonstrated for Serial Manipulators** (*Machines* 14(12):1446, TU Dresden)
Constatam que o catálogo IDTA (verificado em jul/2026) não tem nenhum template para manipuladores série nem para cadeias cinemáticas, e derivam um a partir da ISO 9946.
→ Prova independente de que a cinemática continua fora do catálogo em 2026, e de que propor submodelos próprios é prática corrente na investigação.

**IDTA 02026 — Provision of 3D Models (v1.0 jun/2024, atual 1.0.3)**: fornece ficheiros 3D e o respetivo formato. → É para onde deve migrar a tua VisualStructure (não cobre pivots nem volumes de sensor).
**IDTA 02017 AID + 02027 AIMC**: descrição das interfaces do ativo e do mapeamento para protocolos. → É para onde deve migrar o NetworkEndpoint e parte dos VirtualPins.

## 6. Na pasta mas não citados (possíveis "porque não citaste X?")

- **Nguyen et al. 2024** — usa o AAS como ponto de sincronização para fundir vários DTs (funcional, geométrico…) num único DT multifacetado. *Muito relevante: poderia ter sido citado.*
- **Juhlin et al. 2022** — plataforma cloud de simulação drive-motor-carga com AAS para troca de dados e FMUs para simulação.
- **Quadrini et al. 2023** — AAS modulares a suportar o comissionamento virtual de uma cadeia de fornecimento; o passo seguinte seria dados dinâmicos.
- **Zhang et al. 2025** — analisa os três tipos de AAS (1 ficheiro, 2 servidor, 3 proativo) face aos requisitos de DT. *Útil: o teu é Tipo 2 com comportamento executado no runtime.*
- **Caldana et al. 2025** — AAS como camada de integração para sistemas FMS legados com DT e MES.
- **Alberto (Cruz Salazar) et al. 2025** — DT com agentes e AAS, Factory IO e OPC UA, com aprendizagem adaptativa.
- **Heermann et al. 2024** — gera a estrutura de dados do DT a partir de modelos SysML v2.
- **Schroeder et al. 2016** — modelação de DT com AutomationML e middleware para troca de dados.
- **Sciullo et al. 2022 (WoTwins)** — gera DTs automaticamente a partir de Web of Things Thing Descriptions, com MDP e ML.
- **Otto, Kleinert 2022** — gera AAS de teste com flow graphs para verificar conformidade.
- **Vogt et al. 2024** — AAS + Eclipse Dataspace Connector para serviços de visão computacional federados.
- **Wei, Wan 2023** — DT de robô com modelos geométrico, físico (Denavit-Hartenberg) e cinemático; erros de posição de 0,2–0,4%. *Útil para "e robôs?"*
- **Zenza et al. 2025** — integração de DT com Data Spaces, com prática no AASX Package Explorer.
- **Gil et al. 2023** — modelação de DTs compostos com ontologia (dois braços robóticos cooperativos).
- **Amthiou et al. 2023, Xu et al. 2018** — revisões gerais de DT e I4.0.
