// Gera apresentacao.pptx + guiao.md
// Animações: qualquer objeto com objectName "aN-..." aparece no clique N (ver animate.py)
const pptxgen = require("pptxgenjs");
const React = require("react");
const RDS = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const fs = require("fs");
const path = require("path");

const FIG = path.join(__dirname, "../../Paper/figures/");
const IMG = path.join(__dirname, "img/");

// ---------- paleta ----------
const NAVY = "0E1A2B", SLATE = "2B3A55", ORANGE = "F28C28", CYAN = "1FA3B5",
  CARD = "EEF2F6", GRAY = "6B7785", WHITE = "FFFFFF", LIGHT = "C9D6E6";
const HF = "Calibri", BF = "Calibri";
const W = 13.333, H = 7.5;

async function icon(Comp, color, size = 256) {
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: "#" + color, size }));
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

const script = []; // [titulo, notas]

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.title = "Procedural Digital Twins from Asset Administration Shells";
  pres.author = "Tiago Gouveia";
  pres.theme = { headFontFace: HF, bodyFontFace: BF };

  pres.defineSlideMaster({
    title: "CONTENT", background: { color: WHITE },
    objects: [],
    slideNumber: { x: 12.4, y: 6.95, w: 0.6, h: 0.3, fontSize: 10, color: GRAY, fontFace: BF, align: "right" },
  });
  pres.defineSlideMaster({ title: "DARK", background: { color: NAVY }, objects: [] });

  const DIM = {};
  for (const dir of [FIG, IMG]) for (const f of fs.readdirSync(dir)) if (/\.(png|jpe?g)$/i.test(f)) {
    const m = await sharp(path.join(dir, f)).metadata(); DIM[path.resolve(dir, f)] = { w: m.width, h: m.height };
  }
  let n = 0;
  const ICON = {};
  for (const [k, c, col] of [
    ["industry", fa.FaIndustry, WHITE], ["random", fa.FaRandom, WHITE], ["redo", fa.FaRedo, WHITE],
    ["cube", fa.FaCube, WHITE], ["project", fa.FaProjectDiagram, WHITE], ["plug", fa.FaPlug, WHITE],
    ["puzzle", fa.FaPuzzlePiece, WHITE], ["unlink", fa.FaUnlink, WHITE], ["hammer", fa.FaHammer, WHITE],
    ["clone", fa.FaClone, WHITE], ["eye", fa.FaEye, WHITE], ["arrows", fa.FaArrowsAlt, WHITE],
    ["microchip", fa.FaMicrochip, WHITE], ["code", fa.FaCodeBranch, WHITE], ["network", fa.FaNetworkWired, WHITE],
    ["pen", fa.FaPenFancy, WHITE], ["server", fa.FaServer, WHITE], ["play", fa.FaPlayCircle, WHITE],
    ["sync", fa.FaSyncAlt, WHITE], ["users", fa.FaUsers, WHITE], ["robot", fa.FaRobot, WHITE],
    ["bolt", fa.FaBolt, WHITE], ["chart", fa.FaChartLine, WHITE], ["check", fa.FaCheck, WHITE],
    ["half", fa.FaAdjust, WHITE], ["clock", fa.FaClock, WHITE],
  ]) ICON[k] = await icon(c, col);

  // ---------- helpers ----------
  function slide(section, title, notes, dark = false) {
    const s = pres.addSlide({ masterName: dark ? "DARK" : "CONTENT" });
    n++;
    if (title) {
      if (section) s.addText(section.toUpperCase(), { x: 0.6, y: 0.35, w: 8, h: 0.3, fontSize: 11, bold: true,
        color: ORANGE, charSpacing: 2, margin: 0, isTextBox: true, objectName: "section" });
      s.addText(title, { x: 0.6, y: 0.62, w: 12.1, h: 0.75, fontSize: 32, bold: true, fontFace: HF,
        color: dark ? WHITE : NAVY, margin: 0, isTextBox: true, objectName: "title" });
    }
    s.addNotes(notes);
    script.push([title || "(sem título)", notes]);
    return s;
  }
  function iconCircle(s, key, x, y, d, color, anim) {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color }, line: { color, width: 0 }, objectName: anim + "-circ" });
    const p = d * 0.25;
    s.addImage({ data: ICON[key], x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p, objectName: anim + "-icon" });
  }
  function card(s, x, y, w, h, anim, fill = CARD) {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill },
      line: { color: fill, width: 0 }, objectName: anim + "-card" });
  }
  function txt(s, text, o) {
    s.addText(text, Object.assign({ fontFace: BF, color: NAVY, margin: 0, isTextBox: true, valign: "top" }, o));
  }
  // encaixa a imagem na caixa mantendo a proporção (centrada)
  function img(s, file, x, y, w, h, anim) {
    const d = DIM[path.resolve(file)];
    if (!d) throw new Error("sem dimensões: " + file);
    const r = Math.min(w / d.w, h / d.h), iw = d.w * r, ih = d.h * r;
    s.addImage({ path: file, x: x + (w - iw) / 2, y: y + (h - ih) / 2, w: iw, h: ih, objectName: anim + "-img" });
  }
  function bigStat(s, value, label, x, y, w, anim, color = CYAN) {
    txt(s, value, { x, y, w, h: 0.9, fontSize: 48, bold: true, color, objectName: anim + "-val" });
    txt(s, label, { x, y: y + 0.88, w, h: 0.5, fontSize: 15, color: GRAY, objectName: anim + "-lbl" });
  }
  function arrow(s, x1, y1, x2, y2, anim, color = SLATE) {
    s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001,
      h: Math.abs(y2 - y1) || 0.001, flipV: y2 < y1, line: { color, width: 2.5, endArrowType: "triangle" },
      objectName: anim + "-arrow" });
  }

  // =================== 1. TÍTULO ===================
  {
    const s = slide(null, null,
`Bom dia a todos. Sou o Tiago Gouveia e vou apresentar o meu trabalho: gémeos digitais gerados automaticamente a partir de Asset Administration Shells.

À direita está a ideia toda numa imagem: em cima a bancada real, em baixo o gémeo dela. A diferença é que ninguém montou este gémeo à mão.`, true);
    txt(s, "MSc THESIS", { x: 0.7, y: 1.5, w: 6, h: 0.35, fontSize: 13, bold: true, color: ORANGE, charSpacing: 3 });
    txt(s, "Procedural Digital Twins from Asset Administration Shells", { x: 0.7, y: 1.95, w: 6.4, h: 2.2,
      fontSize: 40, bold: true, color: WHITE, fontFace: HF });
    txt(s, "Tiago Gouveia", { x: 0.7, y: 4.6, w: 6, h: 0.45, fontSize: 22, bold: true, color: WHITE });
    txt(s, "Supervisors: Nelson Freitas, André Dionísio Rocha", { x: 0.7, y: 5.1, w: 6.4, h: 0.4, fontSize: 15, color: LIGHT });
    s.addImage({ path: FIG + "fms_pilot_bench.jpg", x: 7.7, y: 0.6, w: 3.3, h: 3.3, rounding: false });
    s.addImage({ path: FIG + "5-unity_annotated.png", x: 8.6, y: 3.3, w: 4.2, h: 2.8 });
    txt(s, "physical", { x: 7.7, y: 3.95, w: 1, h: 0.3, fontSize: 11, color: LIGHT, italic: true });
    txt(s, "generated twin", { x: 8.6, y: 6.15, w: 4.2, h: 0.3, fontSize: 11, color: LIGHT, italic: true, align: "right" });
  }

  // =================== 2. AGENDA ===================
  {
    const s = slide(null, "Outline",
`Vou seguir esta ordem: primeiro o problema, depois o que já existe, a proposta, a implementação com uma pequena demonstração, os resultados e, por fim, as limitações e o trabalho futuro.`);
    const items = ["The problem", "State of the art", "Proposal", "Implementation & demo", "Results", "Conclusions"];
    items.forEach((t, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const x = 0.6 + col * 4.1, y = 1.9 + row * 2.3;
      card(s, x, y, 3.8, 1.9, "x");
      txt(s, String(i + 1).padStart(2, "0"), { x: x + 0.3, y: y + 0.25, w: 1.5, h: 0.8, fontSize: 40, bold: true, color: ORANGE });
      txt(s, t, { x: x + 0.3, y: y + 1.1, w: 3.3, h: 0.5, fontSize: 20, bold: true });
    });
  }

  // =================== 3. FÁBRICAS ===================
  {
    const s = slide("1 · The problem", "Factories change faster than ever",
`As fábricas já não produzem milhões de peças iguais.
[CLIQUE 1] Há lotes pequenos e muita personalização.
[CLIQUE 2] Por isso as linhas passam a ser modulares: tapetes, estações e robôs entram, saem e mudam de sítio conforme o produto.
[CLIQUE 3] O problema é que cada reconfiguração obriga a voltar a comissionar a linha, e isso custa tempo de paragem.`);
    const C = [["industry", "Small batches,\nhigh variety", "Mass customization replaces mass production"],
      ["random", "Reconfigurable lines", "Modules are added, removed and moved"],
      ["redo", "Every change =\nre-commissioning", "Downtime and engineering effort, again"]];
    C.forEach(([ic, h, d], i) => {
      const x = 0.6 + i * 4.1, a = "a" + (i + 1);
      card(s, x, 1.9, 3.8, 4.3, a);
      iconCircle(s, ic, x + 0.35, 2.25, 1.0, i == 2 ? ORANGE : SLATE, a);
      txt(s, h, { x: x + 0.35, y: 3.5, w: 3.2, h: 1.1, fontSize: 22, bold: true, objectName: a + "-h" });
      txt(s, d, { x: x + 0.35, y: 4.7, w: 3.2, h: 1.0, fontSize: 15, color: GRAY, objectName: a + "-d" });
    });
  }

  // =================== 4. DT DEFINIÇÃO ===================
  {
    const s = slide("1 · The problem", "Digital twin: what it is, and what it is not",
`Só para alinharmos vocabulário, segundo Kritzinger.
[CLIQUE 1] Um modelo digital é só uma cópia: os dados passam à mão nos dois sentidos.
[CLIQUE 2] Uma sombra digital recebe dados da fábrica automaticamente, mas não manda nada de volta.
[CLIQUE 3] Só o gémeo digital tem as duas direções automáticas.
[CLIQUE 4] Isto permite fazer comissionamento virtual, ou seja, testar a lógica de controlo antes de tocar na máquina, e depois acompanhar a linha real.`);
    const R = [["Digital Model", "manual", "manual", GRAY], ["Digital Shadow", "automatic", "manual", SLATE], ["Digital Twin", "automatic", "automatic", CYAN]];
    R.forEach(([name, fw, bw, col], i) => {
      const y = 1.75 + i * 1.45, a = "a" + (i + 1);
      txt(s, name, { x: 0.6, y: y + 0.3, w: 3, h: 0.5, fontSize: 22, bold: true, color: col, objectName: a + "-n" });
      card(s, 3.8, y, 2.2, 1.1, a, CARD);
      txt(s, "Physical", { x: 3.8, y: y + 0.3, w: 2.2, h: 0.5, fontSize: 17, bold: true, align: "center", objectName: a + "-p" });
      card(s, 9.2, y, 2.2, 1.1, a, col == GRAY ? CARD : col);
      txt(s, "Virtual", { x: 9.2, y: y + 0.3, w: 2.2, h: 0.5, fontSize: 17, bold: true, align: "center", color: col == GRAY ? NAVY : WHITE, objectName: a + "-v" });
      arrow(s, 6.15, y + 0.35, 9.05, y + 0.35, a, fw == "automatic" ? CYAN : GRAY);
      arrow(s, 9.05, y + 0.78, 6.15, y + 0.78, a, bw == "automatic" ? CYAN : GRAY);
      txt(s, fw, { x: 6.2, y: y + 0.0, w: 2.8, h: 0.3, fontSize: 12, color: GRAY, align: "center", objectName: a + "-fw" });
      txt(s, bw, { x: 6.2, y: y + 0.85, w: 2.8, h: 0.3, fontSize: 12, color: GRAY, align: "center", objectName: a + "-bw" });
    });
    txt(s, "Enables Virtual Commissioning (VC), monitoring and control-logic validation", { x: 0.6, y: 6.25, w: 12, h: 0.45,
      fontSize: 17, italic: true, color: ORANGE, objectName: "a4-use" });
  }

  // =================== 5. MANUAL ===================
  {
    const s = slide("1 · The problem", "Today, building a twin is manual work",
`Hoje, fazer um destes gémeos é muito trabalho manual, e há três obstáculos.
[CLIQUE 1] Primeiro, a geometria: o CAD de fabrico tem parafusos e peças internas, e não traz os eixos de movimento nem a posição dos sensores.
[CLIQUE 2] Segundo, a cena: é montada à mão num editor, muitas vezes proprietário, e compilada.
[CLIQUE 3] Terceiro, o I/O: a ligação aos pinos do PLC é configurada à mão, de cada vez.
[CLIQUE 4] Resultado: cada vez que a linha muda, o gémeo tem de ser refeito. Para uma PME isto simplesmente não compensa.`);
    const C = [["cube", "Geometry", "Manufacturing CAD is not simulation-ready: no axes, pivots or sensors"],
      ["hammer", "Scene", "Assembled by hand in a (proprietary) editor, then compiled"],
      ["plug", "I/O", "Mapping to the PLC is redone after every change"]];
    C.forEach(([ic, h, d], i) => {
      const y = 1.7 + i * 1.3, a = "a" + (i + 1);
      iconCircle(s, ic, 0.6, y, 0.95, SLATE, a);
      txt(s, h, { x: 1.85, y: y + 0.02, w: 6, h: 0.45, fontSize: 22, bold: true, objectName: a + "-h" });
      txt(s, d, { x: 1.85, y: y + 0.48, w: 10.5, h: 0.45, fontSize: 16, color: GRAY, objectName: a + "-d" });
    });
    card(s, 0.6, 5.75, 12.1, 0.95, "a4", NAVY);
    txt(s, "Change the line  →  rebuild the twin", { x: 0.9, y: 5.95, w: 11.5, h: 0.6, fontSize: 24, bold: true, color: ORANGE, objectName: "a4-t" });
  }

  // =================== 6. RQ ===================
  {
    const s = slide(null, null,
`Daí a pergunta de investigação.
[CLIQUE 1] Será que conseguimos usar a norma da Indústria 4.0, o Asset Administration Shell, para descrever cada máquina uma vez e deixar o gémeo montar-se sozinho, em tempo de execução, sem recompilar nada?`, true);
    txt(s, "RESEARCH QUESTION", { x: 1.2, y: 1.5, w: 11, h: 0.4, fontSize: 14, bold: true, color: ORANGE, charSpacing: 3 });
    s.addText([
      { text: "How can standardized " }, { text: "Asset Administration Shells", options: { color: CYAN, bold: true } },
      { text: " be used to procedurally assemble and synchronize interactive, simulation-based Digital Twins " },
      { text: "at runtime", options: { color: CYAN, bold: true } }, { text: "?" }],
      { x: 1.2, y: 2.2, w: 10.9, h: 3.4, fontSize: 34, color: WHITE, fontFace: HF, margin: 0, isTextBox: true, valign: "top", objectName: "a1-rq" });
  }

  // =================== 7. AAS ===================
  {
    const s = slide("1 · The problem", "Asset Administration Shell (AAS)",
`O AAS é o formato padrão da Indústria 4.0 para descrever um ativo.
[CLIQUE 1] É uma norma IEC, a 63278, mantida pela IDTA.
[CLIQUE 2] Pensem nele como um cartão de identidade digital do ativo, organizado em submodelos, por exemplo dados técnicos e documentação.
[CLIQUE 3] Vai num pacote .aasx e é servido por um servidor. Eu uso o Eclipse BaSyx, que é open source; à direita está a interface dele.
Normalmente o AAS descreve propriedades. A minha ideia é que também descreva como a máquina se mexe e se liga.`);
    const B = [["IEC 63278 standard", "RAMI 4.0 · maintained by IDTA"],
      ["Digital ID card of an asset", "Organized in submodels"],
      ["Packaged as .aasx", "Served by Eclipse BaSyx (open source)"]];
    B.forEach(([h, d], i) => {
      const y = 1.8 + i * 1.55, a = "a" + (i + 1);
      txt(s, String(i + 1), { x: 0.6, y, w: 0.6, h: 0.8, fontSize: 36, bold: true, color: ORANGE, objectName: a + "-n" });
      txt(s, h, { x: 1.3, y: y + 0.05, w: 5.5, h: 0.45, fontSize: 22, bold: true, objectName: a + "-h" });
      txt(s, d, { x: 1.3, y: y + 0.55, w: 5.5, h: 0.4, fontSize: 16, color: GRAY, objectName: a + "-d" });
    });
    img(s, FIG + "paper_basyx_ui.png", 7.4, 1.5, 5.3, 5.3, "a3");
  }

  // =================== 8. LACUNAS ===================
  {
    const s = slide("2 · State of the art", "Four gaps in the literature",
`Na literatura encontrei quatro lacunas.
[CLIQUE 1] Uma: fragmentação. As ferramentas que tratam a geometria e a cinemática ignoram o I/O, e as ferramentas semânticas ignoram o 3D.
[CLIQUE 2] Duas: quem usa AAS normalmente converte-o em prefabs do simulador, e a partir daí o AAS deixa de mandar. Perde-se a fonte de verdade.
[CLIQUE 3] Três: as cenas continuam a ser compiladas antes de correr. Um ativo novo obriga a reconstruir.
[CLIQUE 4] Quatro: o comissionamento virtual e o gémeo ligado à fábrica usam modelos e drivers diferentes.
O meu trabalho ataca as quatro ao mesmo tempo.`);
    const G = [["puzzle", "Fragmentation", "3D & kinematics on one side, I/O & logic on the other"],
      ["unlink", "Lost source of truth", "The standard model is translated, then forgotten"],
      ["hammer", "Compiled scenes", "New asset  →  rebuild the application"],
      ["clone", "VC ≠ DT", "Different models and drivers for each mode"]];
    G.forEach(([ic, h, d], i) => {
      const col = i % 2, row = Math.floor(i / 2), a = "a" + (i + 1);
      const x = 0.6 + col * 6.15, y = 1.75 + row * 2.5;
      card(s, x, y, 5.95, 2.2, a);
      iconCircle(s, ic, x + 0.35, y + 0.35, 0.9, SLATE, a);
      txt(s, h, { x: x + 1.5, y: y + 0.4, w: 4.2, h: 0.5, fontSize: 22, bold: true, objectName: a + "-h" });
      txt(s, d, { x: x + 1.5, y: y + 1.0, w: 4.2, h: 0.9, fontSize: 16, color: GRAY, objectName: a + "-d" });
    });
  }

  // =================== 9. TABELA SOTA ===================
  {
    const s = slide("2 · State of the art", "Closest approaches",
`Esta tabela resume os trabalhos mais próximos, comparados nos cinco critérios que me interessam.
Repare-se que nenhum cumpre todos: uns têm física mas cena compilada, outros têm AAS mas só sinais.
[CLIQUE 1] Esta é a linha do meu trabalho, que cumpre os cinco.
Uma nota honesta: há trabalhos mais fortes noutras coisas, por exemplo gerar a cena a partir de CAD e AML, ou co-simulação FMI. Isso está discutido no paper.`);
    const hdr = ["Approach", "Open standard", "Unified schema\n(3D + I/O + logic)", "Procedural runtime", "Physics", "Live HW sync"];
    const rows = [
      ["Alexopoulos et al. 2025", "AML", "Partial", "No", "Yes", "Yes"],
      ["Schaper et al. 2025", "AAS / AML", "No", "No", "Yes", "No"],
      ["Chowdhury et al. 2025", "Proprietary", "No", "Partial", "Yes", "No"],
      ["Perez et al. 2025", "AAS", "No", "No", "No", "Yes"],
      ["Pajpach et al. 2023", "AAS / OPC UA", "No", "No", "Yes", "Yes"],
      ["Garcia et al. 2025", "AAS", "No", "No", "No", "Partial"],
    ];
    const cell = (t, first) => ({ text: t, options: { color: t == "Yes" ? CYAN : t == "No" ? "B0B8C2" : t == "Partial" ? ORANGE : NAVY,
      bold: !first && t == "Yes", align: first ? "left" : "center" } });
    const data = [hdr.map((t, i) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: SLATE }, align: i ? "center" : "left" } })),
      ...rows.map(r => r.map((t, i) => cell(t, i == 0)))];
    s.addTable(data, { x: 0.6, y: 1.65, w: 12.1, colW: [3.0, 1.9, 2.2, 1.9, 1.4, 1.7], fontSize: 14, fontFace: BF,
      border: { type: "solid", pt: 0.5, color: "D5DCE4" }, rowH: 0.5, valign: "middle", objectName: "sota" });
    const yRow = 1.65 + 0.75 + 6 * 0.5 + 0.15;
    card(s, 0.6, yRow, 12.1, 0.65, "a1", NAVY);
    const ours = ["This work", "AAS (IEC 63278)", "Yes", "Yes", "Yes", "Yes"];
    let x = 0.6;
    [3.0, 1.9, 2.2, 1.9, 1.4, 1.7].forEach((w, i) => {
      txt(s, ours[i], { x: x + (i ? 0 : 0.1), y: yRow, w, h: 0.65, fontSize: 15, bold: true, valign: "middle",
        align: i ? "center" : "left", color: i == 0 ? WHITE : i == 1 ? WHITE : ORANGE, objectName: "a1-o" + i });
      x += w;
    });
  }

  // =================== 10. IDEIA CENTRAL ===================
  {
    const s = slide("3 · Proposal", "Core idea",
`A ideia é simples.
[CLIQUE 1] Cada máquina é descrita uma vez, num AAS, sem programar.
[CLIQUE 2] Esse AAS é publicado num registo.
[CLIQUE 3] O runtime pergunta ao registo que máquinas existem e monta a cena sozinho, sem recompilar.
[CLIQUE 4] E a mesma cena serve tanto para comissionamento virtual como para gémeo ligado ao PLC real.
[CLIQUE 5] O ponto-chave: o AAS continua a ser a fonte de verdade durante a execução. Não é convertido e esquecido.`);
    const S = [["pen", "Describe the asset", "once, no code"], ["server", "Publish", "to the registry"],
      ["play", "Runtime assembles", "the scene, no rebuild"], ["sync", "Run as VC or DT", "with the real PLC"]];
    S.forEach(([ic, h, d], i) => {
      const x = 0.6 + i * 3.15, a = "a" + (i + 1);
      card(s, x, 1.9, 2.75, 2.9, a, i == 3 ? NAVY : CARD);
      iconCircle(s, ic, x + 0.9, 2.2, 0.95, i == 3 ? ORANGE : SLATE, a);
      txt(s, h, { x: x + 0.15, y: 3.35, w: 2.45, h: 0.8, fontSize: 19, bold: true, align: "center", color: i == 3 ? WHITE : NAVY, objectName: a + "-h" });
      txt(s, d, { x: x + 0.15, y: 4.1, w: 2.45, h: 0.5, fontSize: 15, align: "center", color: i == 3 ? LIGHT : GRAY, objectName: a + "-d" });
      if (i < 3) txt(s, "›", { x: x + 2.75, y: 2.9, w: 0.4, h: 0.8, fontSize: 40, color: ORANGE, align: "center", objectName: "a" + (i + 2) + "-chev" });
    });
    s.addText([{ text: "One AAS per asset is the " }, { text: "single source of truth", options: { color: ORANGE, bold: true } },
      { text: ", also at runtime." }], { x: 0.6, y: 5.4, w: 12.1, h: 0.8, fontSize: 26, color: NAVY, fontFace: HF,
      margin: 0, isTextBox: true, objectName: "a5-tag" });
  }

  // =================== 11. SUBMODELOS ===================
  {
    const s = slide("3 · Proposal", "Five submodels per asset",
`Para isso, cada ativo tem cinco submodelos, e cada um responde a uma pergunta.
[CLIQUE 1] VisualStructure: como é? A mesh 3D e a hierarquia.
[CLIQUE 2] BehaviorMapping: como se mexe? Que eixos, até onde, e onde estão os sensores.
[CLIQUE 3] VirtualPins: como liga? Os pinos de entrada e saída, com os mesmos nomes do PLC.
[CLIQUE 4] ControlLogic: o que faz? Regras simples do tipo "quando este sensor ativa, liga este motor".
[CLIQUE 5] NetworkEndpoint: onde está? O IP, a porta e o protocolo do controlador.
Com isto, um único ficheiro chega para simular a máquina.`);
    const M = [["eye", "VisualStructure", "What does it look like?", "3D mesh & hierarchy"],
      ["arrows", "BehaviorMapping", "How does it move?", "axes, limits, sensors"],
      ["microchip", "VirtualPins", "How is it wired?", "I/O named as in the PLC"],
      ["code", "ControlLogic", "What does it do?", "event → action rules"],
      ["network", "NetworkEndpoint", "Where is it?", "IP, port, protocol"]];
    M.forEach(([ic, h, q, d], i) => {
      const x = 0.6 + i * 2.47, a = "a" + (i + 1);
      card(s, x, 1.8, 2.27, 4.4, a);
      iconCircle(s, ic, x + 0.66, 2.15, 0.95, i % 2 ? CYAN : SLATE, a);
      txt(s, h, { x: x + 0.1, y: 3.35, w: 2.07, h: 0.45, fontSize: 17, bold: true, align: "center", objectName: a + "-h" });
      txt(s, q, { x: x + 0.15, y: 4.0, w: 1.97, h: 0.8, fontSize: 16, italic: true, color: ORANGE, align: "center", objectName: a + "-q" });
      txt(s, d, { x: x + 0.15, y: 5.0, w: 1.97, h: 0.8, fontSize: 14, color: GRAY, align: "center", objectName: a + "-d" });
    });
  }

  // =================== 12. MODELO DADOS ===================
  {
    const s = slide("3 · Proposal", "Asset data model",
`Este é o modelo de dados completo. Não vou entrar em todos os campos.
O importante é ver que os pinos virtuais são o centro: ligam o comportamento à lógica e à rede.
É isso que permite trocar entre simulação e PLC real sem mudar nada no modelo.`);
    img(s, IMG + "modelo_dados.png", 0.6, 1.55, 12.1, 5.4, "x");
  }

  // =================== 13. ARQUITETURA ===================
  {
    const s = slide("3 · Proposal", "Layered architecture",
`A arquitetura tem três camadas mais uma opcional.
[CLIQUE 1] Camada 0, opcional: se não houver modelo 3D, digitaliza-se e limpa-se em Blender.
[CLIQUE 2] Camada 1: uma aplicação sem código onde se descreve o ativo e se gera o AASX.
[CLIQUE 3] Camada 2: o BaSyx guarda os pacotes e o registo diz que ativos existem.
[CLIQUE 4] Camada 3: o runtime em Unity monta a cena e corre em modo simulação ou ligado ao PLC.
[CLIQUE 5] As camadas só falam por ficheiros ou APIs, por isso posso trocar qualquer uma, por exemplo o Unity por outro motor, sem mexer nas outras.`);
    img(s, IMG + "Arquitetura.drawio.png", 0.6, 1.5, 4.8, 5.6, "x");
    const L = [["L0", "Digitization", "optional · scan & clean in Blender"], ["L1", "No-code modeling", "describe the asset → AASX"],
      ["L2", "Repository + registry", "Eclipse BaSyx"], ["L3", "Unity runtime", "Virtual Commissioning / Digital Twin"]];
    L.forEach(([l, h, d], i) => {
      const y = 1.6 + i * 1.08, a = "a" + (i + 1);
      txt(s, l, { x: 6.1, y, w: 0.9, h: 0.8, fontSize: 30, bold: true, color: i == 0 ? GRAY : CYAN, objectName: a + "-l" });
      txt(s, h, { x: 7.1, y: y + 0.02, w: 5.6, h: 0.42, fontSize: 20, bold: true, objectName: a + "-h" });
      txt(s, d, { x: 7.1, y: y + 0.45, w: 5.6, h: 0.4, fontSize: 15, color: GRAY, objectName: a + "-d" });
    });
    card(s, 6.1, 6.0, 6.6, 0.85, "a5", NAVY);
    txt(s, "Layers talk only through files & APIs  →  each is replaceable", { x: 6.3, y: 6.0, w: 6.3, h: 0.85, valign: "middle",
      fontSize: 16, bold: true, color: WHITE, objectName: "a5-t" });
  }

  // =================== 14. FLUXOS ===================
  {
    const s = slide("3 · Proposal", "Three information flows",
`Separei três fluxos porque têm necessidades diferentes.
[CLIQUE 1] A publicação, da camada 1 para a 2: é pesada, mas acontece uma vez, em fase de projeto.
[CLIQUE 2] A ingestão, da 2 para a 3: acontece no arranque, quando o runtime descarrega tudo.
[CLIQUE 3] A sincronização com o PLC: é leve mas tem de ser rápida, na ordem dos milissegundos. Por isso não passa pelo servidor AAS: vai direta por TCP.`);
    const box = (x, y, t, a, fill = CARD, col = NAVY) => {
      card(s, x, y, 2.8, 1.2, a, fill);
      txt(s, t, { x, y, w: 2.8, h: 1.2, fontSize: 19, bold: true, align: "center", valign: "middle", color: col, objectName: a + "-t" });
    };
    box(0.8, 2.3, "L1 Modeling", "x"); box(5.25, 2.3, "L2 BaSyx", "x"); box(9.7, 2.3, "L3 Runtime", "x");
    box(9.7, 5.2, "PLC", "a3", NAVY, WHITE);
    arrow(s, 3.7, 2.9, 5.15, 2.9, "a1", CYAN);
    txt(s, "Publication", { x: 3.5, y: 1.55, w: 1.9, h: 0.4, fontSize: 16, bold: true, align: "center", color: CYAN, objectName: "a1-l" });
    txt(s, "design time\nheavy, once", { x: 3.5, y: 3.6, w: 1.9, h: 0.7, fontSize: 13, align: "center", color: GRAY, objectName: "a1-d" });
    arrow(s, 8.15, 2.9, 9.6, 2.9, "a2", CYAN);
    txt(s, "Ingestion", { x: 7.95, y: 1.55, w: 1.9, h: 0.4, fontSize: 16, bold: true, align: "center", color: CYAN, objectName: "a2-l" });
    txt(s, "at startup", { x: 7.95, y: 3.6, w: 1.9, h: 0.4, fontSize: 13, align: "center", color: GRAY, objectName: "a2-d" });
    s.addShape(pres.shapes.LINE, { x: 11.1, y: 3.6, w: 0.001, h: 1.5, line: { color: ORANGE, width: 3, endArrowType: "triangle", beginArrowType: "triangle" }, objectName: "a3-arr" });
    txt(s, "Synchronization\nTCP · milliseconds", { x: 7.2, y: 4.05, w: 3.7, h: 0.8, fontSize: 16, bold: true, align: "right", color: ORANGE, objectName: "a3-l" });
  }

  // =================== 15. STACK ===================
  {
    const s = slide("4 · Implementation", "Technology stack",
`Em termos de tecnologia, de baixo para cima:
[CLIQUE 1] Blender para a geometria.
[CLIQUE 2] Uma aplicação própria, sem código, para modelar os ativos.
[CLIQUE 3] O BaSyx em Docker para o armazenamento e o registo.
[CLIQUE 4] Unity, com física PhysX, para o runtime.
[CLIQUE 5] E firmware FreeRTOS no PLC.
Tudo com interfaces abertas e a correr numa única máquina.`);
    img(s, IMG + "Implementacao_paper.drawio.png", 0.6, 1.45, 3.4, 5.6, "x");
    const T = [["Blender", "L0 · geometry"], ["Custom no-code app", "L1 · asset modeling → AASX"], ["Eclipse BaSyx (Docker)", "L2 · repository + registry"],
      ["Unity + PhysX", "L3 · procedural runtime"], ["FreeRTOS firmware", "PLC · TCP link"]];
    T.forEach(([h, d], i) => {
      const y = 1.6 + i * 1.0, a = "a" + (i + 1);
      card(s, 4.6, y, 8.1, 0.82, a);
      txt(s, h, { x: 4.9, y, w: 4.2, h: 0.82, fontSize: 19, bold: true, valign: "middle", objectName: a + "-h" });
      txt(s, d, { x: 9.0, y, w: 3.5, h: 0.82, fontSize: 15, color: GRAY, valign: "middle", objectName: a + "-d" });
    });
  }

  // =================== 16. L0 ===================
  {
    const s = slide("4 · Implementation", "L0: from the real object to a simulation-ready mesh",
`Na camada 0 parte-se do equipamento real.
[CLIQUE 1] Simplifica-se a geometria em Blender.
[CLIQUE 2] Separam-se as peças móveis, com o pivot no eixo real.
[CLIQUE 3] E colocam-se volumes invisíveis exatamente onde estão os sensores físicos.`);
    s.addImage({ path: FIG + "fms_conveyor_sensors_closeup.jpg", x: 0.6, y: 1.6, w: 4.6, h: 4.6, objectName: "p1" });
    txt(s, "›", { x: 5.3, y: 3.3, w: 0.6, h: 1, fontSize: 54, color: ORANGE, align: "center", objectName: "a1-chev" });
    s.addImage({ path: FIG + "blender_kLfhitpziL.png", x: 6.0, y: 1.6, w: 4.6, h: 4.6, objectName: "a1-img" });
    ["Decimate geometry", "Split moving parts,\npivot on real axis", "Place sensor volumes"].forEach((t, i) => {
      const a = "a" + (i + 1);
      txt(s, String(i + 1), { x: 10.9, y: 1.8 + i * 1.5, w: 0.5, h: 0.6, fontSize: 28, bold: true, color: ORANGE, objectName: a + "-n" });
      txt(s, t, { x: 11.35, y: 1.85 + i * 1.5, w: 1.8, h: 1.0, fontSize: 15, bold: true, objectName: a + "-t" });
    });
  }

  // =================== 17. L1 ===================
  {
    const s = slide("4 · Implementation", "L1: no-code asset modeling",
`Esta é a aplicação da camada 1.
[CLIQUE 1] O engenheiro dá identidade ao ativo, a posição e o endereço de rede.
[CLIQUE 2] Liga os pinos de sensor aos volumes de deteção e os pinos de atuador aos mecanismos.
[CLIQUE 3] E escreve as regras num editor visual.
No fim exporta o AASX. Não há uma linha de código.`);
    img(s, FIG + "paper_l1_wizard_crop.png", 0.6, 1.55, 5.6, 3.55, "a1");
    img(s, FIG + "paper_l1_sensors_crop.png", 6.5, 1.55, 3.0, 3.3, "a2");
    img(s, FIG + "paper_l1_actuators_crop.png", 9.7, 1.55, 3.0, 3.1, "a2");
    img(s, FIG + "paper_l1_rules_crop.png", 0.6, 5.25, 12.1, 1.85, "a3");
  }

  // =================== 18. BANCADA ===================
  {
    const s = slide("4 · Implementation", "Pilot bench",
`Validei numa bancada fischertechnik.
[CLIQUE 1] É um circuito fechado: a peça circula de A até F e volta a A.
[CLIQUE 2] Tem três tapetes lineares, dois rotativos, um de translação e uma estação de punção.
[CLIQUE 3] Sensores magnéticos e fins de curso, a 24 volts.
[CLIQUE 4] E é controlada por um PLC Industrial Shields M-DUINO 57R+.`);
    s.addImage({ path: FIG + "fms_pilot_bench.jpg", x: 0.6, y: 1.5, w: 5.5, h: 5.5, objectName: "photo" });
    const B = [["fischertechnik", "closed loop, A → F → A"], ["7 modules", "3 linear · 2 rotary · 1 transfer · 1 punch"],
      ["24 V sensors", "magnetic + limit switches"], ["Industrial Shields PLC", "M-DUINO 57R+"]];
    B.forEach(([h, d], i) => {
      const y = 1.65 + i * 1.3, a = "a" + (i + 1);
      txt(s, h, { x: 6.8, y, w: 5.9, h: 0.5, fontSize: 24, bold: true, color: i == 3 ? CYAN : NAVY, objectName: a + "-h" });
      txt(s, d, { x: 6.8, y: y + 0.52, w: 5.9, h: 0.45, fontSize: 16, color: GRAY, objectName: a + "-d" });
    });
  }

  // =================== 19. GÉMEO GERADO ===================
  {
    const s = slide("4 · Implementation", "The generated twin",
`E esta é a cena gerada.
[CLIQUE 1] Ninguém a montou no editor: o runtime pediu os ativos ao BaSyx e construiu-a em menos de três segundos.`);
    s.addImage({ path: FIG + "5-unity_annotated.png", x: 1.2, y: 1.45, w: 8.4, h: 5.6, objectName: "unity" });
    card(s, 9.9, 3.2, 2.9, 2.2, "a1", NAVY);
    txt(s, "< 3 s", { x: 9.9, y: 3.35, w: 2.9, h: 1.0, fontSize: 48, bold: true, color: ORANGE, align: "center", objectName: "a1-v" });
    txt(s, "built from the registry,\nno editor, no build", { x: 9.9, y: 4.4, w: 2.9, h: 0.8, fontSize: 14, color: WHITE, align: "center", objectName: "a1-l" });
  }

  // =================== 20. DEMO ===================
  {
    const s = slide(null, null,
`Agora a demonstração.
Tenho a cena com a bancada a correr. Vou publicar um módulo novo a partir da aplicação de modelação...
e aparece na cena, sem recompilar.
Depois ligo ao PLC e vemos a peça a andar na bancada e no gémeo ao mesmo tempo.

SE A DEMO FALHAR: passar logo para o vídeo de backup, sem pedir desculpa duas vezes.`, true);
    txt(s, "LIVE", { x: 0.9, y: 1.6, w: 4, h: 0.4, fontSize: 14, bold: true, color: ORANGE, charSpacing: 3 });
    txt(s, "Demo", { x: 0.9, y: 2.0, w: 5, h: 1.2, fontSize: 64, bold: true, color: WHITE });
    ["Runtime running with the bench", "Publish a new AASX from L1", "Module appears, no rebuild", "Connect to the PLC and move a part"].forEach((t, i) => {
      txt(s, String(i + 1), { x: 0.9, y: 3.6 + i * 0.7, w: 0.5, h: 0.5, fontSize: 22, bold: true, color: CYAN });
      txt(s, t, { x: 1.5, y: 3.63 + i * 0.7, w: 5, h: 0.5, fontSize: 19, color: WHITE });
    });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.0, y: 1.4, w: 5.7, h: 4.7, rectRadius: 0.12, fill: { color: SLATE },
      line: { color: CYAN, width: 1.5, dashType: "dash" } });
    txt(s, "Insert backup video here\n(Insert ▸ Video)", { x: 7.0, y: 1.4, w: 5.7, h: 4.7, fontSize: 18, color: LIGHT, align: "center", valign: "middle" });
  }

  // =================== 21. RESULTADOS BANCADA ===================
  {
    const s = slide("5 · Results", "Pilot bench: 100 cold starts",
`Primeiro teste: cem arranques a frio da bancada.
[CLIQUE 1] Demora 2,79 segundos a construir a cena, com um desvio de apenas 4 centésimas. Ou seja, é muito previsível.
[CLIQUE 2] Depois corre a quase 500 FPS.
[CLIQUE 3] E mesmo o 1% de piores frames fica muito acima dos 60.
[CLIQUE 4] O gráfico mostra a evolução ao longo das corridas: estável.`);
    bigStat(s, "2.79 s", "startup  (σ = 0.04 s)", 0.6, 1.7, 4, "a1");
    bigStat(s, "490", "average FPS", 0.6, 3.3, 4, "a2");
    bigStat(s, "272", "1% low FPS", 0.6, 4.9, 4, "a3", ORANGE);
    img(s, FIG + "paper_fms_timeseries.png", 5.0, 1.45, 7.7, 5.7, "a4");
  }

  // =================== 22. SYNC ===================
  {
    const s = slide("5 · Results", "Synchronization: 2 hours on the real bench",
`O teste mais importante: duas horas ligado à bancada real, sem ninguém tocar.
[CLIQUE 1] 888 transferências de peça, zero falhas.
[CLIQUE 2] Zero desconexões TCP.
[CLIQUE 3] O runtime só acrescenta 2,5 milissegundos, e 6,4 no percentil 99.
[CLIQUE 4] O gráfico mostra o desfasamento entre o evento real e o virtual. Os fins de curso estão alinhados a menos de 110 ms. Nos sensores de peça há mais desvio, porque a física do Unity não é igual à realidade. É aí que entra o snapping, que corrige a posição da peça quando o sensor real dispara.`);
    bigStat(s, "888", "part transfers, 0 failures", 0.6, 1.7, 4.3, "a1");
    bigStat(s, "0", "TCP disconnections", 0.6, 3.3, 4.3, "a2");
    bigStat(s, "2.5 ms", "runtime delay  (P99 6.4 ms)", 0.6, 4.9, 4.3, "a3", ORANGE);
    img(s, FIG + "dt_sync_offsets.png", 5.2, 1.45, 7.5, 5.7, "a4");
  }

  // =================== 23. ESCALA ===================
  {
    const s = slide("5 · Results", "Scalability: 800 runs, up to 1000 modules",
`Para ver até onde escala, gerei layouts de 5 a 1000 módulos, cada um com o seu AASX completo.
[CLIQUE 1] O tempo de arranque: até 250 módulos, que já é uma fábrica grande, arranca em 20 segundos. O custo por módulo até desce, porque o custo fixo do motor se dilui.
[CLIQUE 2] Os FPS: a 250 módulos ainda corre a 254 FPS. A partir de 500 degrada, e com 1000 deixa de ser tempo real.
[CLIQUE 3] Conclusão: tempo real estável até 250 módulos.`);
    img(s, FIG + "paper_eval_startup.png", 0.6, 1.45, 5.9, 4.6, "a1");
    img(s, FIG + "paper_eval_fps.png", 6.8, 1.45, 5.9, 4.6, "a2");
    card(s, 0.6, 6.2, 12.1, 0.8, "a3", NAVY);
    s.addText([{ text: "Stable real time up to " }, { text: "250 modules", options: { color: ORANGE, bold: true } },
      { text: "  ·  20.6 s startup  ·  254 FPS" }], { x: 0.9, y: 6.2, w: 11.6, h: 0.8, fontSize: 20, color: WHITE,
      fontFace: BF, margin: 0, valign: "middle", isTextBox: true, objectName: "a3-t" });
  }

  // =================== 24. REQUISITOS ===================
  {
    const s = slide("5 · Results", "Requirements: verified?",
`Voltando aos requisitos.
[CLIQUE 1] Os funcionais: novos ativos sem recompilar, tudo num só AAS, cena procedural, e sincronização com correção de drift. Todos cumpridos.
[CLIQUE 2] Os não funcionais: baixa latência e camadas desacopladas, cumpridos. A escala está garantida até 250 módulos.
[CLIQUE 3] E o "sem programar" é parcial: só foi demonstrado por mim, não testado com utilizadores.`);
    const R = [["FR1", "New assets without recompiling", "ok", "a1"], ["FR2", "Everything in one AAS", "ok", "a1"],
      ["FR3", "Procedural scene from the registry", "ok", "a1"], ["FR4", "Sync + drift correction", "ok", "a1"],
      ["NFR1", "Low latency", "ok", "a2"], ["NFR2", "Scalability (up to 250)", "ok", "a2"],
      ["NFR3", "Decoupled layers", "ok", "a2"], ["NFR4", "No programming needed", "half", "a3"]];
    R.forEach(([id, t, st, a], i) => {
      const col = i < 4 ? 0 : 1, row = i % 4, x = 0.6 + col * 6.15, y = 1.7 + row * 1.25;
      const nm = a + "-" + i;
      card(s, x, y, 5.95, 1.05, nm);
      iconCircle(s, st == "ok" ? "check" : "half", x + 0.25, y + 0.2, 0.65, st == "ok" ? CYAN : ORANGE, nm);
      txt(s, id, { x: x + 1.1, y, w: 0.9, h: 1.05, fontSize: 17, bold: true, color: GRAY, valign: "middle", objectName: nm + "-id" });
      txt(s, t, { x: x + 2.0, y, w: 3.8, h: 1.05, fontSize: 17, bold: true, valign: "middle", objectName: nm + "-t" });
    });
  }

  // =================== 25. LIMITAÇÕES ===================
  {
    const s = slide("6 · Conclusions", "Limitations",
`Há limitações, e prefiro ser eu a dizê-las.
[CLIQUE 1] Não fiz estudo de usabilidade: o "sem código" não foi validado com utilizadores reais.
[CLIQUE 2] Só testei numa bancada, com um PLC e um protocolo TCP próprio.
[CLIQUE 3] Durante cerca de 13% do tempo há algum pino desalinhado, quase sempre por instantes, por causa das diferenças entre a física simulada e a real.
[CLIQUE 4] E acima de 250 módulos o arranque cresce mais do que linearmente.`);
    const L = [["users", "No-code not validated with real users"], ["plug", "One bench, one PLC, one (custom TCP) protocol"],
      ["clock", "12.7 % of the time some pin is misaligned (physics ≠ reality)"], ["chart", "Super-linear startup above 250 modules"]];
    L.forEach(([ic, t], i) => {
      const col = i % 2, row = Math.floor(i / 2), a = "a" + (i + 1), x = 0.6 + col * 6.15, y = 1.8 + row * 2.35;
      card(s, x, y, 5.95, 2.0, a);
      iconCircle(s, ic, x + 0.35, y + 0.5, 1.0, ORANGE, a);
      txt(s, t, { x: x + 1.65, y, w: 4.0, h: 2.0, fontSize: 19, bold: true, valign: "middle", objectName: a + "-t" });
    });
  }

  // =================== 26. CONCLUSÕES ===================
  {
    const s = slide("6 · Conclusions", "Conclusions & future work",
`Para concluir.
[CLIQUE 1] Mostrei que o AAS pode ser mais do que documentação: pode ser aquilo que o gémeo executa.
[CLIQUE 2] O gémeo monta-se sozinho, sem recompilar.
[CLIQUE 3] E o mesmo modelo serve para simular e para acompanhar a fábrica real.
[CLIQUE 4] Como trabalho futuro: suportar OPC UA e outros PLCs, fazer um estudo de usabilidade, modelar ativos mais complexos, como robôs, e acelerar o arranque, tornando-o incremental ou paralelo.`);
    card(s, 0.6, 1.7, 6.6, 5.2, "x", NAVY);
    txt(s, "What this work shows", { x: 0.95, y: 1.95, w: 6, h: 0.5, fontSize: 20, bold: true, color: ORANGE });
    ["The AAS can be the source of truth at runtime", "The twin assembles itself, no rebuild", "One model for both VC and DT"].forEach((t, i) => {
      const a = "a" + (i + 1);
      iconCircle(s, "check", 0.95, 2.8 + i * 1.3, 0.7, CYAN, a);
      txt(s, t, { x: 1.9, y: 2.8 + i * 1.3, w: 5.1, h: 0.7, fontSize: 20, bold: true, color: WHITE, valign: "middle", objectName: a + "-t" });
    });
    txt(s, "Future work", { x: 7.7, y: 1.95, w: 5, h: 0.5, fontSize: 20, bold: true, color: NAVY, objectName: "a4-h" });
    [["network", "OPC UA & other PLCs"], ["users", "Usability study"], ["robot", "Robots & complex assets"], ["bolt", "Incremental / parallel startup"]].forEach(([ic, t], i) => {
      iconCircle(s, ic, 7.7, 2.75 + i * 1.0, 0.65, SLATE, "a4-" + i);
      txt(s, t, { x: 8.6, y: 2.75 + i * 1.0, w: 4.1, h: 0.65, fontSize: 18, valign: "middle", objectName: "a4-t" + i });
    });
  }

  // =================== 27. OBRIGADO ===================
  {
    const s = slide(null, null,
`Obrigado. Fico disponível para perguntas.

Perguntas prováveis (ver backup e preparacao_defesa.txt):
- Porquê Unity e não Isaac Sim ou Gazebo?
- Porquê não OPC UA?
- Como se compara com Siemens NX MCD / Process Simulate?
- O que acontece se o BaSyx cair durante a execução?
- Porque não usar os templates IDTA (02026, AID)? → slide de backup.`, true);
    txt(s, "Thank you", { x: 0.9, y: 2.3, w: 11, h: 1.3, fontSize: 66, bold: true, color: WHITE });
    txt(s, "Questions?", { x: 0.9, y: 3.6, w: 11, h: 0.8, fontSize: 32, color: CYAN });
    txt(s, "Tiago Gouveia", { x: 0.9, y: 5.4, w: 8, h: 0.4, fontSize: 16, color: LIGHT });
  }

  // =================== BACKUP: ÍNDICE ===================
  const BK = [ // [título no índice, slide] — números fixos: índice = 28, primeiro backup = 29
    ["IDTA templates vs. my submodels", 29], ["Why Unity?", 30], ["Why a custom TCP link, not OPC UA?", 31],
    ["Twin or shadow? Who wins?", 32], ["Snapping, step by step", 33], ["AAS vs. AutomationML vs. OPC UA", 34],
    ["What is new vs. closest work", 35], ["L1 publication sequence", 36], ["Runtime ingestion sequence", 37],
    ["BaSyx deployment & failure", 38], ["How things were measured", 39], ["Bench metric distributions", 40],
    ["Why startup is super-linear", 41], ["Does it generalize?", 42], ["Honest weak points", 43]];
  {
    const s = slide("Backup", "Backup slides",
`Índice dos slides de backup. Cada linha é um link: clicar salta diretamente para o slide.
Para voltar aqui, escrever 28 e Enter durante a apresentação.`);
    BK.forEach(([t, k], i) => {
      const col = i % 3, row = Math.floor(i / 3), x = 0.6 + col * 4.1, y = 1.65 + row * 1.03;
      card(s, x, y, 3.9, 0.85, "x");
      txt(s, String(k), { x: x + 0.2, y, w: 0.6, h: 0.85, fontSize: 18, bold: true, color: ORANGE, valign: "middle" });
      s.addText([{ text: t, options: { hyperlink: { slide: String(k) }, color: NAVY } }],
        { x: x + 0.8, y, w: 3.0, h: 0.85, fontSize: 15, bold: true, fontFace: BF, margin: 0, valign: "middle", isTextBox: true });
    });
  }

  // =================== 28. BACKUP IDTA ===================
  {
    const s = slide("Backup", "My submodels vs. existing IDTA templates",
`Slide de backup, só se perguntarem pelos templates IDTA.
O meu esquema antecede ou complementa estes templates. O que já está coberto, o 3D pelo 02026, a rede pelo AID e AIMC e a identidade pelo Nameplate, pode ser migrado.
O que falta propor à IDTA é a cinemática, os volumes de sensor e a lógica.`);
    const hdr = ["My submodel", "Closest IDTA template", "Covers?"];
    const rows = [["VisualStructure", "02026 Provision of 3D Models", "3D file: yes · pivots, sensor volumes: no"],
      ["BehaviorMapping", "02005 Simulation Models (FMU)", "No: FMU is a black box"],
      ["VirtualPins", "02017 AID + 02027 AIMC", "Partial: interfaces, not linked to 3D"],
      ["ControlLogic", "02020 Capability Description", "No"],
      ["NetworkEndpoint", "02017 AID", "Almost fully"],
      ["(identity)", "02006 Digital Nameplate", "Yes: should adopt"]];
    s.addTable([hdr.map(t => ({ text: t, options: { bold: true, color: WHITE, fill: { color: SLATE } } })),
      ...rows.map(r => r.map((t, i) => ({ text: t, options: { bold: i == 0, color: NAVY } })))],
      { x: 0.6, y: 1.7, w: 12.1, colW: [2.9, 4.4, 4.8], fontSize: 15, fontFace: BF, rowH: 0.6, valign: "middle",
        border: { type: "solid", pt: 0.5, color: "D5DCE4" } });
    toIndex(s);
  }

  // ---------- helpers de backup ----------
  function toIndex(s) {
    s.addText([{ text: "↩ backup index", options: { hyperlink: { slide: "28" }, color: GRAY } }],
      { x: 10.7, y: 0.3, w: 2.0, h: 0.35, fontSize: 11, align: "right", fontFace: BF, margin: 0, isTextBox: true });
  }
  function bslide(title, notes) { const s = slide("Backup", title, notes); toIndex(s); return s; }
  // grelha de perguntas/respostas
  function qa(s, pairs, cols = 2, y0 = 1.65, h = 2.45) {
    const w = (12.1 - (cols - 1) * 0.3) / cols;
    pairs.forEach(([q, a], i) => {
      const x = 0.6 + (i % cols) * (w + 0.3), y = y0 + Math.floor(i / cols) * (h + 0.25);
      card(s, x, y, w, h, "x");
      txt(s, q, { x: x + 0.3, y: y + 0.22, w: w - 0.6, h: 0.75, fontSize: 17, bold: true, color: NAVY });
      txt(s, a, { x: x + 0.3, y: y + 0.95, w: w - 0.6, h: h - 1.1, fontSize: 14, color: SLATE });
    });
  }
  function figSlide(title, notes, file, side) {
    const s = bslide(title, notes);
    if (side) {
      img(s, file, 0.6, 1.5, 8.2, 5.6, "x");
      side.forEach(([h, d], i) => {
        txt(s, h, { x: 9.2, y: 1.7 + i * 1.35, w: 3.5, h: 0.4, fontSize: 17, bold: true, color: i % 2 ? CYAN : NAVY });
        txt(s, d, { x: 9.2, y: 2.12 + i * 1.35, w: 3.5, h: 0.8, fontSize: 14, color: GRAY });
      });
    } else img(s, file, 0.6, 1.5, 12.1, 5.6, "x");
    return s;
  }

  // =================== 30. PORQUÊ UNITY ===================
  {
    const s = bslide("Why Unity?",
`Porquê Unity? Três razões práticas.
Primeiro, permite carregar meshes e criar objetos em runtime, sem passar pelo editor. É isso que torna a montagem procedural possível.
Segundo, traz PhysX, que chega para corpos rígidos e contactos, que é o que os tapetes precisam.
Terceiro, é gratuito para investigação e corre num portátil normal, o que importa para PMEs.
O Isaac Sim é muito mais pesado e exige GPU NVIDIA RTX. O Gazebo está pensado para robótica com ROS. As ferramentas comerciais (NX MCD, Process Simulate, Visual Components, FACTORY I/O) têm licença e montam a cena no editor.
E como as camadas estão desacopladas, o Unity é substituível: só a camada 3 mudaria.`);
    const hdr = ["Engine / tool", "Licence", "Runtime asset loading", "Physics", "Fit for this work"];
    const rows = [
      ["Unity (chosen)", "Free for research", "Yes (glTF/GLB at runtime)", "PhysX", "Procedural scene, light HW"],
      ["NVIDIA Isaac Sim", "Free, RTX GPU needed", "Yes (USD)", "PhysX 5", "Heavy, robotics-oriented"],
      ["Gazebo", "Open source", "Yes (SDF)", "ODE / DART / Bullet", "ROS-centric"],
      ["Godot", "Open source", "Yes", "Godot / Jolt", "Smaller industrial ecosystem"],
      ["NX MCD / Process Simulate", "Commercial", "Editor-based", "Yes", "Licence cost for SMEs"],
      ["Visual Components / FACTORY I/O", "Commercial", "Component libraries", "Yes", "Closed model formats"]];
    s.addTable([hdr.map(t => ({ text: t, options: { bold: true, color: WHITE, fill: { color: SLATE } } })),
      ...rows.map((r, j) => r.map((t, i) => ({ text: t, options: { bold: i == 0, color: j == 0 ? CYAN : NAVY } })))],
      { x: 0.6, y: 1.65, w: 12.1, colW: [3.1, 2.2, 2.6, 1.9, 2.3], fontSize: 14, fontFace: BF, rowH: 0.55, valign: "middle",
        border: { type: "solid", pt: 0.5, color: "D5DCE4" } });
    txt(s, "Layers are decoupled: replacing Unity only touches L3.", { x: 0.6, y: 6.4, w: 12, h: 0.4, fontSize: 16, italic: true, color: ORANGE });
  }

  // =================== 31. TCP vs OPC UA ===================
  figSlide("Why a custom TCP link, not OPC UA?",
`Porquê TCP próprio e não OPC UA?
O PLC é um ATmega2560 com um W5500: tem 8 KB de RAM. Um servidor OPC UA completo não cabe aí.
O firmware usa FreeRTOS para separar tarefas: rede, leitura de I/O e execução de skills, com tempos previsíveis.
O protocolo é mínimo: os comandos de atuação vão por um endpoint HTTP REST no PLC, e a telemetria dos sensores vem num stream TCP de baixa latência.
OPC UA e o AID (IDTA 02017) são o passo seguinte: o NetworkEndpoint já guarda o protocolo, por isso trocar o transporte não muda o resto da arquitetura.`,
    IMG + "arduino_freertos_sequence.drawio.png",
    [["ATmega2560 + W5500", "8 KB RAM: no room for a full OPC UA server"], ["FreeRTOS tasks", "network · I/O · skills, predictable timing"],
     ["Minimal protocol", "commands via HTTP REST ↓  sensor telemetry via TCP stream ↑"], ["Swappable", "NetworkEndpoint names the protocol → OPC UA / AID next"]]);

  // =================== 32. TWIN OU SHADOW ===================
  {
    const s = bslide("Twin or shadow? And who wins a disagreement?",
`É mesmo um gémeo ou só uma sombra?
É bidirecional: o gémeo pede skills ao PLC (1036 pedidos no teste de 2 horas) e recebe a telemetria. O PLC continua a ser o executor final, por segurança.
Quem ganha quando discordam? Hoje o físico, através do snapping. Não há arbitragem formal, e isso está assumido como limitação antes de usar em equipamento com risco.
Em modo DT a lógica corre no PLC. Em modo VC a ControlLogic corre localmente, no rule engine, a cada 100 ms.`);
    qa(s, [
      ["Is it really bidirectional?", "Yes. The twin requests skills from the PLC (1036 requests in 2 h) and receives every input transition (4736, none lost)."],
      ["Who executes the logic?", "DT mode: the PLC, for safety. VC mode: the ControlLogic rule engine, every 100 ms."],
      ["Who wins when they disagree?", "The physical side. Snapping moves the virtual part when the real sensor fires."],
      ["Limitation", "No formal arbitration yet. Needed before use on equipment with safety risk."]]);
  }

  // =================== 33. SNAPPING ===================
  {
    const s = bslide("Snapping, step by step",
`Como funciona o snapping, passo a passo.
Um: a peça virtual anda pela física do Unity, que não é exatamente igual à real.
Dois: o sensor real dispara e o PLC envia a transição.
Três: se a peça virtual ainda não chegou, ou já passou, salta para a posição do sensor.
Quatro: a correção é registada. A mediana foi 15% do comprimento de um tapete.
Os fins de curso, que são acionados por relé, ficam a menos de 110 ms; os sensores de peça dependem da física e chegam a 322 ms no P95.`);
    const S = [["Virtual part moves", "driven by PhysX belt contact"], ["Real sensor fires", "PLC sends the input transition"],
      ["Part snaps", "virtual part jumps to the sensor position"], ["Correction logged", "median: 15 % of a conveyor length"]];
    S.forEach(([h, d], i) => {
      const x = 0.6 + i * 3.1;
      card(s, x, 1.9, 2.8, 2.9, "x", i == 2 ? NAVY : CARD);
      txt(s, String(i + 1), { x: x + 0.3, y: 2.1, w: 1, h: 0.9, fontSize: 44, bold: true, color: ORANGE });
      txt(s, h, { x: x + 0.3, y: 3.05, w: 2.3, h: 0.5, fontSize: 19, bold: true, color: i == 2 ? WHITE : NAVY });
      txt(s, d, { x: x + 0.3, y: 3.65, w: 2.3, h: 0.9, fontSize: 14, color: i == 2 ? LIGHT : GRAY });
      if (i < 3) txt(s, "›", { x: x + 2.8, y: 2.9, w: 0.3, h: 0.8, fontSize: 36, color: ORANGE, align: "center" });
    });
    bigStat(s, "≤ 110 ms", "limit switches, |median| offset", 0.6, 5.2, 4, "x");
    bigStat(s, "322 ms", "workpiece sensors, P95", 4.8, 5.2, 4, "x", ORANGE);
    bigStat(s, "15 %", "median snap correction", 9.0, 5.2, 3.7, "x", SLATE);
  }

  // =================== 34. AAS vs AML vs OPC UA ===================
  {
    const s = bslide("AAS vs. AutomationML vs. OPC UA",
`Porquê AAS e não AutomationML ou OPC UA?
O AutomationML é um formato de engenharia em ficheiro: ótimo para trocar dados entre ferramentas, mas sem API de runtime nem registo.
O OPC UA trata do transporte e do modelo de informação em tempo real, mas não descreve geometria nem cinemática.
O AAS tem API REST, registo para descoberta e é o padrão da Indústria 4.0.
Não são concorrentes: o AML pode ser fonte na L0/L1 e o OPC UA pode substituir o meu TCP.`);
    const C = [["AutomationML", "Engineering exchange file", ["Rich plant topology & CAD links", "No runtime API", "No discovery registry"], "Input for L0 / L1"],
      ["AAS", "Asset's digital ID, served live", ["REST API + registry", "Submodels per concern", "I4.0 standard (IEC 63278)"], "Source of truth (chosen)"],
      ["OPC UA", "Real-time communication", ["Live data & methods", "No geometry or kinematics", "Heavy for small PLCs"], "Could replace custom TCP"]];
    C.forEach(([h, sub, pts, role], i) => {
      const x = 0.6 + i * 4.1, mid = i == 1;
      card(s, x, 1.7, 3.85, 5.1, "x", mid ? NAVY : CARD);
      txt(s, h, { x: x + 0.3, y: 1.95, w: 3.3, h: 0.6, fontSize: 26, bold: true, color: mid ? ORANGE : NAVY });
      txt(s, sub, { x: x + 0.3, y: 2.6, w: 3.3, h: 0.45, fontSize: 15, italic: true, color: mid ? LIGHT : GRAY });
      s.addText(pts.map((p, k) => ({ text: p, options: { bullet: true, breakLine: k < pts.length - 1 } })),
        { x: x + 0.3, y: 3.3, w: 3.3, h: 1.9, fontSize: 15, color: mid ? WHITE : NAVY, fontFace: BF, paraSpaceAfter: 8, margin: 0, valign: "top", isTextBox: true });
      txt(s, role, { x: x + 0.3, y: 5.9, w: 3.3, h: 0.5, fontSize: 16, bold: true, color: mid ? ORANGE : CYAN });
    });
  }

  // =================== 35. NOVIDADE ===================
  {
    const s = bslide("What is new vs. the closest work",
`O que é novo face aos trabalhos mais próximos?
Alexopoulos e Chowdhury geram a cena a partir de AML e CAD, e o Schaper faz co-simulação FMI. São mais fortes nisso, e eu reconheço-o.
Mas todos traduzem o modelo para o simulador e compilam. Aqui o AAS mantém-se como fonte de verdade em runtime, a montagem é feita em memória e o mesmo modelo serve VC e DT.
Numa frase: um AAS por ativo chega para simular e sincronizar esse ativo, e um runtime monta a cena a partir dele, sem compilar.`);
    qa(s, [
      ["Alexopoulos et al. 2025", "Scene from CAD + AML, live sync via middleware. But pre-compiled build; AML translated."],
      ["Schaper et al. 2025", "AAS/AML with FMI co-simulation. But offline VC only, no live hardware."],
      ["Chowdhury et al. 2025", "Kinematics from CAD with editor scripts. But proprietary, offline."],
      ["Pajpach et al. 2023", "AAS + OPC UA live sync. But separate models, pre-compiled scene."]], 2, 1.65, 1.75);
    card(s, 0.6, 5.85, 12.1, 0.95, "x", NAVY);
    s.addText([{ text: "This work: " , options: { color: ORANGE, bold: true } },
      { text: "the AAS stays the source of truth at runtime · in-memory assembly · one model for VC and DT" }],
      { x: 0.9, y: 5.85, w: 11.6, h: 0.95, fontSize: 17, color: WHITE, fontFace: BF, margin: 0, valign: "middle", isTextBox: true });
  }

  // =================== 36-38. FIGURAS ===================
  figSlide("L1: publication sequence",
`Sequência da camada 1: o utilizador importa o GLB, configura pinos, comportamento e regras, a aplicação valida o esquema, gera o AASX, faz upload para o repositório e regista os endpoints no registo.
A validação apanha erros de esquema, mas não erros de cablagem física.`,
    IMG + "sequence_layer1_paper.png",
    [["Import & configure", "GLB, pins, behavior, rules"], ["Validate", "schema errors, not wiring errors"],
     ["Export AASX", "one package per asset"], ["Publish", "upload + register endpoints"]]);

  figSlide("Runtime: ingestion sequence",
`Sequência do runtime: no arranque, pergunta ao registo que ativos existem. Para cada um, uma coroutine resolve os submodelos, põe os pinos num estado seguro, lê a VisualStructure e o endpoint, e descarrega as meshes pelo endpoint /attachment.
Depois instancia nós, colliders e controladores e liga os pinos. Só no fim liga ao PLC, se estiver em modo DT.`,
    IMG + "unity_runtime_sequence.png",
    [["Query registry", "which assets exist?"], ["Per-asset coroutine", "submodels, safe pin state"],
     ["Download meshes", "GLB via /attachment"], ["Build & bind", "nodes, colliders, controllers, pins"]]);

  {
    const s = figSlide("BaSyx deployment, and what if it fails?",
`Topologia do BaSyx em Docker: repositório de AAS, repositório de submodelos, registos e a UI web, com MongoDB.
E se o BaSyx cair a meio? O runtime continua com o que já carregou, porque a cena está em memória, e a sincronização com o PLC não passa pelo BaSyx. Só não se conseguem adicionar ativos novos até voltar.`,
      IMG + "basyx_docker_topology.drawio.png",
      [["Docker stack", "AAS + submodel repos, registries, web UI, MongoDB"], ["BaSyx goes down?", "scene keeps running: it is in memory"],
       ["PLC sync unaffected", "TCP goes direct, not through BaSyx"], ["Only loss", "no new assets until it is back"]]);
  }

  // =================== 39. MEDIÇÕES ===================
  {
    const s = bslide("How things were measured",
`Como foram feitas as medições.
Latência: tudo carimbado no relógio do PC. Por isso os 2,5 ms são o atraso do runtime, entre receber a mensagem e despachá-la; a rede não está isolada. Medir one-way com relógios sincronizados é trabalho futuro.
Zero transições perdidas: comparei a sequência esperada de inputs, dada pelo circuito, com a recebida.
Os 12,7%: fração do tempo em que pelo menos um pino virtual difere do físico. A maioria são transientes curtos; só 13 duraram 3 s ou mais.
Hardware: ter de cor CPU, GPU, RAM, versão do Unity e do BaSyx.`);
    qa(s, [
      ["Latency: 2.5 ms (P99 6.4)", "All timestamps on the PC clock: runtime delay from reception to dispatch. Network share not isolated; one-way with synced clocks is future work."],
      ["0 lost transitions", "Expected input sequence from the closed loop compared with the received one: 4736 transitions, none missing."],
      ["12.7 % misaligned", "Share of time with at least one pin differing. Mostly short transients; only 13 lasted ≥ 3 s."],
      ["Startup σ = 0.04 s", "100 cold starts, BaSyx on the same machine/LAN. A real network would add variance."]]);
  }

  figSlide("Pilot bench: metric distributions",
`Distribuições das métricas da bancada nas 100 corridas. Mostram que o arranque e o frame time são muito concentrados, sem caudas longas.`,
    FIG + "paper_fms_distributions.png");

  // =================== 41. ESCALA ===================
  {
    const s = bslide("Why does startup become super-linear?",
`Porque é que a 1000 módulos explode para 417 segundos?
A ingestão avança um passo por frame na main thread. O número de passos cresce com N e cada frame fica mais pesado com a cena, por isso o produto cresce mais do que linearmente. Junta-se o cooking dos colliders, também na main thread.
Soluções: cooking de colliders em threads, DOTS, culling e arranque incremental ou paralelo.
Limitação honesta: os módulos são quase todos iguais, com um punção a cada 5 tapetes. Uma fábrica real seria mais variada.`);
    img(s, FIG + "eval_correlation_matrix.png", 0.6, 1.5, 5.6, 5.5, "x");
    const P = [["Cause", "Ingestion advances one step per frame on the main thread: steps grow with N, and each frame grows with the scene."],
      ["Also on main thread", "Collider cooking and physics with many bodies."],
      ["Fixes", "Threaded collider cooking · DOTS · culling · incremental / parallel startup."],
      ["Caveat", "Mostly identical modules (a punch every 5 conveyors). Real plants are more varied."]];
    P.forEach(([h, d], i) => {
      txt(s, h, { x: 6.6, y: 1.65 + i * 1.35, w: 6.1, h: 0.4, fontSize: 18, bold: true, color: i == 2 ? CYAN : NAVY });
      txt(s, d, { x: 6.6, y: 2.07 + i * 1.35, w: 6.1, h: 0.85, fontSize: 14, color: GRAY });
    });
  }

  // =================== 42. GENERALIZAÇÃO ===================
  {
    const s = bslide("Does it generalize?",
`Funciona noutros casos?
Robô de 6 eixos: ainda não. O BehaviorMapping só tem movimentos simples, lineares e rotativos, sem cadeias cinemáticas. Teria de evoluir, ou ligar-se a um URDF ou ao 02026.
Outros PLCs: basta respeitar o protocolo do NetworkEndpoint; com OPC UA ou AID seria genérico.
Quem cria o AAS na vida real? Idealmente o fabricante entrega o AASX com a máquina e o integrador só o publica.
Processos contínuos: fora do âmbito, a física de corpos rígidos não os representa. Exigiriam co-simulação FMI, via IDTA 02005.
Segurança: TCP e HTTP sem cifra nem autenticação. Trabalho futuro.`);
    qa(s, [
      ["6-axis robots?", "Not yet: only linear & rotary motions, no kinematic chains. Extend BehaviorMapping or link URDF / 02026."],
      ["Other PLCs (Siemens, Beckhoff)?", "Anything that speaks the NetworkEndpoint protocol. With OPC UA / AID it becomes generic."],
      ["Who writes the AAS?", "Ideally the vendor ships the AASX with the machine; the integrator only publishes it."],
      ["Continuous processes?", "Out of scope for rigid-body physics. Would need FMI co-simulation (IDTA 02005)."],
      ["Security?", "TCP and HTTP are neither encrypted nor authenticated. Future work."],
      ["Browser / cloud?", "Layers are decoupled: L3 could be another engine, e.g. WebGL."]], 3, 1.65, 2.4);
  }

  // =================== 43. PONTOS FRACOS ===================
  {
    const s = bslide("Honest weak points",
`Os pontos fracos, ditos antes que os apontem.
Uma só bancada, uma peça de cada vez, um PLC.
Sem utilizadores no teste do no-code.
Sem comparação quantitativa com a modelação manual: não sei dizer quanto tempo poupa.
O esquema é próprio, não normalizado; ver o slide dos templates IDTA.
Se começasse hoje: partia dos templates 02026, 02017 e Nameplate e só criava o que falta, e media a latência one-way desde o início.`);
    const L = [["One bench, one part at a time, one PLC", "plug"], ["No users in the no-code evaluation", "users"],
      ["No time comparison against manual modeling", "clock"], ["Own schema, not (yet) standardized", "puzzle"]];
    L.forEach(([t, ic], i) => {
      const y = 1.7 + i * 1.0;
      iconCircle(s, ic, 0.6, y, 0.75, ORANGE, "x");
      txt(s, t, { x: 1.6, y, w: 6, h: 0.75, fontSize: 19, bold: true, valign: "middle" });
    });
    card(s, 7.9, 1.7, 4.8, 3.75, "x", NAVY);
    txt(s, "If I started today", { x: 8.2, y: 1.95, w: 4.2, h: 0.5, fontSize: 20, bold: true, color: ORANGE });
    s.addText([{ text: "Start from IDTA 02026, 02017 and Nameplate; only add what is missing", options: { bullet: true, breakLine: true } },
      { text: "Measure one-way latency with synced clocks from day one", options: { bullet: true, breakLine: true } },
      { text: "Time a manual vs. L1 module build", options: { bullet: true } }],
      { x: 8.2, y: 2.6, w: 4.2, h: 2.7, fontSize: 15, color: WHITE, fontFace: BF, paraSpaceAfter: 10, margin: 0, valign: "top", isTextBox: true });
  }

  await pres.writeFile({ fileName: process.env.OUT || path.join(__dirname, "apresentacao.pptx") });

  // ---------- guião ----------
  let md = "# Guião da apresentação\n\nCada `[CLIQUE n]` corresponde a um clique: faz aparecer o elemento seguinte do slide.\n\n";
  script.forEach(([t, notes], i) => { md += `## Slide ${i + 1} — ${t}\n\n${notes.replace(/\[CLIQUE/g, "\n**[CLIQUE").replace(/(\d)\]/g, "$1]**")}\n\n`; });
  fs.writeFileSync(path.join(__dirname, "guiao.md"), md);
  console.log("ok", n, "slides");
})();
