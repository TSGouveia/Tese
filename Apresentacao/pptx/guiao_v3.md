# Guião da apresentação

Cada `[CLIQUE n]` corresponde a um clique: faz aparecer o elemento seguinte do slide.

## Slide 1: Automatic Generation of Simulation-Based Digital Twins from Asset Administration Shells

Bom dia a todos. Sou o Tiago Gouveia e vou apresentar a minha tese, "Automatic Generation of Simulation-Based Digital Twins from Asset Administration Shells": gémeos digitais baseados em simulação, gerados automaticamente a partir de Asset Administration Shells.

À direita está a ideia toda numa imagem: em cima a bancada real, em baixo o gémeo dela. A diferença é que ninguém montou este gémeo à mão. Vou explicar porque é que isso importa e como funciona.

## Slide 2: Production lines are reconfigured more and more often

Começo pelo contexto. As fábricas já não produzem milhões de peças iguais.

**[CLIQUE 1]** Há lotes pequenos e muita personalização.

**[CLIQUE 2]** Por isso as linhas passam a ser modulares: tapetes, estações e robôs entram, saem e mudam de sítio conforme o produto.
O problema é que cada reconfiguração obriga a voltar a comissionar a linha, e isso custa tempo de paragem.

## Slide 3: Only a digital twin exchanges data automatically both ways

Uma forma de reduzir esse custo é testar a mudança primeiro num gémeo digital. Só para alinharmos vocabulário, uso a classificação de Kritzinger.

**[CLIQUE 1]** Um modelo digital é só uma cópia: os dados passam à mão nos dois sentidos.

**[CLIQUE 2]** Uma sombra digital recebe dados da fábrica automaticamente, mas não manda nada de volta.

**[CLIQUE 3]** Só o gémeo digital tem as duas direções automáticas.
Isto permite fazer comissionamento virtual, ou seja, testar a lógica de controlo antes de tocar na máquina, e depois acompanhar a linha real.

## Slide 4: Today, every change to the line means rebuilding the twin by hand

O problema é que hoje construir um destes gémeos é muito trabalho manual, e há três obstáculos.

**[CLIQUE 1]** Primeiro, a geometria: o CAD de fabrico tem parafusos e peças internas, e não traz os eixos de movimento nem a posição dos sensores.

**[CLIQUE 2]** Segundo, a cena: é montada à mão num editor, muitas vezes proprietário, e compilada.

**[CLIQUE 3]** Terceiro, o I/O: a ligação aos pinos do PLC é configurada à mão, de cada vez.

**[CLIQUE 4]** Resultado: cada vez que a linha muda, o gémeo tem de ser refeito. Para uma PME isto simplesmente não compensa.
Naturalmente, outros já tentaram automatizar isto. Vejamos o que existe.

## Slide 5: No existing approach combines all five properties

Esta tabela resume os trabalhos que mais se aproximam do que eu queria fazer, comparados nos cinco critérios que me interessam.
Repare-se que nenhum cumpre todos: uns têm física mas cena compilada, outros têm AAS mas só sinais.

**[CLIQUE 1]** Esta é a linha do meu trabalho, que cumpre os cinco.
Uma nota honesta: há trabalhos mais fortes noutras coisas, por exemplo gerar a cena a partir de CAD e AML, ou co-simulação FMI. Isso está discutido no paper.

## Slide 6: Four gaps remain, and they share one cause

Desta comparação saem quatro lacunas.

**[CLIQUE 1]** Uma: fragmentação. As ferramentas que tratam a geometria e a cinemática ignoram o I/O, e as ferramentas semânticas ignoram o 3D.

**[CLIQUE 2]** Duas: quem usa AAS normalmente converte-o em prefabs do simulador, e a partir daí o AAS deixa de mandar. Perde-se a fonte de verdade.

**[CLIQUE 3]** Três: as cenas continuam a ser compiladas antes de correr. Um ativo novo obriga a reconstruir.

**[CLIQUE 4]** Quatro: o comissionamento virtual e o gémeo ligado à fábrica usam modelos e drivers diferentes.
Repare-se que todas têm a mesma raiz: falta uma descrição única e normalizada de cada ativo, que o simulador use diretamente.

## Slide 7: The AAS already describes each asset, but not its behavior

E essa descrição normalizada já existe: o Asset Administration Shell, o formato padrão da Indústria 4.0 para descrever um ativo.

**[CLIQUE 1]** É uma norma IEC, a 63278, mantida pela IDTA.

**[CLIQUE 2]** Pensem nele como um cartão de identidade digital do ativo, organizado em submodelos, por exemplo dados técnicos e documentação.

**[CLIQUE 3]** Vai num pacote .aasx e é servido por um servidor. Eu uso o Eclipse BaSyx, que é open source. Mostro-o mais à frente, na camada 2.
Normalmente o AAS descreve propriedades. Não descreve como a máquina se mexe nem como se liga ao PLC. E é daí que vem a minha pergunta.

## Slide 8: Research question

A pergunta de investigação é esta.

**[CLIQUE 1]** Será que conseguimos usar a norma da Indústria 4.0, o Asset Administration Shell, para descrever cada máquina uma vez e deixar o gémeo montar-se sozinho, em tempo de execução, sem recompilar nada?
O resto da apresentação é a resposta a esta pergunta.

## Slide 9: Eight requirements define what the approach must do

Antes de desenhar a solução, defini o que ela tem de cumprir. Separo requisitos funcionais, FR, o que o sistema tem de fazer, de não funcionais, NFR, os atributos de qualidade. "Shall" quer dizer obrigatório e "should" recomendado.

**[CLIQUE 1]** Os funcionais: um ativo novo entra sem recompilar, tudo o que é preciso para o simular está num só AAS, a cena é construída a partir do registo e o gémeo mantém-se sincronizado com a máquina, corrigindo o desvio.

**[CLIQUE 2]** Os não funcionais: pouca latência, escalar com o número de ativos, camadas desacopladas, e modelar um ativo sem programar.
No fim volto a esta lista para ver o que foi cumprido.

## Slide 10: Five submodels make one AAS enough to simulate an asset

Para o AAS chegar, acrescentei-lhe o que falta. Cada ativo tem cinco submodelos.

**[CLIQUE 1]** VisualStructure: como é? A mesh 3D e a hierarquia.

**[CLIQUE 2]** BehaviorMapping: como se mexe? Que eixos, até onde, e onde estão os sensores.

**[CLIQUE 3]** VirtualPins: como liga? Os pinos de entrada e saída, com os mesmos nomes do PLC.

**[CLIQUE 4]** ControlLogic: o que faz? Regras simples do tipo "quando este sensor ativa, liga este motor".

**[CLIQUE 5]** NetworkEndpoint: onde está? O IP, a porta e o protocolo do controlador.
Com isto, um único ficheiro chega para simular a máquina. O modelo de dados completo está num slide de backup.

## Slide 11: Three decoupled layers: modeling, storage and runtime

Para pôr isto a funcionar, a arquitetura tem três camadas mais uma opcional.

**[CLIQUE 1]** Camada 0, opcional: se não houver modelo 3D, digitaliza-se e limpa-se em Blender.

**[CLIQUE 2]** Camada 1: uma aplicação sem código onde se descreve o ativo e se gera o AASX.

**[CLIQUE 3]** Camada 2: o BaSyx guarda os pacotes e o registo diz que ativos existem.

**[CLIQUE 4]** Camada 3: o runtime em Unity monta a cena e corre em modo simulação ou ligado ao PLC.
As camadas só falam por ficheiros ou APIs, por isso posso trocar qualquer uma, por exemplo o Unity por outro motor, sem mexer nas outras.

## Slide 12: Open tools, plus a custom modeling app and PLC firmware

Em cada camada usei esta tecnologia, de baixo para cima:

**[CLIQUE 1]** Blender para a geometria.

**[CLIQUE 2]** Uma aplicação própria, sem código, para modelar os ativos.

**[CLIQUE 3]** O BaSyx em Docker para o armazenamento e o registo.

**[CLIQUE 4]** Unity, com física PhysX, para o runtime.

**[CLIQUE 5]** E firmware FreeRTOS no PLC.
Tudo com interfaces abertas e a correr numa única máquina.

## Slide 13: Validation on a seven-module fischertechnik bench

Para validar, usei esta bancada fischertechnik do laboratório. Daqui para a frente vou seguir o caminho de um módulo, desde a peça real até ao gémeo.

**[CLIQUE 1]** É um circuito fechado: a peça circula de A até F e volta a A.

**[CLIQUE 2]** Tem três tapetes lineares, dois rotativos, um de translação e uma estação de punção.

**[CLIQUE 3]** Sensores magnéticos e fins de curso, a 24 volts.

**[CLIQUE 4]** E é controlada por um PLC Industrial Shields M-DUINO 57R+.

## Slide 14: L0: a real conveyor becomes a simulation-ready mesh

Primeiro passo, na camada 0, com um dos tapetes da bancada.

**[CLIQUE 1]** Simplifica-se a geometria em Blender.

**[CLIQUE 2]** Separam-se as peças móveis, com o pivot no eixo real.

**[CLIQUE 3]** E colocam-se volumes invisíveis exatamente onde estão os sensores físicos.

## Slide 15: L1: the conveyor is described without writing code

Na camada 1, o tapete é descrito na aplicação sem código.

**[CLIQUE 1]** O engenheiro dá identidade ao ativo, a posição e o endereço de rede.

**[CLIQUE 2]** Liga os pinos de sensor aos volumes de deteção e os pinos de atuador aos mecanismos.

**[CLIQUE 3]** E escreve as regras num editor visual.

**[CLIQUE 4]** No fim exporta o AASX e publica-o no BaSyx. Não há uma linha de código.

## Slide 16: L2: the AAS is published to Eclipse BaSyx

Segundo passo: o tapete é descrito numa aplicação sem código, a camada 1, que está nos slides de backup, e o AAS resultante é publicado no BaSyx, a camada 2.

**[CLIQUE 1]** O repositório guarda o pacote e serve os submodelos pela API REST normalizada.

**[CLIQUE 2]** O registo diz que ativos existem. É a ele que o runtime pergunta ao arrancar.

**[CLIQUE 3]** E qualquer cliente compatível com AAS consegue ver e editar o ativo, como esta interface web do BaSyx.

## Slide 17: L3: the runtime builds the scene from the registry in under 3 s

Terceiro passo: com o AAS de cada módulo publicado, o runtime arranca e esta é a cena que gera.

**[CLIQUE 1]** Ninguém a montou no editor: o runtime pediu os ativos ao BaSyx e construiu-a em menos de três segundos.

## Slide 18: Demonstration

Agora vou mostrar isto a acontecer.
Tenho a cena com a bancada a correr. Vou publicar um módulo novo a partir da aplicação de modelação...
e aparece na cena, sem recompilar.
Depois ligo ao PLC e vemos a peça a andar na bancada e no gémeo ao mesmo tempo.

SE A DEMO FALHAR: pôr a correr o vídeo à direita (clicar nele), sem pedir desculpa duas vezes.

## Slide 19: Three tests, three questions

Para avaliar o sistema fiz três testes, cada um a responder a uma pergunta.

**[CLIQUE 1]** Primeiro: a cena monta-se de forma fiável? Cem arranques a frio.

**[CLIQUE 2]** Segundo: o gémeo fica sincronizado com a bancada real? Duas horas ligado ao PLC.

**[CLIQUE 3]** Terceiro: até onde escala? Layouts gerados de 5 a 1000 módulos.

## Slide 20: Test 1, Reliability: the scene builds in 2.8 s

Teste 1, fiabilidade: fiz cem arranques a frio da bancada.

**[CLIQUE 1]** Demora 2,79 segundos a construir a cena, com um desvio de apenas 4 centésimas, por isso é muito previsível.

**[CLIQUE 2]** Depois corre a quase 500 FPS.

**[CLIQUE 3]** E mesmo o 1% de piores frames fica muito acima dos 60.

**[CLIQUE 4]** O gráfico mostra a evolução ao longo das corridas: estável.

## Slide 21: Test 2, Sync: 888 transfers, no failures

Teste 2, sincronização, e o teste mais importante: duas horas ligado à bancada real, sem ninguém tocar.

**[CLIQUE 1]** 888 transferências de peça, zero falhas.

**[CLIQUE 2]** Zero desconexões TCP.

**[CLIQUE 3]** O runtime só acrescenta 2,5 milissegundos, e 6,4 no percentil 99.

**[CLIQUE 4]** O gráfico mostra o desfasamento entre o evento real e o virtual. Os fins de curso estão alinhados a menos de 110 ms. Nos sensores de peça há mais desvio, porque a física do Unity não é igual à realidade. É aí que entra o snapping, que corrige a posição da peça quando o sensor real dispara.

## Slide 22: Test 3, Scale: real time up to 250 modules

Teste 3, escalabilidade: até onde escala? Para isso gerei layouts de 5 a 1000 módulos, cada um com o seu AASX completo.

**[CLIQUE 1]** O tempo de arranque: até 250 módulos, que já é uma fábrica grande, arranca em 20 segundos. O custo por módulo até desce, porque o custo fixo do motor se dilui.

**[CLIQUE 2]** Os FPS: a 250 módulos ainda corre a 254 FPS. A partir de 500 degrada, e com 1000 deixa de ser tempo real.
Conclusão: tempo real estável até 250 módulos.

## Slide 23: Seven of the eight requirements are fully met

Juntando os três resultados com a demonstração, verifico os requisitos que apresentei no início.

**[CLIQUE 1]** Os funcionais: novos ativos sem recompilar, tudo num só AAS, cena procedural, e sincronização com correção de drift. Todos cumpridos.

**[CLIQUE 2]** Os não funcionais: baixa latência e camadas desacopladas, cumpridos. A escala está garantida até 250 módulos.

**[CLIQUE 3]** E o "sem programar" é parcial: só foi demonstrado por mim, não testado com utilizadores.

## Slide 24: Validated on one bench, with four limitations

Há limitações, e prefiro ser eu a dizê-las.

**[CLIQUE 1]** Não fiz estudo de usabilidade: o "sem código" não foi validado com utilizadores reais.

**[CLIQUE 2]** Só testei numa bancada, com um PLC e um protocolo TCP próprio.

**[CLIQUE 3]** Durante cerca de 13% do tempo há algum pino desalinhado, quase sempre por instantes, por causa das diferenças entre a física simulada e a real.

**[CLIQUE 4]** E acima de 250 módulos o arranque cresce mais do que linearmente.

## Slide 25: Conclusions

Volto então à pergunta do início.

**[CLIQUE 1]** A principal conclusão é que, para módulos de corpo rígido, como tapetes e estações, um AAS por ativo chega para montar o gémeo em tempo de execução e mantê-lo sincronizado com o PLC, sem recompilar.

**[CLIQUE 2]** O que este trabalho acrescenta: o gémeo executa diretamente o que está no AAS, a cena monta-se a partir do registo e o mesmo modelo serve para comissionamento virtual e para o gémeo ligado à fábrica. Este trabalho foi também submetido como artigo ao IEEE Open Journal of the Industrial Electronics Society.

**[CLIQUE 3]** Como trabalho futuro: OPC UA e outros PLCs, um estudo de usabilidade, ativos mais complexos como robôs, e um arranque incremental ou paralelo.

## Slide 26: Thank you

Obrigado. Fico disponível para perguntas.

Perguntas prováveis (ver backup e preparacao_defesa.txt):
- Porquê Unity e não Isaac Sim ou Gazebo?
- Porquê não OPC UA?
- Como se compara com Siemens NX MCD / Process Simulate?
- O que acontece se o BaSyx cair durante a execução?
- Porque não usar os templates IDTA (02026, AID)? Ver slide de backup.

## Slide 27: Backup slides

Índice dos slides de backup. Cada linha é um link: clicar salta diretamente para o slide.
Para voltar aqui, escrever 27 e Enter durante a apresentação.

## Slide 28: My submodels vs. existing IDTA templates

Slide de backup, só se perguntarem pelos templates IDTA.
O meu esquema antecede ou complementa estes templates. O que já está coberto, o 3D pelo 02026, a rede pelo AID e AIMC e a identidade pelo Nameplate, pode ser migrado.
O que falta propor à IDTA é a cinemática, os volumes de sensor e a lógica.

## Slide 29: Why Unity?

Porquê Unity? Três razões práticas.
Primeiro, permite carregar meshes e criar objetos em runtime, sem passar pelo editor. É isso que torna a montagem procedural possível.
Segundo, traz PhysX, que chega para corpos rígidos e contactos, que é o que os tapetes precisam.
Terceiro, é gratuito para investigação e corre num portátil normal, o que importa para PMEs.
O Isaac Sim é muito mais pesado e exige GPU NVIDIA RTX. O Gazebo está pensado para robótica com ROS. As ferramentas comerciais (NX MCD, Process Simulate, Visual Components, FACTORY I/O) têm licença e montam a cena no editor.
E como as camadas estão desacopladas, o Unity é substituível: só a camada 3 mudaria.

## Slide 30: Why a custom TCP link, not OPC UA?

Porquê TCP próprio e não OPC UA?
O PLC é um ATmega2560 com um W5500: tem 8 KB de RAM. Um servidor OPC UA completo não cabe aí.
O firmware usa FreeRTOS para separar tarefas: rede, leitura de I/O e execução de skills, com tempos previsíveis.
O protocolo é mínimo: os comandos de atuação vão por um endpoint HTTP REST no PLC, e a telemetria dos sensores vem num stream TCP de baixa latência.
OPC UA e o AID (IDTA 02017) são o passo seguinte: o NetworkEndpoint já guarda o protocolo, por isso trocar o transporte não muda o resto da arquitetura.

## Slide 31: Twin or shadow? And who wins a disagreement?

É mesmo um gémeo ou só uma sombra?
É bidirecional: o gémeo pede skills ao PLC (1036 pedidos no teste de 2 horas) e recebe a telemetria. O PLC continua a ser o executor final, por segurança.
Quem ganha quando discordam? Hoje o físico, através do snapping. Não há arbitragem formal, e isso está assumido como limitação antes de usar em equipamento com risco.
Em modo DT a lógica corre no PLC. Em modo VC a ControlLogic corre localmente, no rule engine, a cada 100 ms.

## Slide 32: Snapping, step by step

Como funciona o snapping, passo a passo.
Um: a peça virtual anda pela física do Unity, que não é exatamente igual à real.
Dois: o sensor real dispara e o PLC envia a transição.
Três: se a peça virtual ainda não chegou, ou já passou, salta para a posição do sensor.
Quatro: a correção é registada. A mediana foi 15% do comprimento de um tapete.
Os fins de curso, que são acionados por relé, ficam a menos de 110 ms. Os sensores de peça dependem da física e chegam a 322 ms no P95.

## Slide 33: AAS vs. AutomationML vs. OPC UA

Porquê AAS e não AutomationML ou OPC UA?
O AutomationML é um formato de engenharia em ficheiro: ótimo para trocar dados entre ferramentas, mas sem API de runtime nem registo.
O OPC UA trata do transporte e do modelo de informação em tempo real, mas não descreve geometria nem cinemática.
O AAS tem API REST, registo para descoberta e é o padrão da Indústria 4.0.
Não são concorrentes: o AML pode ser fonte na L0/L1 e o OPC UA pode substituir o meu TCP.

## Slide 34: What is new compared with the closest work

O que é novo face aos trabalhos mais próximos?
Alexopoulos e Chowdhury geram a cena a partir de AML e CAD, e o Schaper faz co-simulação FMI. São mais fortes nisso, e eu reconheço-o.
Mas todos traduzem o modelo para o simulador e compilam. Aqui o AAS mantém-se como fonte de verdade em runtime, a montagem é feita em memória e o mesmo modelo serve VC e DT.
Numa frase: um AAS por ativo chega para simular e sincronizar esse ativo, e um runtime monta a cena a partir dele, sem compilar.

## Slide 35: L1: publication sequence

Sequência da camada 1: o utilizador importa o GLB, configura pinos, comportamento e regras, a aplicação valida o esquema, gera o AASX, faz upload para o repositório e regista os endpoints no registo.
A validação apanha erros de esquema, mas não erros de cablagem física.

## Slide 36: Runtime: ingestion sequence

Sequência do runtime: no arranque, pergunta ao registo que ativos existem. Para cada um, uma coroutine resolve os submodelos, põe os pinos num estado seguro, lê a VisualStructure e o endpoint, e descarrega as meshes pelo endpoint /attachment.
Depois instancia nós, colliders e controladores e liga os pinos. Só no fim liga ao PLC, se estiver em modo DT.

## Slide 37: BaSyx deployment, and what if it fails?

Topologia do BaSyx em Docker: repositório de AAS, repositório de submodelos, registos e a UI web, com MongoDB.
E se o BaSyx cair a meio? O runtime continua com o que já carregou, porque a cena está em memória, e a sincronização com o PLC não passa pelo BaSyx. Só não se conseguem adicionar ativos novos até voltar.

## Slide 38: How things were measured

Como foram feitas as medições.
Latência: tudo carimbado no relógio do PC. Por isso os 2,5 ms são o atraso do runtime, entre receber a mensagem e despachá-la. A rede não está isolada. Medir one-way com relógios sincronizados é trabalho futuro.
Zero transições perdidas: comparei a sequência esperada de inputs, dada pelo circuito, com a recebida.
Os 12,7%: fração do tempo em que pelo menos um pino virtual difere do físico. A maioria são transientes curtos, e só 13 duraram 3 s ou mais.
Hardware: ter de cor CPU, GPU, RAM, versão do Unity e do BaSyx.

## Slide 39: Pilot bench: metric distributions

Distribuições das métricas da bancada nas 100 corridas. Mostram que o arranque e o frame time são muito concentrados, sem caudas longas.

## Slide 40: Why does startup become super-linear?

Porque é que a 1000 módulos explode para 417 segundos?
A ingestão avança um passo por frame na main thread. O número de passos cresce com N e cada frame fica mais pesado com a cena, por isso o produto cresce mais do que linearmente. Junta-se o cooking dos colliders, também na main thread.
Soluções: cooking de colliders em threads, DOTS, culling e arranque incremental ou paralelo.
Limitação honesta: os módulos são quase todos iguais, com um punção a cada 5 tapetes. Uma fábrica real seria mais variada.

## Slide 41: Does it generalize?

Funciona noutros casos?
Robô de 6 eixos: ainda não. O BehaviorMapping só tem movimentos simples, lineares e rotativos, sem cadeias cinemáticas. Teria de evoluir, ou ligar-se a um URDF ou ao 02026.
Outros PLCs: basta respeitar o protocolo do NetworkEndpoint. Com OPC UA ou AID seria genérico.
Quem cria o AAS na vida real? Idealmente o fabricante entrega o AASX com a máquina e o integrador só o publica.
Processos contínuos: fora do âmbito, a física de corpos rígidos não os representa. Exigiriam co-simulação FMI, via IDTA 02005.
Segurança: TCP e HTTP sem cifra nem autenticação. Trabalho futuro.

## Slide 42: Known weak points

Os pontos fracos, ditos antes que os apontem.
Uma só bancada, uma peça de cada vez, um PLC.
Sem utilizadores no teste do no-code.
Sem comparação quantitativa com a modelação manual: não sei dizer quanto tempo poupa.
O esquema é próprio, não normalizado. Ver o slide dos templates IDTA.
Se começasse hoje: partia dos templates 02026, 02017 e Nameplate e só criava o que falta, e media a latência one-way desde o início.

## Slide 43: Asset data model

Este é o modelo de dados completo. Não vou entrar em todos os campos.
O importante é ver que os pinos virtuais são o centro: ligam o comportamento à lógica e à rede.
É isso que permite trocar entre simulação e PLC real sem mudar nada no modelo.

## Slide 44: Journal article (submitted)

Artigo submetido ao IEEE Open Journal of the Industrial Electronics Society, com o Nelson Freitas e o André Rocha. Cobre o mesmo trabalho e os mesmos três testes.

## Slide 45: References

Lista completa das referências citadas nos slides, pela ordem em que aparecem. Mesma bibliografia do paper.

