# Guia dos papers do pptx (para a discussão)

As 13 referências que aparecem nos slides, numeradas como no slide de referências. Tudo foi confirmado nos PDFs.
Os restantes papers da tese estão no `resumo_papers.md`.

---

## ⚠ O que encontrei ao reler os PDFs (preparar antes de amanhã)

1. **Schaper [7], tabela SOTA (slide 4):** "Physics = Yes" está errado. O Schaper só gera modelos de comportamento lógico e temporal (sinais, SIMIT). A cinemática e a mecânica são trabalho futuro, dito explicitamente pelos autores. Também não usa AML: usa AAS + FMI/SSP + RDF (o AML só aparece no estado da arte dele). A mesma tabela está na tese e no paper.
   → Se apontarem: *"Tem razão, nessa coluna devia estar No. Não muda a conclusão: continua sem esquema unificado, sem runtime procedural e sem ligação ao hardware."*
2. **Chowdhury [4], "Physics = Yes":** extrai juntas (revolute, prismatic) e aplica transformações no Unreal. Não descreve colliders nem contacto. É cinemática, não física de contacto. "Proprietary" também é discutível, porque usa FMI e formatos abertos (OBJ, glTF, STEP).
   → *"O modelo de informação do ativo é um esquema de base de dados próprio, não uma norma como AAS ou AML, e depende do NX e do Unreal."*
3. **Alexopoulos [6]:** o Unity lê o AML e instancia prefabs no deployment, o que pode parecer "procedural".
   → *"Os prefabs (FBX) têm de existir no projeto Unity e o comportamento está nos scripts do prefab e no OpenPLC. Um tipo de máquina novo obriga a abrir o editor e recompilar."* Além disso, o paper não fala de física (o "Yes" é inferido do uso do Unity). A limitação de escala que os autores referem é do **LLM**, não da geração do gémeo.
4. **Pajpach 2023 [9]** tem esta frase: *"the AAS Repository gives the possibility to build a virtual production line on the fly using the corresponding CAD models"*. É a ideia mais próxima da tua.
   → *"É uma intenção numa frase, num paper de conceito, sem implementação nem avaliação. E só a geometria viria do AAS: o comportamento, o I/O e a lógica ficam em scripts Unity, no OPC UA e no PLC. É exatamente isso que os meus cinco submodelos unificam."*
5. **Rocha 2024 [1], a bancada:** o paper descreve-a como *"educational kit from **Staudinger GmbH**"* (6 tapetes: 1 lateral, 2 rotativos, 3 unidirecionais, mais 1 estação). O teu slide 11 e a tese dizem "fischertechnik". O Peres é coautor do paper INDIN 2019 sobre esta bancada, que nessa altura tinha PLCs INICO S1000.
   → Confirma se é a mesma bancada, com componentes fischertechnik e os PLCs trocados por M-DUINO, para saberes responder se ele disser "isso é o kit da Staudinger".

---

## Os concorrentes diretos (slides 4 e 5)

### [6] Alexopoulos et al. 2025: Model-Based Automated DT Generation (SEEDA-CECNSM; ATHENA RC, Grécia)
- **O que faz:** (1) Modela a linha em AutomationML: topologia, referências 3D (URDF para robôs, prefabs FBX do Unity para o resto) e endereços Modbus. (2) Um parser converte o AML em JSON, e o Unity reconstrói a cena e lança controladores virtuais (OpenPLC e ROS em VMs). (3) ThingsBoard e middlewares em containers, um por protocolo. (4) Um LLM (GPT-4o e Claude 3.7 Sonnet, cerca de 30 s por geração) gera processos em BPMN, com correções de um humano. (5) Um orquestrador BPMN executa o processo validado na linha real.
- **Dois modos:** totalmente virtual, ou acoplado com dados reais. É o mais parecido com o teu "VC e DT".
- **Demonstrador:** Niryo Ned2 mais armazém, prensa e linha indexada **fischertechnik**; I/O por Arduino da **Industrial Shields** em Modbus TCP para OpenPLC num Raspberry Pi. **É quase o teu hardware.**
- **Não tem números** (sem tempos nem avaliação quantitativa).
- **A tua diferença:** o AML é um ficheiro lido uma vez; o AAS é servido em direto e continua a ser a fonte de verdade. O comportamento é declarado como dados e não vive em prefabs, e não há recompilação.

### [7] Schaper et al. 2025: Behavior Simulation Model Generation for VC of Machine Tools (ETFA; TRUMPF, Siemens, ISW Estugarda)
- **Pipeline:** ECAD (EPLAN P8) para AAS (Automation Engineering 02037 em desenvolvimento, BOM 02011, Technical Data 02003, **02005**), depois knowledge graph RDF (GraphDB) com uma ontologia de VC e SPARQL, depois um modelo SSP de FMUs, e por fim o SIMIT.
- **Prova de conceito:** módulo "lateral air blast" de uma máquina de corte laser 2D, com 3 dispositivos eletropneumáticos e 2 entradas e 2 saídas. Só a válvula de pressão é FMU; o resto vem da biblioteca do SIMIT.
- **Limitações (deles):** quando não há FMU, os componentes de biblioteca são feitos à mão, e o mapeamento entre os conectores físicos e as portas do modelo ainda é manual. Trabalho futuro: cinemática e propagação de alterações.
- **Pergunta provável:** *"Ele usa o 02005 e tu dizes que não serve?"* → Usa-o como foi pensado, para ir buscar FMUs ao fornecedor. Mesmo assim precisa do ECAD e de uma ontologia para as ligações, e o mapeamento continua manual. Isso confirma que o 02005 sozinho não chega para montar a simulação.

### [4] Chowdhury, Stockman, De Kooning 2025: Asset Generation from CAD in a Game Engine using FMI (ICPS; Ghent / Flanders Make)
- **Pipeline:** CAD do NX (API do CAD ou do FreeCAD) para .stpx, .gltf e .obj. A relação entre peças e os metadados vão para uma base de dados. As juntas vêm da co-simulação multibody NX-MATLAB por FMI (MDEF). Usam Neo4j com versões temporais ("mechanical git"), e um widget de editor no **Unreal** cria os actores.
- **Caso:** web processing machine. O acumulador tem 206 peças, das quais 152 são carregadas e 87 são móveis.
- **Números:** cerca de 21 horas-homem à mão, contra 32 min de trabalho humano mais 189 min de computação. São **−86,4% no tempo total e −97,46% nas horas-homem.**
- **Pergunta provável:** *"Ele tem números de poupança de esforço e tu não."* → É verdade. Eu medi arranque, sincronização e escala, mas não fiz um estudo com utilizadores (o NFR4 é parcial). É trabalho futuro. O pipeline dele é complementar: podia gerar os GLB da tua VisualStructure.

### [8] Pérez Vaz et al. 2025: Automated Config of BaSyx DataBridge via AID/AIMC (ETFA; AIMEN, Espanha)
- Um "DataBridge Configurator" em Python lê um AAS com **AID (02017 v1.0)**, **AIMC (02027 v1.0)** e um submodelo próprio "Communication Message", e gera os JSON do DataBridge (consumer, aasserver, JSONata, routes).
- À mão, cada propriedade do AAS exige configurar 5 ficheiros. Na XXL Pilot Factory (robô ABB, câmara com 32 marcadores, RULA, Kafka com 3 tópicos) configurou **280 variáveis em segundos, em vez de horas**.
- **Limitações:** a configuração é estática (o DataBridge tem de reiniciar), e o submodelo Communication Message é feito à mão. Também criaram um submodelo próprio.
- **Pergunta provável:** *"Porque não usaste AID/AIMC?"* → O NetworkEndpoint corresponde quase ao AID e os VirtualPins em parte ao AIMC. Mas o AID não liga os sinais ao 3D (volumes de sensor). A migração está prevista (backup, slide 27).
- Lista a **NOVAAS** (da UNINOVA) entre as plataformas AAS. Se perguntarem *"porque BaSyx?"*: é a implementação de referência da Eclipse, com registo, descoberta e Web UI. O runtime só usa a API standard do AAS, por isso trocar de servidor deve ser transparente.

### [9] Pajpach et al. 2023: Educational-development Platform for DTs, OPC UA + AAS (ICECCME; STU Bratislava)
- **Paper de desenho, sem avaliação.** A base (2022) é um servidor OPC UA principal, um PLC com OPC UA ligado por Node-RED e um Unity bidirecional. A extensão acrescenta um AAS por ativo (AASX Package Explorer), um AAS Repository (AASX Server) com os CAD como BLOBs, agregação de servidores OPC UA, uma base de dados e serviços de IA. Chamam-lhe "5D-DT".
- Usa as 3 características de DT do Ashtari Talkhestani: sincronização, recolha ativa de dados e simulação.
- **Atenção à frase "build a virtual production line on the fly"** (ver ponto 4 dos alertas).

### [10] Garcia et al. 2025: AAS to support Operator as a Service (ETFA; Vicomtech)
- Operadores remotos supervisionam linhas autónomas a pedido. Linhas e operadores publicam o seu AAS num dataspace (AAS Dataspace for Everybody, Fraunhofer IESE), o que evita N×M ligações.
- **Testbed:** KUKA iiwa 14 (7 DoF) a montar um carro impresso em 3D. A sincronização do gémeo Unity é **só do robô e da pinça**.
- **Problemas:** o BaSyx não aceita binários (enviaram as imagens em base64) e as atualizações chegavam a cada **1–2 s**, o que não serve para movimento 3D. **Voltaram a uma ligação OPC UA direta ao robô.** Foi validado na Hannover Messe 2025.
- **Usa-o para:** justificar que a telemetria não passa pelo servidor AAS (o AAS fica para a descrição e o TCP para o tempo real).

---

## Fundamentos e contexto

### [1] Rocha et al. 2024: Human-Centric DT for Plug-and-Produce in Modular CPPS (ETFA; UNINOVA, **és coautor**). Slides 2 e 11
- **Três camadas:** ativos físicos, CPPS modular multi-agente (agentes Product, Resource, Transport e Deployment, com skills) e DT em Unity, com modelos feitos em Blender.
- **Bancada:** Staudinger, com 6 tapetes e 1 estação (skills Screw e Drill). Pode receber um ABB IRB 120 ou um operador com tablet nos tapetes B e F. Quando um ativo é ligado, avisa o DT e o sistema multi-agente lança um Resource Agent; quando é desligado, o agente morre e o DT atualiza-se.
- **Pergunta provável:** *"Qual é a diferença para o DT do Rocha 2024?"* → No Rocha 2024 a cena é modelada à mão e os tipos de ativo são conhecidos à partida. Aqui a cena é construída a partir do AAS, e um tipo novo não muda o projeto Unity. Ponte para trabalho futuro: o Deployment Agent publica o AAS no registo e o gémeo reage sozinho.

### [2] Striffler & Voigt 2023: Concepts and Trends of VC, Comprehensive Review (J. Manuf. Syst. 71; TUM). Slides 2 e 3
- O VC é usado **sobretudo por grandes empresas e ainda não é prática corrente nas PMEs**, por causa do esforço de construir os modelos.
- Estudo VDW: até **90%** do tempo de comissionamento vai para a parte elétrica e de controlo, e **até 70%** disso são erros de software.
- A definição da cinemática continua a ser manual e demorada, sem procedimento normalizado.
- Os motores de física reduzem o esforço a parametrizar colliders. Isto **justifica o PhysX**, mas só para manufatura discreta (o que bate com a tua limitação dos processos contínuos).
- Os modelos de VC "só precisam de pequenas alterações" para servir de DT (uso ao longo do ciclo de vida, apontado como tendência). → O teu contributo é concretizar isso: o mesmo AAS e o mesmo runtime, com troca de modo.

### [3] Kritzinger et al. 2018: DT in Manufacturing, Categorical Review (IFAC-PapersOnLine 51-11). Slides 3 e 33
- Digital Model (fluxo manual nos dois sentidos), Digital Shadow (automático do real para o virtual) e Digital Twin (automático nos dois sentidos).
- 55% dos papers revistos são conceptuais. Só **18% descrevem de facto um DT**; 35% são DS e 28% são DM.
- **Nuance útil:** o Striffler, citando o Kritzinger, diz que os modelos de VC são *digital models*; só depois de ligados à fábrica nos dois sentidos passam a DT. É exatamente a tua história VC→DT.

### [5] Lüder et al. 2020: Generating AAS with Data from Engineering Data Logistics (ETFA). Slide 3 ("I/O")
- Propõe um método de "completação" do AAS: o integrador (exemplo de uma aciaria) recolhe dados de engenharia dispersos por várias disciplinas através de logística de dados em AutomationML. As bibliotecas AML (por exemplo, elétrica↔programação do PLC) passam a submodelos. Foi testado com uma célula de medição.
- **Atenção:** não mede o esforço de mapear o I/O à mão. Cita-o pelo problema de os dados de engenharia (incluindo elétrica↔PLC) estarem dispersos.
- **Bónus para o backup 34:** o guia da Plattform I4.0 recomenda **AML na engenharia, AASX no comissionamento e OPC UA na operação**. São complementares.

### [11] Pajpach et al. 2025: AAS, Key-enabling Technology of Interoperability (K&I 2025). Slide 7 (figura adaptada)
- AAS **estático** (AASX Package Explorer) de um tapete da "Indexed Line with Two Machining Stations" da fischertechnik, com 6 submodelos: Nameplate, TechnicalData, Handover Documentation (IDTA), mais OperationalData, **UnityData** (posição, rotação, modelo 3D e scripts) e **PlcCommunication** (endpoint OPC UA, NodeId, tag).
- As posições foram **estimadas**. Trabalho futuro: um AAS por API (não estático) e extrair as transformações do CAD.
- **Pergunta provável:** *"Eles já tinham UnityData e PlcCommunication."* → O AAS deles é documental e "para integração futura", e o comportamento é uma referência a scripts compilados. O teu é lido em runtime para montar a cena, o comportamento é declarado como dados, e os volumes de sensor estão ligados ao I/O. Também mostra que definir submodelos próprios é prática corrente.

### [12] Alemão et al. 2022: Scheduling Solutions using RAMI 4.0 (IEEE Access 10; UNINOVA, Rocha e Barata). Slide 9
- Requisitos FR e NFR em árvore: "Shall" é obrigatório e "Should" é recomendado.
- Tem um requisito igual ao teu espírito: *FR1.1.2 "the replica shall be updated every time the factory topology is changed"*.
- Se perguntarem pela verificação: na tese usas o NASA SE Handbook (teste, demonstração, inspeção).

### [13] IDTA 02005-1-0: Provision of Simulation Models (2022). Backup, slide 27
- É um "envelope" para fornecer ficheiros de modelos: tipo de modelo, finalidade, ferramenta, **Ports**, contacto. Foi pensado sobretudo para DAE/FMU, mas aceita CAD. O próprio documento diz que "describes rudimentarily the content of the model".
- A própria IDTA deixa como passo futuro a *"automatic generation of an overall simulation"*.
- **Pergunta provável:** *"Tem Ports e aceita CAD, porque não serve?"* → As portas são sinais do modelo, não terminais do PLC. Não tem pivots, volumes de sensor nem colliders, e o conteúdo é uma caixa fechada.

**Outros templates referidos sem citação:** 02026 (modelos 3D), 02017 AID, 02027 AIMC, 02006 Nameplate, 02003 Technical Data, 02004 Handover Documentation, 02020 Capability Description.
