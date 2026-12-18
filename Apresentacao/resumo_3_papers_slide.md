# Os 3 papers do slide de related work

Alexopoulos, Pajpach 2023 e Chowdhury, os três destacados no slide 5. O Pajpach substituiu o Schaper, que ficou só na tabela de estado da arte (secção no fim, para perguntas). Resumo feito a partir dos PDFs em `Documentos/papers/`.

| | Alexopoulos 2025 | Schaper 2025 (só na tabela) | Chowdhury 2025 |
|---|---|---|---|
| **Entrada** | AutomationML (ficheiro) | ECAD → AAS + FMU | CAD (NX) + simulação multibody |
| **Saída** | Cena Unity + controladores virtuais + IoT | Modelo de comportamento SSP → SIMIT | Actores no Unreal (visualização) |
| **Ligação ao real** | Sim (Modbus/ROS, BPMN no real) | Não (só VC offline) | Não (só visualização) |
| **Geometria 3D** | Prefabs FBX já feitos | Não | Sim, do CAD |
| **Comportamento/I/O** | OpenPLC + scripts dos prefabs | Sim (lógico e temporal) | Não (só juntas) |
| **Avaliação** | Qualitativa, sem números | Prova de conceito, 1 módulo | 21 h → 32 min humanos |
| **No slide** | + cena de CAD + AML, sync ao vivo / − AML traduzido, build compilado | + modelos de comportamento para co-simulação / − só offline | + cinemática do CAD num game engine / − scripts de editor, offline |

---

## 1. Alexopoulos et al. 2025: *A Model-Based Approach to Automated Digital Twin Generation in Manufacturing*
SEEDA-CECNSM 2025 (arXiv 2511.03742) · ATHENA Research Center, Patras, Grécia

**Problema.** Montar e pôr a funcionar um DT numa fábrica é caro e manual. A linha já está muitas vezes modelada em AutomationML, por isso propõem gerar o DT a partir desse modelo.

**Pipeline em 5 passos:**
1. **Modelação** da linha em AML (no AutomationML Editor): topologia, referências 3D (URDF para robôs, *prefabs* FBX do Unity para o resto) e endereços Modbus. Duas hierarquias: física (fábrica → linha → máquina → sensor) e de controlo (PLCs, funções como `MillAndDrill` e `Stamp`, ligadas ao ativo que controlam).
2. **(a)** Um parser converte o AML num JSON simplificado. **(b)** O Unity lê o AML, instancia os prefabs e arranca VMs com OpenPLC e ROS, que fazem de controladores virtuais.
3. **Configuração da plataforma:** ThingsBoard (IoT), Cassandra e Postgres, e um middleware em container por protocolo (Modbus, ROS), que falam REST com o orquestrador. O mesmo middleware liga ao hardware real ou aos controladores virtuais.
4. **Geração de processos com LLM** (GPT-4o e Claude 3.7 Sonnet, cerca de 30 s por geração): o LLM produz BPMN a partir das capacidades extraídas do AML, e um humano corrige com um "corrective prompt".
5. **Fechar o ciclo:** o processo validado em simulação é executado na linha real pelo motor BPMN.

**Modos de operação:** totalmente virtual, ou acoplado (o DT espelha a fábrica com dados reais).

**Demonstrador:** Niryo Ned2, armazém automático, prensa com tapete e linha indexada com fresagem e furação, **tudo fischertechnik**. I/O por Arduino da **Industrial Shields** → Modbus TCP → OpenPLC num Raspberry Pi. **É praticamente o teu hardware.**

**Resultados:** só qualitativos. Dois processos gerados e executados. Não há tempos de arranque, latência nem escala. A limitação que admitem é do **LLM** com linhas grandes, não da geração do DT.

**Diferença para o teu trabalho:**
- O AML é um ficheiro lido **uma vez** e traduzido. O teu AAS é servido em direto e continua a ser a fonte que o runtime consulta (o G2 do slide de gaps).
- O comportamento vive nos prefabs e no OpenPLC, e os prefabs têm de existir no projeto Unity. Um **tipo de máquina novo obriga a abrir o editor e recompilar**. No teu caso, o comportamento é declarado como dados no AAS.
- Não falam de física: o "Yes" na tabela é inferido do uso do Unity.

**Pergunta provável:** *"Ele também instancia a cena a partir do modelo. Qual é a diferença?"* → "Instancia prefabs que já estão compilados no projeto. Eu construo o ativo a partir do AAS em runtime: geometria, física, I/O e lógica vêm todos dos submodelos, e um ativo novo não muda o build."

---

## 2. Pajpach et al. 2023: *Design of an Educational-development Platform for Digital Twins using the Interoperability of the OPC UA Standard and Industry 4.0 Components*
ICECCME 2023 · Slovak University of Technology, Bratislava

**Problema.** Plataformas comerciais de DT são caras e fechadas. Querem uma plataforma aberta e barata, para ensino e investigação, que junte DT, OPC UA e AAS.

**Base (paper de 2022, implementado e testado):** servidor OPC UA principal criado a partir do modelo de informação da linha; PLC com servidor OPC UA próprio, ligado por Node-RED; gémeo em Unity com cliente OPC UA, bidirecional, e uma base de dados.

**Extensão proposta (este paper, só desenho):**
- Um **AAS por ativo** (real ou só virtual), criado no AASX Package Explorer. Exemplo: 3 tapetes (Conv1 virtual, Conv2 e Conv3 reais).
- **AAS Repository** (AASX Server) com BLOBs como **modelos CAD** e documentação; os mesmos AAS geram servidores OPC UA para dados operacionais, agregados num servidor OPC UA de agregação.
- A linha virtual em Unity mistura ativos virtuais e representações dos reais, para testar extensões sem ter as peças.
- Frase-chave: *"the AAS Repository gives the possibility to build a virtual production line on the fly using the corresponding CAD models"*.
- O PLC controla as duas linhas, a real e a virtual. Base de dados MS SQL e serviços de IA à parte ("5D-DT").

**Resultados:** nenhum. Não há implementação da extensão nem avaliação; dizem que "começou o trabalho" numa versão modificada.

**Diferença para o teu trabalho:**
- A construção "on the fly" é uma intenção numa frase, sem mecanismo, implementação nem números. Tu tens o pipeline completo e medido (arranque, sync, escala).
- No Pajpach só a **geometria** viria do AAS. O comportamento, o I/O e a lógica ficam em scripts Unity, no OPC UA e no PLC. Os teus cinco submodelos descrevem tudo isso no AAS.
- Os dados ao vivo passam por OPC UA; no teu caso, o AAS descreve e um canal TCP leva o tempo real.

**Pergunta provável:** *"O Pajpach já propunha construir a linha a partir do repositório AAS. O que é novo?"* → "É uma frase num paper de conceito, sem implementação nem avaliação, e só cobre a geometria. Eu implementei e avaliei a montagem completa a partir do AAS, incluindo física, I/O e lógica, em runtime e sem recompilar."

---

## 3. Chowdhury, Stockman, De Kooning 2025: *Automating Asset Generation of Motion Systems from CAD Data in a Game Engine Using FMI*
IEEE ICPS 2025 · Ghent University / Flanders Make

**Problema.** Levar CAD para um game engine é manual (converter, reorganizar, materiais, hierarquias) e depende de plugins de terceiros (Datasmith, etc.).

**Pipeline:**
1. Um widget de editor no **Unreal** recebe o caminho do **assembly CAD (NX .prt)** e do **ficheiro de simulação multibody**.
2. Um script C-Python usa a API do NX (ou do FreeCAD, para formatos abertos) e exporta cada peça para **.obj/.gltf** (visualização) e **.stpx** (relações e metadados: IDs, transformações, hierarquia).
3. **Corpos móveis via FMI:** da co-simulação NX-MATLAB extraem um ficheiro **MDEF** com corpos rígidos e juntas (revolute, prismatic, spherical) e restrições.
4. Juntam tudo numa base de dados relacional e depois num **grafo Neo4j com versões temporais** ("mechanical git"): numa alteração só se criam nós novos para as peças mudadas.
5. No Unreal, o widget consulta o grafo em Cypher, importa as malhas, cria os actores, aplica as transformações e gera uma função de transformação por tipo de junta. Tem um HUD para navegar por subsistemas.

**Caso de estudo:** *web processing machine* (bobinagem, dancers, tração, acumulador). O acumulador tem 206 peças, das quais 152 são carregadas e 87 são móveis.

**Resultados:** à mão eram cerca de **21 horas-homem**; com o pipeline são **32 min de trabalho humano + 189 min de computação**, ou seja **−86,4% no tempo total e −97,46% nas horas-homem**.

**Diferença para o teu trabalho:**
- É **visualização**, não um DT com I/O e lógica: não há sinais, PLC nem ligação ao real descrita.
- Corre **no editor** (*editor widget*): gera assets e actores em tempo de desenvolvimento, não em runtime.
- O modelo do ativo é um esquema de base de dados **próprio** (não AAS nem AML) e depende do NX e do Unreal.
- Extrai juntas (cinemática), mas não colliders nem física de contacto.
- Curiosidade: o paper chama "open-source" ao Unreal, o que não é rigoroso (o código é acessível, mas a licença é proprietária).

**Pergunta provável:** *"Ele tem números de poupança de esforço e tu não."* → "É verdade. Eu medi arranque, sincronização e escala, mas não fiz um estudo com utilizadores; é trabalho futuro. O pipeline dele é complementar: podia gerar os GLB que a minha VisualStructure referencia."

---

## Extra (só na tabela). Schaper et al. 2025: *Automatic Behavior Simulation Model Generation for Virtual Commissioning of Machine Tools through Engineering Data Integration*
IEEE ETFA 2025 · TRUMPF, Siemens, ISW (Univ. Estugarda)

**Problema.** Para VC de máquinas-ferramenta é preciso juntar dados de mecânica, eletricidade, fluídica e software, que estão em ferramentas diferentes e formatos proprietários. O engenheiro de simulação acaba a remodelar tudo à mão a partir de PDFs.

**Proposta:** uma cadeia de serviços em que nenhum ficheiro é empurrado à mão (os dados são puxados por API):
- **ECAD Connector:** extrai o esquema elétrico e pneumático do EPLAN P8 para o submodelo AAS **Automation Engineering (IDTA 02037, em desenvolvimento)**, com referências IEC 81346 e BOM (02011).
- **Simulation Model Broker:** os fornecedores registam as FMUs com o submodelo **Provision of Simulation Models (02005)**. Os dados técnicos vêm do 02003 (ECLASS).
- **VC Data Integrator:** converte os AAS para RDF (GraphDB) e faz *semantic lifting* com uma **ontologia de VC** própria (Component, Connection, Connector, SimulationModel…), porque os submodelos isolados não têm as relações explícitas.
- **VC Simulation Model Generator:** faz consultas SPARQL, escolhe a FMU de cada componente (ou um elemento da biblioteca do SIMIT, se não houver FMU), liga as portas e gera um pacote **SSP**.
- **Behavior Simulation Connector:** converte o SSP para o **SIMIT**.

**Prova de conceito:** módulo "lateral air blast" de uma máquina de corte laser 2D, com 3 dispositivos eletropneumáticos (válvula de pressão, válvula 3/2, transdutor) e 2 entradas e 2 saídas para o controlador. Só a válvula de pressão é FMU; as outras duas vêm da biblioteca do SIMIT.

**Resultados:** gerou um modelo SIMIT executável a partir do esquema elétrico, "com interação mínima". Não apresenta números (tempo ou esforço).

**Limitações (admitidas por eles):**
- Sem FMU, os componentes de biblioteca têm de ser **feitos à mão** antes, e o modelo fica preso ao SIMIT.
- O **mapeamento entre conectores físicos e portas do modelo é manual**, o que limita a escala.
- Trabalho futuro: **cinemática/mecânica** (passo 2) e **propagação automática de alterações** (passo 3).

**Diferença para o teu trabalho:**
- Só gera comportamento lógico e temporal (sinais). Não tem 3D, física nem ligação ao hardware real: é **VC offline**.
- O AAS é uma fonte de engenharia que é integrada num grafo e convertida para SSP/SIMIT. Não é o modelo que o runtime consome.

**Tabela SOTA:** o Schaper já está como AAS e Physics = No, o que bate com o paper (a cinemática é trabalho futuro dele).

**Pergunta provável:** *"Ele usa o 02005 e tu dizes que não chega?"* → "Ele usa-o como foi pensado, para ir buscar FMUs ao fornecedor. Mesmo assim precisa do ECAD, de uma ontologia própria e de mapeamento manual de portas para montar a simulação. Isso confirma que o 02005 sozinho não chega."

---

## Em uma frase cada (para a defesa)
- **Alexopoulos:** gera um DT a partir de AutomationML, mas o AML é lido uma vez e os prefabs têm de estar compilados no projeto.
- **Pajpach:** AAS por ativo com CAD e gémeo Unity ligado ao PLC, mas é só desenho e o AAS dá apenas a geometria.
- **Chowdhury:** leva CAD e cinemática automaticamente para um game engine, mas é visualização feita no editor, sem I/O nem ligação ao real.
- **O que nenhum faz:** usar **um modelo normalizado por ativo como fonte única**, consultada **em runtime**, para montar geometria, física, I/O e lógica, e servir **o mesmo modelo** para VC e para o DT ligado à fábrica.
