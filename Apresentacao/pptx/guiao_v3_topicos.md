# Guião em tópicos

`[Cn]` = clique n.

## 1. Título
- Agradecer: júri (Prof. João Pedro Oliveira, presidente; Prof. Ricardo Peres, arguente) e orientadores (Prof. André Rocha, Nelson Freitas)
- Tiago Gouveia, título da tese
- Imagens: bancada real vs. digital twin, gerado automaticamente, sem montagem à mão

## 2. Reconfiguração das linhas
- [C1] Mass production → mass customization: lotes pequenos, personalizados
- [C2] Linhas modulares: conveyors, estações, robôs entram/saem/mudam
- [C3] Custo: cada mudança obriga a novo commissioning → paragem + engenharia

## 3. Rebuild manual do twin
- Validar a mudança primeiro num digital twin
- [C1] Kritzinger: dados automáticos nos dois sentidos (sensor data ↑, commands ↓); só um sentido = shadow. Serve VC e acompanhamento
- Hoje é quase tudo manual:
- [C2] CAD: simplificar, acrescentar eixos e sensores
- [C3] Cena montada à mão em editor proprietário + scripts
- [C4] I/O ligado à mão ao PLC, compilar
- [C5] Linha muda → repetir tudo. Para uma PME não compensa

## 4. Tabela do estado da arte
- 5 critérios, trabalhos mais próximos
- [C1] Nenhum cumpre todos (física mas compilado / AAS mas só sinais)
- [C2] O meu trabalho cumpre os cinco

## 5. Trabalhos mais próximos
- [C1] Alexopoulos: CAD + AutomationML (XML de engenharia) → cena, sync via middleware; mas AML traduzido e app compilada
- [C2] Schaper: AAS + AML → modelos FMI (FMU = caixa fechada); só VC offline
- [C3] Chowdhury: cinemática do CAD → motor de jogo; scripts de editor, offline
- Admitir: em CAD/AML e FMI são mais fortes
- Diferença: AAS = fonte de verdade em runtime, cena em memória sem compilar, mesmo modelo para VC e DT

## 6. Quatro lacunas
- [C1] Fragmentação: 3D ignora I/O, semântica ignora 3D
- [C2] AAS convertido em prefabs → perde-se a fonte de verdade
- [C3] Cenas compiladas → ativo novo = rebuild
- [C4] VC e DT com modelos/drivers diferentes
- Raiz comum: falta descrição única e normalizada que o simulador use diretamente

## 7. AAS
- IEC 63278, IDTA; shell à volta do ativo, dados em submodelos
- [C1] Templates comuns: nameplate, dados técnicos, documentação
- [C2] Para simular falta: 3D, movimento, ligação ao PLC, lógica, rede
- [C3] 02026 = 3D sem eixos/sensores; 02005 = FMUs fechadas; AID = comunicação sem ligação ao 3D; cinemática e lógica sem template
- Ingredientes soltos → pergunta

## 8. Pergunta de investigação
- [C1] Usar o AAS para descrever cada máquina uma vez e o DT montar-se sozinho em runtime, sem recompilar?
- Resto da apresentação = resposta

## 9. Requisitos
- Metodologia Alemão et al. 2022; FR vs NFR; shall = obrigatório, should = recomendado
- [C1] FR: sem recompilar, tudo num AAS, cena a partir do registo, sync com correção de drift
- [C2] NFR: baixa latência, escala, camadas desacopladas, sem programar
- Volto a esta lista no fim

## 10. Cinco submodelos
- [C1] VisualStructure: mesh + hierarquia
- BehaviorMapping: eixos, limites, sensores
- VirtualPins: I/O com nomes do PLC
- ControlLogic: regras "sensor → motor"
- NetworkEndpoint: IP, porta, protocolo
- Um ficheiro chega; modelo completo em backup

## 11. Arquitetura
- [C1] L0 (opcional): digitalizar/limpar em Blender
- [C2] L1: app no-code → AASX (zip com submodelos + 3D)
- [C3] L2: Eclipse BaSyx (repositório + registo)
- [C4] L3: runtime Unity, modo simulação ou PLC
- Só ficheiros/APIs entre camadas → qualquer uma é substituível

## 12. Tecnologias
- [C1] Blender · [C2] app própria · [C3] BaSyx em Docker · [C4] Unity + PhysX · [C5] firmware próprio em FreeRTOS
- Interfaces abertas, uma máquina

## 13. Bancada fischertechnik
- Seguir um módulo da peça real ao DT
- [C1] Circuito fechado A→F→A
- [C2] 3 tapetes lineares, 2 rotativos, 1 translação, 1 punção
- [C3] Sensores magnéticos + fins de curso, 24 V
- [C4] PLC Industrial Shields M-DUINO 57R+

## 14. L0
- [C1] Simplificar geometria · [C2] separar móveis, pivot no eixo real · [C3] volumes invisíveis nos sensores

## 15. L1
- [C1] Identidade, posição, endereço de rede
- [C2] Pinos de sensor → volumes; pinos de atuador → mecanismos
- [C3] Regras no editor visual, exportar e publicar. Zero código

## 16. L2
- [C1] Repository: pacote + REST API normalizada
- [C2] Registry: que ativos existem e onde; runtime pergunta no arranque
- [C3] Standard → qualquer cliente AAS edita (ex.: UI web BaSyx)

## 17. L3
- Cena gerada pelo runtime a partir do BaSyx, < 3 s, ninguém a montou

## 18. Demo
- Modelar ativo + lógica, publicar AAS
- Arrancar runtime: cena do registo, estado inicial
- Alterar AAS a correr → muda sem recompilar
- Ciclo completo com PLC; recuperação de erro
- **Se falhar:** clicar → vídeo, narrar. Não pedir desculpa duas vezes

## 19. Três testes
- [C1] Fiabilidade: 100 arranques a frio · Sync: 2 h com PLC · Escala: 5–1000 módulos

## 20. Teste 1: fiabilidade
- [C1] 2,79 s ± 0,04; ~500 FPS; 1% piores ≫ 60
- [C2] Gráfico: estável

## 21. Teste 2: sincronização (o mais importante)
- 2 h na bancada real, sem intervenção
- [C1] 888 transferências, 0 falhas, 0 desconexões; runtime +2,5 ms (P99 6,4 ms)
- [C2] Fins de curso < 110 ms; sensores de peça mais desvio (física Unity) → snapping corrige

## 22. Teste 3: escala
- [C1] 250 módulos arranca em 20 s; custo por módulo desce
- [C2] 250 módulos: 254 FPS; degrada a 500; 1000 já não é tempo real
- Tempo real estável até 250

## 23. Requisitos cumpridos
- [C1] FR todos cumpridos (drift = desvio virtual/real)
- [C2] Latência e desacoplamento ok; escala até 250; "sem programar" parcial (só eu testei)

## 24. Limitações
- [C1] Sem estudo de usabilidade
- Uma bancada, um PLC, TCP próprio
- > 250 módulos: arranque super-linear

## 25. Conclusões
- [C1] Um AAS por ativo chega para o DT se montar sozinho e sincronizar (corpo rígido)
- [C2] Contributos: DT direto do AAS, cena do registo, mesmo modelo VC + DT; artigo submetido IEEE OJIES
- [C3] Futuro: OPC UA/outros PLCs, usabilidade, robôs, arranque incremental/paralelo

## 26. Obrigado
- Agradecer júri e orientadores; disponível para perguntas
- Prováveis: Unity vs Isaac/Gazebo; OPC UA; NX MCD/Process Simulate; BaSyx cair; templates IDTA

---

## Backup (só se perguntarem)

**27. Índice** — links; voltar com "27" + Enter

**28. Templates IDTA**
- Antecede/complementa; 3D (02026), rede (AID/AIMC), identidade (Nameplate) migráveis
- Falta propor: cinemática, volumes de sensor, lógica

**29. Porquê Unity**
- Meshes/objetos em runtime; PhysX chega para corpos rígidos; grátis, corre em portátil
- Isaac: pesado, RTX · Gazebo: ROS/robótica · comerciais: licença + cena no editor
- Substituível (só L3 muda)

**30. Porquê TCP e não OPC UA**
- ATmega2560 + W5500, 8 KB RAM: OPC UA não cabe
- FreeRTOS: tarefas rede / I/O / skills
- Comandos via HTTP REST, telemetria via stream TCP
- OPC UA/AID é o próximo passo; NetworkEndpoint já guarda o protocolo

**31. Twin ou shadow?**
- Bidirecional: 1036 pedidos de skills em 2 h; PLC é executor final
- Discordância: ganha o físico (snapping); sem arbitragem formal (limitação)
- DT: lógica no PLC · VC: ControlLogic local a cada 100 ms

**32. Snapping**
- Física move peça → sensor real dispara → peça salta para o sensor → registado (mediana 15% de um tapete)
- Fins de curso < 110 ms; sensores de peça até 322 ms P95

**33. AAS vs AML vs OPC UA**
- AML: ficheiro, sem API runtime nem registo
- OPC UA: transporte/info, sem geometria/cinemática
- AAS: REST + registo + padrão I4.0. Complementares

**34. Model / shadow / twin** — manual ↔ manual; auto → manual; auto ↔ auto. O meu é twin

**35. Sequência L1** — GLB → pinos/comportamento/regras → validar → AASX → upload → registar. Valida esquema, não cablagem

**36. Sequência runtime** — registo → coroutine por ativo: submodelos, pinos seguros, VisualStructure, endpoint, meshes via /attachment → nós, colliders, controladores → PLC (modo DT)

**37. BaSyx cai?** — Docker + MongoDB; cena em memória continua, sync PLC não passa pelo BaSyx; só não entram ativos novos

**38. Medições**
- Relógio do PC: 2,5 ms = atraso do runtime; one-way é futuro
- 0 perdas: sequência esperada vs recebida
- 12,7%: tempo com ≥1 pino diferente; maioria transientes, 13 ≥ 3 s
- Saber de cor: CPU, GPU, RAM, versões Unity/BaSyx

**39. Distribuições** — arranque e frame time concentrados, sem caudas

**40. Arranque super-linear (417 s a 1000)**
- Um passo por frame na main thread × frames mais pesados + cooking de colliders
- Soluções: threads, DOTS, culling, incremental/paralelo
- Módulos quase iguais (punção a cada 5)

**41. Generaliza?**
- Robô 6 eixos: não ainda (sem cadeias cinemáticas; URDF/02026)
- Outros PLCs: respeitar protocolo; OPC UA/AID genérico
- AAS vem do fabricante idealmente
- Processos contínuos: fora; FMI via 02005
- Segurança: sem cifra/autenticação

**42. Pontos fracos**
- Uma bancada, uma peça, um PLC; sem utilizadores; sem comparação com modelação manual; esquema próprio
- Hoje: partir de 02026/02017/Nameplate; medir one-way desde início

**43. Modelo de dados** — pinos virtuais no centro: ligam comportamento, lógica e rede → trocar sim/PLC sem mudar o modelo

**44. Artigo** — IEEE OJIES, com Nelson Freitas e André Rocha, mesmos 3 testes

**45. Referências** — ordem de aparição, mesma bibliografia do paper
