# Arguente: Ricardo Silva Peres (NOVA FCT / UNINOVA-CTS)

## Quem é (fontes públicas)
- Professor auxiliar no DEE da NOVA FCT; investigador na UNINOVA-CTS desde 2014 (grupo do prof. José Barata, o mesmo do teu orientador André Rocha).
- Desde dez/2024 também Head of Engineering na Geosense. Diz que faz "human-centric AI" na UNINOVA.
- Doutoramento (2019): *An Industrial Data Analysis and Supervision Framework for Predictive Manufacturing Systems*.

## As linhas dele que tocam no teu trabalho

| Linha dele | Papers | Ligação contigo |
|---|---|---|
| **Sistemas multi-agente / plug & produce** | Agent-based monitoring for plug and produce (INDIN 2015); MAS knowledge extraction for plug and produce (ISMA 2015); *Agent-based Plug and Produce CPPS – Test Case* (INDIN 2019) | O teu FR1 (ativo novo sem recompilar) é plug & produce do lado do gémeo. O Rocha 2024 (que citas) vem desta linha. |
| **Modelos de dados e interoperabilidade** | *Selection of a data exchange format for I4.0* (IECON 2016); *GO0DMAN Data Model* (INDIN 2018); *PERFoRM Data Model* (2019) | Vai querer saber porque criaste um esquema próprio e como escolheste AAS/AASX/JSON. |
| **Arquiteturas industriais distribuídas** | PERFoRM pluggable architecture (FAIM 2017); IDARTS (Computers in Industry 2018) | Arquitetura em camadas, desacoplamento, middleware. |
| **Simulação para dados sintéticos** | *Dynamic Simulation for MAS-Based Data Acquisition using V-REP* (2017); *Simulation-based Data Augmentation… Structural Adhesive* (IEEE Access 2021); GANs para data augmentation (2021) | Ele já usou simuladores (V-REP/CoppeliaSim) como fonte de dados. Pode ver o teu gémeo como gerador de dados. |
| **IA industrial / ML na produção** | *Industrial AI in Industry 4.0 – Systematic Review* (IEEE Access 2020); *ML Applications in Manufacturing* (IEEE OJIES 2024); *Multistage Quality Control using ML* (VW AutoEuropa, 2019) | O teu trabalho não tem IA. Vai perguntar onde entraria. |
| **Federated learning / privacidade** | *Implementing Privacy-Preserving and Collaborative Industrial AI* | Segurança e partilha de dados entre empresas. |

---

## ⚠ O que os papers dele revelam (li os PDFs desta pasta)

### 1. GO0DMAN Data Model (INDIN 2018): a ideia é muito parecida com a tua
- Cada elemento do sistema é **"fully self-described" num blueprint em AutomationML**. O agente que abstrai esse elemento lê o blueprint e obtém os *data endpoints*, a topologia e os serviços. Um "AML Adapter" no JADE faz a interpretação.
- Usa um metamodelo independente da plataforma, com herança e classes (Model-Driven Engineering), a partir do qual se criam modelos de aplicação ou de fabricante e depois as instâncias.
- Escolheu AML em vez de B2MML porque estender o B2MML obriga a mudar os schemas em todos os atores. Cita RAMI 4.0: o OPC UA fica na camada de comunicação e o AML na de informação, e "o OPC UA sozinho não chega para realizar componentes I4.0".
- **Pergunta quase certa:** *"Qual é a diferença entre o teu AAS por ativo e os blueprints AML do GO0DMAN?"*
  **R:** A filosofia é a mesma: uma autodescrição por ativo, lida em runtime para fazer o deployment. As diferenças são três. (1) **O contentor**: o AAS é servido em direto, com API REST e registo para descoberta, enquanto o blueprint AML é um ficheiro que um adapter tem de ler. É precisamente a evolução que a I4.0 fez, de AML para AAS. (2) **O que é gerado**: no GO0DMAN são agentes e monitorização; aqui é a cena física 3D (colliders, cinemática, volumes de sensor) mais a lógica de controlo. (3) **Os mesmos dados servem VC e DT**. Diz que conheces o trabalho e que o teu leva a mesma ideia para o lado da simulação.

### 2. Agent-based Plug and Produce CPPS: Test Case (INDIN 2019; Rocha, Tripa, Alemão, **Peres**, Barata)
- Bancada Staudinger com **6 tapetes (1 lateral, 2 rotativos, 3 unidirecionais) e 1 estação**, cada um com o seu PLC INICO S1000. É muito parecida com a tua bancada.
- Sistema multi-agente em JADE: Product, Resource, Transport e **Deployment Agent** (este deteta quando um recurso é ligado ou desligado e faz o deployment do agente). Os recursos oferecem **skills** (tal como os teus pedidos de skill ao PLC).
- Comunicação agente↔PLC por DPWS/SOAP: **18,63 ms** em média. Do momento em que deteta o hardware novo até à primeira interação: **23,63 ms**. O modelo de dados foi feito em Protégé (ontologia: produto, tapete, recurso, skill).
- **Perguntas prováveis:**
  - *"Como se compara a tua latência com a do nosso sistema?"* → O runtime acrescenta 2,5 ms (P99 6,4) e o scan do PLC é de 15 ms, por isso uma mudança física chega ao gémeo em cerca de 20 ms mais a rede. É da mesma ordem dos 18,6 ms do DPWS deles. Mas cuidado: as medições não são equivalentes.
  - *"O teu registo faz o papel do Deployment Agent?"* → Sim, do lado do gémeo: o runtime consulta o registo e adiciona, remove ou reconstrói ativos. Num sistema completo, o Deployment Agent podia publicar e retirar o AAS no registo, e o gémeo reagiria sozinho. É uma boa ponte para o trabalho futuro com agentes.
  - *"Porque não usaste skills/capabilities como conceito de primeira classe?"* → Os pedidos ao PLC já são skills, mas o esquema não as modela explicitamente. Podia usar o IDTA 02020 Capability Description.

### 3. Selection of a Data Exchange Format for I4.0 (IECON 2016): a pergunta "como escolheste?"
- Ele escolheu o formato com um **método sistemático**: 13 critérios (incluindo C10, dados de engenharia/CAD, e C13, controlo de processo/I/O), pesos dados pelos utilizadores finais por questionário e um ranking por lógica fuzzy. Conclusão: **nenhum standard cobre tudo**. Ganhou o B2MML e o AML ficou em segundo.
- **Pergunta provável:** *"Fizeste alguma avaliação sistemática para escolher AAS? Com que critérios?"*
  **R (honesta):** Não fiz um ranking formal. A escolha seguiu critérios explícitos: API de runtime, registo para descoberta, normalização (IEC 63278), capacidade de embutir ficheiros (GLB) e ecossistema open source (BaSyx). O AML cobre a geometria e o controlo (os teus C10 e C13), mas não tem runtime nem descoberta. Concorda que o mesmo método podia ser aplicado. **Não inventes que fizeste um.**

### 4. Dynamic Simulation for MAS using V-REP (DoCEIS 2017)
- Usou o V-REP para testar e validar CPS/MAS antes de os levar para o chão de fábrica, porque o hardware é caro e o comportamento é emergente. Linha com tapete e dois robôs; o modelo devia ser "extensível" e "alterável em runtime".
- **Pergunta provável:** *"O teu gémeo servia para validar sistemas multi-agente como o nosso?"* → Sim: o modo VC é exatamente isso. Os agentes podiam falar com o gémeo pelo mesmo endpoint que usam com o PLC. Neste caso o gémeo é gerado, não modelado à mão no V-REP.

### 5. PERFoRM (FAIM 2017)
- Arquitetura plugável com middleware, um modelo de dados comum e **adapters** para sistemas legados. O exemplo é uma **célula de punção fischertechnik** (talvez parente da tua bancada).
- Ligação: as tuas camadas desacopladas e o NetworkEndpoint fazem o papel de adapter.

### 6. Federated Learning (IEEE Access 2023) e as revisões de IA (2020, 2024)
- No FL, mesmo sendo privado, admite vulnerabilidades (ataques de reverse-engineering) e usa differential privacy à custa de exatidão. O tema central dele é a **escassez de dados de defeitos** para IA de inspeção.
- **Pergunta provável:** *"O gémeo pode gerar dados de falhas para treino?"* → Sim. Dá para injetar falhas (sensor encravado, peça perdida) e gerar sequências rotuladas de eventos. A diferença entre o virtual e o real já dá rótulos de anomalia. Não fiz isto; é trabalho futuro.

### 7. Tese de doutoramento (2019): framework IDARTS para sistemas de produção preditivos (MAS + ML + análise em tempo real)
- Gosta de requisitos funcionais e não funcionais bem definidos. Os teus FR/NFR com o método de verificação NASA (T/D/I) vão-lhe agradar; sabe-os de cor.

---

## Perguntas prováveis e respostas curtas (gerais)

### ⚠ "Porque não usaste templates IDTA standard?" (o ponto fraco do esquema próprio)
- **Não digas "não existia nenhum template".** O 02026 (3D) é de junho de 2024 e o AID (02017) também já existia. Diz **"nenhum cobria o essencial"**: cinemática, volumes de sensor, ligação pino↔mecanismo e lógica.
- **Fontes de 2026 que te defendem:**
  - **IDTA 02075 *Factory Automation Data for Plant Planning*, v1.0, 10/06/2026**: o template mais recente sobre dados de fábrica, baseado em AutomationML e focado nas instalações técnicas e na nave (tubagens, válvulas, sensores, pontos de transferência). Diz explicitamente: *"Real-time sensor data and operational telemetry deliberately remain outside the scope of application in order to focus on static, preconfigured planning data."*
  - **Johne et al. 2026, *Machines* 14(12):1446 (TU Dresden, 3/12/2026)**: levantamento do catálogo IDTA (jan/2026, reverificado em jul/2026) que encontrou *"no dedicated template for serial manipulators or their kinematic chains"*, e por isso propõem um. (Só li diretamente o abstract e esta frase; o resto vem de um resumo, confirma antes de citar pormenores.)
  - Cuidado com o **02005 v1.1**: uma fonte secundária diz que os metadados incluem modelos cinemáticos. Continua a ser um contentor de FMU (caixa preta); é esse o argumento.
- **Frase:** "Mesmo em 2026 o catálogo continua sem isto. O 02075, de junho, deixa explicitamente de fora a telemetria em tempo real, e um levantamento de julho de 2026 da TU Dresden confirma que não há template para cadeias cinemáticas, tanto que eles propõem um. O meu trabalho vai no mesmo sentido. Como trabalho futuro, migro o que já está coberto (3D → 02026, interfaces → AID/AIMC, identidade → Nameplate) e proponho à IDTA o que falta." → slide 27.
- **Com este arguente:** "tal como no GO0DMAN, em que o AML foi estendido com os conceitos que faltavam."
- **Se perguntar "porque não usaste ao menos o 02026 para o 3D?":** "Teria sido possível e é a primeira coisa que mudaria. A migração é direta, porque o 02026 também guarda o GLB como File."

### Modelos de dados (a área dele, a mais provável)
**P: Porque criaste um esquema próprio em vez de usar templates existentes? Como fizeste a seleção?**
R: Quando comecei, os templates da IDTA não cobriam cinemática, volumes de sensor, a ligação entre pino e mecanismo, nem lógica. O 02005 trata o modelo como caixa preta (FMU). Os elementos têm semântica própria e podem ser migrados: o 3D para o 02026, a rede para o AID/AIMC e a identidade para o Nameplate (backup, slide 27).

**P: Como garantes a interoperabilidade se o esquema não é normalizado?**
R: O contentor é normalizado: AAS (IEC 63278), AASX e a API REST do BaSyx. Qualquer ferramenta AAS consegue ler, navegar e servir os pacotes; só a semântica dos 5 submodelos é minha. O passo seguinte é dar-lhes semanticIds e propô-los à IDTA.

**P: Porquê AAS e não AutomationML ou OPC UA? (ele escreveu sobre a escolha de formatos em 2016)**
R: O AML é um ficheiro de engenharia, sem API de runtime nem registo. O OPC UA trata do transporte em tempo real, mas não descreve geometria. O AAS tem registo, REST e submodelos por tema. São complementares (backup, slide 32).

**P: Como versionas um AAS? O que acontece se o modelo mudar com a linha a correr?**
R: O runtime continua a consultar o registo. Ativos registados, removidos ou movidos são adicionados, removidos ou reconstruídos na cena sem reiniciar (está no paper). Mudar a ControlLogic obriga a recarregar a cena. Versionamento formal ainda não tenho.

### Plug & produce / agentes (a área dele)
**P: Isto é plug & produce? Onde estão os agentes?**
R: É plug & produce do lado do gémeo: registar um AAS basta para o ativo aparecer e funcionar. Não usei agentes. A descoberta é feita pelo registo do BaSyx. Associar um agente a cada ativo, como no Rocha 2024, está no trabalho futuro e ligaria isto à arquitetura multi-agente do grupo.

**P: E se o ativo for ligado fisicamente antes de existir AAS?**
R: Hoje não é detetado: o AAS tem de ser publicado primeiro. Com um agente por ativo, o agente podia publicar o AAS no momento em que o ativo é ligado, que é exatamente o que fazem nos trabalhos de plug & produce.

### Simulação e dados (a área dele)
**P: Podias usar o gémeo para gerar dados sintéticos para treinar modelos?**
R: Sim, é uma extensão natural: a cena é gerada, por isso dá para variar layouts, peças e falhas de forma automática. A física de corpos rígidos já dá eventos de sensor realistas. Faltaria randomização visual para treinar visão por computador.

**P: Quão fiel é a simulação? Como validaste a física?**
R: Comparei os eventos virtuais com os reais durante 2 h. Os fins de curso ficam a ≤110 ms (mediana) e os sensores de peça chegam a 322 ms no P95, porque a velocidade do tapete não está calibrada. O snapping corrige a deriva. Calibrar a partir dos logs é trabalho futuro.

### IA (a área dele)
**P: Onde entra IA aqui?**
R: Não é o foco, e isso é deliberado: a lógica de controlo tem de ser determinística. Há três sítios onde a IA faria sentido: gerar rascunhos do AAS a partir de datasheets (Xia 2024 consegue 62–79% sem erros, por isso precisa de revisão), calibrar a física a partir dos logs, e deteção de anomalias comparando o virtual com o real. A diferença entre o virtual e o real já é um sinal de anomalia de graça.

**P: A diferença entre o virtual e o real dá para deteção de falhas?**
R: Sim. Desalinhamentos longos (houve 13 com 3 s ou mais) indicam encravamentos ou falhas de sensor. Hoje só os registo e não os classifico.

### Arquitetura e segurança
**P: Segurança e privacidade dos dados? (ele trabalhou em federated learning)**
R: Hoje o TCP e o HTTP não têm cifra nem autenticação: é um protótipo de laboratório. O BaSyx suporta autenticação. Para partilhar AAS entre empresas, o caminho são os dataspaces (EDC, como no Vogt 2024 e no Garcia 2025).

**P: Como escala para uma fábrica real?**
R: Mantém o tempo real até 250 módulos. O limite está na main thread do Unity. As soluções passam por cooking de colliders em threads, DOTS e arranque incremental (backup, slide 39).

### Avaliação
**P: Não tens utilizadores no teste do no-code nem comparação de tempo. Como sabes que poupa esforço?**
R: Não sei quantificar, e assumo isso. Tenho só a demonstração. O passo mínimo é cronometrar a criação de um módulo à mão no Unity e na L1; o ideal é um estudo com utilizadores.

---

## Preparação
- Ler na diagonal o **INDIN 2019 (Agent-based Plug and Produce CPPS – Test Case)** e o **GO0DMAN Data Model**, que são os mais próximos.
- Saber de onde vem a bancada (Rocha 2024, grupo UNINOVA) e o que já existia antes do teu trabalho.
- Ter uma frase pronta sobre o trabalho futuro com agentes, que é o que liga a tua tese ao grupo dele.

## Fontes
- https://docentes.fct.unl.pt/ra-peres/publications
- https://www.ricardosilvaperes.com/
- https://scholar.google.com/citations?user=cWyseSYAAAAJ
- https://www.researchgate.net/publication/372424295_Implementing_Privacy-Preserving_and_Collaborative_Industrial_AI
- https://www.researchgate.net/publication/382416594_Machine_Learning_Applications_in_Manufacturing-Challenges_Trends_and_Future_Directions
