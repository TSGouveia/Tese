# Guia dos scripts Unity (`DT Unity/Assets/Scripts`)

Explicação de cada script do runtime, escrita a partir do código atual. Serve para responderes a "mostra-me onde isso acontece no código".

---

## Visão geral: como tudo encaixa

```
Registry BaSyx (8082) ──► BaSyxManager ──► por cada AAS:
                              │   lê os submodelos (VisualStructure, VirtualPins,
                              │   BehaviorMapping, ControlLogic, AssetInterfacesDescription)
                              ├─► AASKitImporter       → constrói a cena (GLB, transforms, colliders, rigidbodies)
                              ├─► AASActuatorController → motores/tapetes (BehaviorMapping + VirtualPins)
                              ├─► AASSensorController   → sensores, volumes de trigger, snapping
                              └─► AASRuleEngine         → executa a ControlLogic (o "PLC virtual")
                                        │
                                        └─ IAASDriver / AASHttpDriver (lê/escreve pinos)

PLC real (M-DUINO) ──TCP JSON──► AASArduinoLink ──► Sensor/ActuatorController (modo DT)
Unity ──HTTP GET /skills/{seq}──► PLC real (modo DT)

OperationMode  → VC ou DT, com evento global de mudança
DTMetrics      → registos CSV para a avaliação
```

**Componentes que estão na cena (`SampleScene.unity`):** BaSyxManager, RobotCameraManager, ModeSelectorUI e PerformanceDataLogger. Todo o resto é criado em runtime:
- os controladores e o motor de regras são acrescentados a cada kit pelo BaSyxManager;
- o AASArduinoLink é criado pelo primeiro controlador que precisar dele;
- o DTMetrics cria-se a si próprio no arranque.

**Arranque do VC para o DT, por ordem** (`BaSyxManager.OrchestratedStartupRoutine`):
1. Espera até o Registry responder.
2. Descobre os AAS e carrega primeiro os kits estáticos (tapetes, estação).
3. Espera `startupStabilizationDelay` (10 s) para a física estabilizar.
4. Só então cria os kits **dinâmicos** (as peças, `DynamicObject = true`).
5. Em VC, inicia os motores de regras.
6. Em DT: liga o TCP ao hardware e espera 1,5 s pela rajada inicial de estados. Depois faz `PerformInitialCalibration` (alinha os mecanismos e encaixa as peças nos sensores ativos), espera mais 2,5 s e só então arranca os motores de regras.
7. Mede o tempo total de arranque (é daqui que vêm os **2,79 s**) e passa ao `DiscoveryLoop`, que repete a descoberta a cada 2 s para detetar ativos adicionados ou removidos.

---

## Núcleo

### `BaSyxManager.cs` (1377 linhas): o orquestrador
- **Configuração:** `registryUrl` (`localhost:8082/shell-descriptors`), `aasServerUrl` (`localhost:8081`), `discoveryInterval` 2 s, `startupStabilizationDelay` 10 s e `initialOperationMode`.
- **`SyncRobotsRoutine`:** compara o Registry com o que já está na cena:
  - IDs que desapareceram do Registry → `Destroy` do kit;
  - IDs novos → `ProcessRobot`.

  **É isto que implementa o FR1 (ativo novo sem recompilar).**
- **`ProcessRobot`:** vai buscar o shell e identifica os submodelos pelo `idShort`. Antes de criar objetos, faz reset de todos os VirtualPins a `false`. Lê `DynamicObject` (para decidir se espera pela estabilização) e o submodelo `AssetInterfacesDescription` (`Protocol`, `EndpointIP` e `EndpointPort`, que definem o endpoint TCP e o URL de skills `http://IP:80`). Depois segue um de três caminhos:
  - **Kit GLB** (caminho principal): `DownloadRecursive` descarrega os ficheiros referenciados pela VisualStructure para uma cache local (que é apagada em cada arranque). Segue-se `AASKitImporter`, depois os controladores de atuadores e sensores, e por fim o motor de regras, que fica em espera até ao fim do arranque.
  - **Robô URDF** (`GeometryData`, `PositionData`, `TelemetryData`): usa o `AASUrdfImporter` e o `AASRobotSync`.
  - **AAS só lógico** (sem geometria, só ControlLogic): cria um `LogicalAAS_<kit>`, que só tem motor de regras.
- **`SyncKitLoop`:** a cada 2 s volta a pedir a VisualStructure. Se o JSON mudou, faz **hot-reload**: destrói o kit, volta a descarregar, importa e religa os controladores. É assim que mudar o layout no AAS muda a cena sem reiniciar.
- **`AASProductConfig`** (classe no fim do ficheiro): diz se um tipo de peça pode ter várias instâncias.
- A tecla **R** recarrega a cena.

### `OperationMode.cs` (34 linhas)
- Tem o enum `VirtualCommissioning` / `DigitalTwin` e o `OperationModeManager` estático, com `Current` e o evento `OnModeChanged`.
- Todos os controladores subscrevem esse evento, por isso **a troca de modo é feita em runtime, com o mesmo modelo**.
  - **VC:** a física da Unity alimenta os sensores e o motor de regras é o PLC.
  - **DT:** é o hardware real que manda.

### `AAS/AASKitImporter.cs` (581 linhas): da VisualStructure para a cena
- **1.ª passagem:** para cada componente lê `Mesh`, `Parent`, `DynamicObject` e `Transform` (`PosX..Z`, `RotX..Z`, `ScaleX..Z`). Carrega o GLB com glTFast, de forma assíncrona. Se o componente já existir dentro de outro GLB (por exemplo, um nó que vem do Blender), reutiliza-o.
- **Correções de importação:**
  - roda 180° em Y por causa da conversão de mão (sistema de coordenadas) do glTF;
  - restaura os materiais quando o shader falha no build (o caso das superfícies cor-de-rosa);
  - põe as faces visíveis dos dois lados;
  - roda os UVs.
- **Física:** cria automaticamente `MeshCollider` **convexos** e um `Rigidbody` kinematic, para nada cair durante a importação.
- **2.ª passagem:** monta a hierarquia (`Parent`), preservando a hierarquia funcional que vem do Blender, por exemplo a broca como filha do eixo.
- **`NormalizeHierarchy`:** "coze" as escalas nas malhas e repõe as escalas a 1, para evitar distorção (shear) em rotações.
- **3.ª passagem:** as peças dinâmicas ganham um Rigidbody não-kinematic, material sem atrito e o marcador `DynamicProduct`.

### `AAS/AASActuatorController.cs` (662 linhas): BehaviorMapping dos atuadores
- **Lê os VirtualPins e o BehaviorMapping:** `PinID`, `Component`, `Type` e os parâmetros `AxisX/Y/Z`, `Speed`, `LimitMin/Max`, `StopSensorComponent`, `RealActuatorEnabled` e `RealPortID`.
- **Tipos suportados:**
  - `Conveyor`
  - `TranslateContinuous`
  - `RotateContinuous`
  - `TranslateFixed` (curso entre limites)
  - `RotateHinge`
- **`ConveyorSurface` + `ConveyorContactTracker`:** detetam as peças em contacto com a superfície do tapete e transportam-nas pela física (velocidade aplicada na direção do tapete), com material de atrito alto. Não usam animação.
- **`IsBlockedBySensor`:** para o atuador quando o sensor de paragem ligado a ele está ativo.
- **Modo DT:** subscreve `RealPortID` (por exemplo `R0_0`) no `AASArduinoLink`, e o atuador virtual passa a seguir a saída real do PLC. Em VC, o estado vem dos pinos escritos pelo motor de regras.

### `AAS/AASSensorController.cs` (1080 linhas): sensores e sincronização
- **Lê:** `PinID`, `Component`, `Type` (`TriggerZone` ou `ContactSensor`) e os parâmetros `TargetFilter`, `ActiveLow`, `Visible`, `SnapTarget` / `SnapPos*`, `MoveTarget` / `MoveMode` / `MoveOnState` / `MovePos*` / `MoveRot*` / duração, `RealSensorEnabled` e `RealPortID`.
- **`SensorPhysicsProxy`** (posto em cada sensor): usa `OnTriggerEnter/Exit` e `OnCollisionEnter/Exit` com filtro, e muda o estado do sensor quando uma peça entra no volume. O estado é escrito no pino do AAS (`UpdateAASPin`).
- **Move-on-state:** quando um sensor atinge um estado, um componente desloca-se ou roda até uma pose local e leva consigo as peças que estão em cima. É assim que funcionam os rotativos e o carro do punção.
- **Snapping (FR4, correção de drift):**
  - **Em VC** (`SnapWithDelayRoutine`): quando um sensor dispara, espera 0,3 s e, se a peça estiver a mais de **2 cm ou 2°** da posição do sensor, teletransporta-a e anula a velocidade.
  - **Em DT** (`OnDTSensorStateChanged` → `DTSnapWithDelayRoutine`): quando o sensor **real** muda, procura a peça dinâmica mais próxima e encaixa-a no sensor virtual. É isto que mantém virtual e real alinhados (**0 transições perdidas em 2 h**).
- **`PerformInitialCalibration`:** no arranque em DT, alinha os mecanismos e coloca as peças nos sensores que o hardware diz estarem ativos.
- **`GetDTBindings`:** usado pelo DTMetrics para comparar o virtual com o físico.

### `AAS/AASRuleEngine.cs` (711 linhas): executa a ControlLogic
- Lê o JSON da ControlLogic: uma lista `start` e várias `sequences`, cada uma com `trigger` e `steps`.
- **Passos suportados:**
  - `set_actuator`, `wait_time`, `wait_until`
  - `if` / `if_else`
  - `while` / `repeat_while` / `repeat_times` / `repeat_forever`
  - `set_variable`
  - `call_http_service`
- **Condições:** sensor de um kit (com `kit`, o que permite **lógica entre kits**), estado de sequência, comparação de variáveis (`== != > < >= <=`) e combinações AND/OR.
- **`TriggerEvaluationLoop`:** avalia os triggers e lança as sequências.
- **Comportamento por modo:**
  - **VC:** a Unity faz de PLC e executa as sequências localmente.
  - **DT:** quando um trigger dispara (pelo sensor simulado **ou** pelo real), chama `GET {skillServerURL}/skills/{nome}` e o PLC executa a skill. A sequência corre em paralelo do lado virtual, e os `wait_until` exigem que real e simulado concordem, encaixando a peça se for preciso.
  - Os passos `call_http_service` só correm em DT.
- **`ShowWarningUI`:** mostra avisos (timeouts e divergências) no painel da UI.

### `AAS/IAASDriver.cs` (220 linhas)
- A interface `IAASDriver` (`WriteActuator`, `ReadSensor`, `ReadSensorFromAAS`) separa o motor de regras do sítio onde estão os pinos. **É a abstração que permite trocar o transporte.**
- **`AASHttpDriver`:**
  - escreve atuadores no controlador local e no AAS (em DT não faz o PUT, porque é só feedback visual);
  - lê sensores da cena ou do estado real.
- **`StaticCoroutineRunner`:** corre corrotinas a partir de classes que não são MonoBehaviour.
- ⚠ `ReadSensorFromAAS` monta o ID do submodelo à mão (`https://acplt.org/Submodels/Pins_<kit>`). É uma convenção fixa no código; se perguntarem por pontos fracos, é um exemplo honesto.

### `AAS/AASArduinoLink.cs` (395 linhas): ligação ao PLC real
- É um singleton com **uma ligação TCP por IP:porto**, cada uma na sua thread (`ReceiveLoop`). Se a ligação cair, volta a tentar a cada 3 s.
- **Protocolo:** linhas JSON `{"Port":"I0_0","Value":0|1}`.
- `ParseAndEnqueue` mete cada evento numa `ConcurrentQueue`, e o `Update` despacha-os na **thread principal** para os subscritores. Assim a rede nunca bloqueia o ciclo do motor de jogo (é este o "2,5 ms de atraso do runtime").
- Guarda o último estado de cada porto (`TryGetLastKnownState`), usado na calibração inicial.

### `AAS/DynamicProduct.cs` (13 linhas)
Marcador sem lógica. Identifica as peças com `DynamicObject = true`, para o snapping e as métricas.

---

## Robôs (caminho URDF, secundário)

### `AASUrdfImporter.cs` (240 linhas)
Lê um URDF descarregado do AAS (`GeometryData`) e cria a hierarquia de links e juntas com as malhas visuais. Devolve a lista de juntas (nome, eixo, tipo).

### `AASVisualJoint.cs` (23 linhas)
Roda uma junta em torno do eixo URDF a partir da rotação inicial (`SetAngle`).

### `AASRobotSync.cs` (207 linhas)
Faz polling de `TelemetryData/LiveJoints` no AAS e suaviza o movimento com `LerpAngle`. Converte radianos para graus segundo `JointUnits` e inverte o sinal, porque o ROS usa mão direita e a Unity mão esquerda. **Aqui a telemetria passa pelo servidor AAS** (polling), ao contrário dos kits, que usam TCP direto.

> Se perguntarem por robôs de 6 eixos: o caminho existe, mas só para visualização (as juntas seguem a telemetria). Não há cinemática no BehaviorMapping. Bate com o slide de generalização.

---

## Avaliação e métricas

### `DTMetrics.cs` (298 linhas): avaliação do modo DT (T1–T8)
- Cria-se sozinho no arranque e grava CSVs brutos em `Metrics_Logs/DT_<data>/`:
  - `telemetry.csv`
  - `commands.csv`
  - `sensor_edges.csv`
  - `snaps.csv` (o erro **antes** da correção)
  - `connection.csv`
  - `consistency.csv` (amostra a 1 Hz de divergências virtual/físico, fps e memória)
  - `events.csv`
  - `run_info.txt`
- Todos os tempos vêm de um único relógio (o do PC), por isso não foi preciso mudar o firmware.
- **Flags:** `-nodtmetrics`, `-nosnap` (corrida T3 sem snapping, que continua a registar o erro) e `-runlabel`.
- **Teclas:** F8 marcador, F9 liga e desliga o snapping, F10 sobreposição do teste de câmara.
- A estatística é calculada offline.

### `PerformanceDataLogger.cs` (199 linhas)
Grava em CSV o fps, o frame time, a RAM (GC e reservada), o modo e o número de peças dinâmicas a intervalos fixos. Pode fechar a aplicação sozinho X segundos depois do arranque (útil para medições em série). F11 grava. Foi usado nos testes de arranque e de escala.

---

## UI e câmara

### `ModeSelectorUI.cs` (77 linhas)
Painel da cena com um texto ("Currently on VC/DT") e um botão que alterna o modo. Chama `OperationModeManager.SetMode`.

### `ModeUIController.cs` (158 linhas): **não está em uso**
Versão antiga da UI de modos, com dois botões gerados por código. A criação automática está comentada e o script não está na cena.

### `RobotCameraManager.cs` (308 linhas)
Câmara livre: botão direito para rodar, botão do meio para deslocar, roda para zoom, WASD e Shift. Tem uma tecla para focar nos ativos. O BaSyxManager adiciona e remove os kits da lista de alvos.

---

## Editor

### `Editor/DTBuild.cs` (21 linhas)
Build por linha de comandos (`BuildWindows` gera `Build/TESE.exe`), usada pelo `run_dt_test.bat` nos testes automáticos.

---

## Ligação aos teus submodelos (para responder depressa)

| Submodelo AAS | Quem o lê | Para quê |
|---|---|---|
| VisualStructure | `AASKitImporter`, `BaSyxManager.SyncKitLoop` | Malhas, transforms, hierarquia, `DynamicObject`; hot-reload |
| VirtualPins | Actuator e SensorController, `AASHttpDriver` | Pinos lógicos, que fazem reset no arranque |
| BehaviorMapping | Actuator e SensorController | Tipo de movimento, eixo, velocidade, limites, volumes de sensor, snap e move-on-state, `RealPortID` |
| ControlLogic | `AASRuleEngine` | Sequências e triggers (o PLC virtual em VC, as skills em DT) |
| AssetInterfacesDescription (o "NetworkEndpoint") | `BaSyxManager.ProcessRobot` | Protocolo, IP, porto e URL de skills |

**Nota:** no código, o endpoint é lido de um submodelo com `idShort = "AssetInterfacesDescription"`, mas só com três propriedades simples (`Protocol`, `EndpointIP`, `EndpointPort`). Não segue a estrutura completa do IDTA 02017. Se perguntarem, diz que o nome já aponta para o AID, mas o conteúdo ainda é simplificado e a migração é trabalho futuro.
