// Gera apresentacao.pptx + guiao.md
// Animações: qualquer objeto com objectName "aN-..." aparece no clique N (ver animate.py)
// Estilo: sóbrio/académico. Fundo branco, uma cor de destaque, sem ícones nem cartões.
const pptxgen = require("pptxgenjs");
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const FIG = path.join(__dirname, "../../Paper/figures/");
const IMG = path.join(__dirname, "img/");

// ---------- paleta ----------
const TEXT = "1A1A1A", MUTED = "595959", ACC = "2E6CC3", RULE = "BFBFBF", HEAD = "E3ECF7";
const F = "Gill Sans MT";
const NOVA = "4378BB", THEME = path.join(__dirname, "img/theme/");
const W = 13.333, H = 7.5, X0 = 0.6, CW = 12.13; // margem esquerda e largura útil
const FOOT = "Tiago Gouveia  ·  Automatic Generation of Simulation-Based Digital Twins from Asset Administration Shells";

const script = []; // [titulo, notas]

// ---------- referências (da bibliografia do paper, numeradas pela ordem de aparecimento) ----------
const REFS = {
  Khan2025: "M. Q. Khan et al., “Impact of Digital Twins on Real Practices in Manufacturing Industries,” Inventions, vol. 10, 2025.",
  Rocha2024: "A. D. Rocha, M. Arvana, and N. Freitas, “Human-Centric Digital Twin-Driven Approach for Plug-and-Produce in Modular Cyber-Physical Production Systems,” in Proc. IEEE ETFA, 2024.",
  AshtariTalkhestani2019: "B. Ashtari Talkhestani et al., “An architecture of an Intelligent Digital Twin in a Cyber-Physical Production System,” at – Automatisierungstechnik, 2019.",
  Striffler2023: "N. Striffler and T. Voigt, “Concepts and trends of virtual commissioning – A comprehensive review,” J. Manuf. Syst., vol. 71, 2023.",
  Kritzinger2018: "W. Kritzinger et al., “Digital Twin in manufacturing: A categorical literature review and classification,” IFAC-PapersOnLine, vol. 51, 2018.",
  Chowdhury2025: "J. Chowdhury, K. Stockman, and J. D. M. De Kooning, “Automating Asset Generation of Motion Systems from CAD Data in a Game Engine Using FMI,” in Proc. IEEE ICPS, 2025.",
  Alexopoulos2025: "A. Alexopoulos et al., “A Model-Based Approach to Automated Digital Twin Generation in Manufacturing,” in Proc. SEEDA-CECNSM, 2025.",
  Luder2020: "A. Lüder et al., “Generating Industry 4.0 Asset Administration Shells with Data from Engineering Data Logistics,” in Proc. IEEE ETFA, 2020.",
  Gollner2022: "D. Gollner et al., “Use Case Driven Digital Twin Generation,” in Proc. IEEE ICPS, 2022.",
  Gil2024: "S. Gil et al., “Survey on open-source digital twin frameworks – A case study approach,” Softw. Pract. Exper., vol. 54, 2024.",
  Pajpach2025: "M. Pajpach et al., “Asset Administration Shell – Key-enabling technology of interoperability in Industry 4.0,” in Proc. Int. Conf. Cybernetics and Informatics, 2025.",
  "Abdel-Aty2022": "T. A. Abdel-Aty, E. Negri, and S. Galparoli, “Asset Administration Shell in Manufacturing: Applications and Relationship with Digital Twin,” IFAC-PapersOnLine, vol. 55, 2022.",
  Schaper2025: "S. Schaper et al., “Automatic Behavior Simulation Model Generation for Virtual Commissioning of Machine Tools through Engineering Data Integration,” in Proc. IEEE ETFA, 2025.",
  Perez2025: "A. Pérez Vaz et al., “Automated Configuration of BaSyx DataBridge using Standardized Asset Administration Shell Interface Modelling,” in Proc. IEEE ETFA, 2025.",
  Pajpach2023: "M. Pajpach et al., “Design of an Educational-development Platform for Digital Twins using the Interoperability of the OPC UA Standard and Industry 4.0 Components,” in Proc. ICECCME, 2023.",
  Garcia2025: "A. Garcia et al., “AAS to support the Operator as a Service vision,” in Proc. IEEE ETFA, 2025.",
  Alemao2022: "D. Alemão et al., “How to Design Scheduling Solutions for Smart Manufacturing Environments Using RAMI 4.0?,” IEEE Access, vol. 10, 2022.",
  NASA2016: "National Aeronautics and Space Administration, NASA Systems Engineering Handbook, NASA SP-2016-6105 Rev2, 2016.",
  IDTA02005: "Industrial Digital Twin Association, “Submodel Template of the Asset Administration Shell: Provision of Simulation Models” (IDTA 02005), 2022.",
  Drath2008: "R. Drath et al., “AutomationML – The glue for seamless Automation engineering,” in Proc. IEEE ETFA, 2008.",
  Barnard2024: "A. Barnard, “Digital Twin Frameworks: A Comparative Study of AAS, OPC UA, and AML,” in Proc. ICECET, 2024.",
};
const ORDER = [];
// versão curta para o rodapé: sem o título do artigo
const short = r => r.replace(/“[^”]*,” (in )?/, "").replace(/“[^”]*” \((IDTA \d+)\)/, "$1").replace(/NASA Systems Engineering Handbook, /, ""); // chaves pela ordem em que são citadas pela primeira vez

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.title = "Automatic Generation of Simulation-Based Digital Twins from Asset Administration Shells";
  pres.author = "Tiago Gouveia";
  pres.theme = { headFontFace: F, bodyFontFace: F };

  pres.defineSlideMaster({
    title: "CONTENT", background: { color: "FFFFFF" },
    objects: [
      { rect: { x: 0, y: 0, w: W, h: 0.09, fill: { color: "000000" }, line: { color: "000000", width: 0 } } },
      { rect: { x: X0, y: 1.2, w: CW, h: 0.022, fill: { color: NOVA }, line: { color: NOVA, width: 0 } } },
      { image: { path: THEME + "logo.png", x: 11.15, y: 0.3, w: 1.58, h: 0.56 } },
      { rect: { x: 0, y: 7.44, w: W, h: 0.06, fill: { color: NOVA }, line: { color: NOVA, width: 0 } } },
      { rect: { x: X0, y: 7.0, w: CW, h: 0.008, fill: { color: RULE }, line: { color: RULE, width: 0 } } },
      { text: { text: FOOT, options: { x: X0, y: 7.06, w: 10, h: 0.3, fontSize: 10, color: MUTED, fontFace: F, margin: 0, valign: "middle" } } },
    ],
    slideNumber: { x: 12.13, y: 7.06, w: 0.6, h: 0.3, fontSize: 10, color: MUTED, fontFace: F, align: "right", margin: 0 },
  });
  pres.defineSlideMaster({ title: "PLAIN", background: { color: "FFFFFF" }, objects: [] });
  pres.defineSlideMaster({ title: "COVER", background: { color: NOVA }, objects: [
    { image: { path: THEME + "title-bg.png", x: 0, y: 1.25, w: W, h: 6.25 } },
    { rect: { x: 0, y: 0, w: W, h: 1.25, fill: { color: "000000" }, line: { color: "000000", width: 0 } } },
    { image: { path: THEME + "logo-neg.png", x: X0, y: 0.22, w: 2.27, h: 0.81 } },
    { text: { text: "DEPARTMENT OF ELECTRICAL\nAND COMPUTER ENGINEERING", options: { x: 4.6, y: 0.25, w: 5, h: 0.75, fontSize: 14, color: "FFFFFF", fontFace: F, margin: 0, valign: "middle" } } },
  ] });

  const DIM = {};
  for (const dir of [FIG, IMG, THEME]) for (const f of fs.readdirSync(dir)) if (/\.(png|jpe?g)$/i.test(f)) {
    const m = await sharp(path.join(dir, f)).metadata(); DIM[path.resolve(dir, f)] = { w: m.width, h: m.height };
  }
  let n = 0;

  // ---------- helpers ----------
  let cur = null; // slide atual, para as citações
  let SECTION = "", LASTSEC = ""; // secção atual, mostrada no rodapé
  // devolve "[n]" e regista a referência no rodapé do slide atual
  function cite(...keys) {
    const ns = keys.map(k => {
      if (!REFS[k]) throw new Error("referência desconhecida: " + k);
      if (!ORDER.includes(k)) ORDER.push(k);
      if (!cur.refs.includes(k)) cur.refs.push(k);
      return ORDER.indexOf(k) + 1;
    });
    return "[" + ns.join(", ") + "]";
  }
  // rodapé de referências do slide atual (de baixo para cima, acima da linha do footer)
  function flushRefs() {
    if (!cur || !cur.refs.length) return;
    cur.refs.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
    const lh = 0.2, y0 = 6.93 - lh * cur.refs.length;
    hline(cur, X0, y0 - 0.04, 1.8, "x", RULE, 0.5);
    cur.refs.forEach((k, i) => txt(cur, `[${ORDER.indexOf(k) + 1}] ${short(REFS[k])}`,
      { x: X0, y: y0 + i * lh, w: CW, h: lh, fontSize: 9.5, color: MUTED, valign: "middle", fit: "shrink" }));
  }
  function slide(title, notes, plain = false) {
    const cover = plain === "cover";
    const newSec = SECTION !== LASTSEC; LASTSEC = SECTION;
    flushRefs();
    const s = pres.addSlide({ masterName: cover ? "COVER" : plain ? "PLAIN" : "CONTENT" });
    s.refs = []; cur = s;
    if (cover || newSec) s.addText("", { x: 0, y: 0, w: 0.01, h: 0.01, objectName: cover ? "cover-mark" : "section-mark" });
    if (!plain && SECTION) txt(s, SECTION, { x: 6.5, y: 7.06, w: 5.5, h: 0.3, fontSize: 10, color: MUTED, align: "right", valign: "middle" });
    n++;
    if (title) s.addText(title, { x: X0, y: 0.45, w: 10.4, h: 0.65, fontSize: 28, bold: false, fontFace: F,
      color: TEXT, margin: 0, isTextBox: true, valign: "bottom", objectName: "title" });
    s.addNotes(notes);
    script.push([title || (n == 1 ? pres.title : "Thank you"), notes]);
    return s;
  }
  function txt(s, text, o) {
    s.addText(text, Object.assign({ fontFace: F, color: TEXT, margin: 0, isTextBox: true, valign: "top", align: "justify" }, o));
  }
  // justifica só textos longos (>= 100 caracteres); o resto fica à esquerda
  function jal(it) { const s = Array.isArray(it) ? it.join("") : String(it); return "justify"; }
  // texto com uma parte inicial a negrito: [negrito, resto]
  function rich(lead, rest) {
    return lead ? [{ text: lead, options: { bold: true } }, { text: rest }] : rest;
  }
  // lista de pontos; cada item é "texto" ou [negrito, resto]; anims = nome de animação por item
  function bullets(s, items, x, y, w, o = {}) {
    const fs = o.fs || 20, gap = o.gap || 0.9;
    items.forEach((it, i) => {
      const t = Array.isArray(it) ? rich(it[0], it[1]) : it;
      s.addText(t, { x, y: y + i * gap, w, h: gap - 0.05, fontSize: fs, fontFace: F, color: TEXT, margin: 0,
        isTextBox: true, valign: "top", align: jal(it), bullet: { indent: 18 }, paraSpaceAfter: 0,
        objectName: (o.anims ? o.anims[i] : "x") + "-b" + i });
    });
  }
  // lista numerada (número à parte, alinhado)
  function numbered(s, items, x, y, w, o = {}) {
    const fs = o.fs || 20, gap = o.gap || 0.9;
    items.forEach((it, i) => {
      const a = (o.anims ? o.anims[i] : "x");
      txt(s, (o.labels ? o.labels[i] : (i + 1) + "."), { x, y: y + i * gap, w: 0.55, h: gap - 0.05, fontSize: fs, color: ACC, bold: true, objectName: a + "-n" + i });
      const t = Array.isArray(it) ? rich(it[0], it[1]) : it;
      txt(s, t, { x: x + 0.55, y: y + i * gap, w: w - 0.55, h: gap - 0.05, fontSize: fs, align: o.align || jal(it), objectName: a + "-t" + i });
    });
  }
  function hline(s, x, y, w, name = "x", color = RULE, width = 0.75) {
    s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width }, objectName: name + "-ln" });
  }
  function box(s, x, y, w, h, text, name = "x", o = {}) {
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: o.fill || "FFFFFF" }, line: { color: o.line || NOVA, width: 1.25 }, objectName: name + "-box" });
    if (text) txt(s, text, { x: x + 0.1, y, w: w - 0.2, h, fontSize: o.fs || 18, align: "center", valign: "middle", bold: !!o.bold, objectName: name + "-bt" });
  }
  // encaixa a imagem na caixa mantendo a proporção (centrada)
  // mostra uma figura às fatias horizontais: cada fatia [y0, y1, anim] aparece no clique respetivo
  async function layered(s, file, x, y, w, h, bands) {
    const d = DIM[path.resolve(file)];
    const r = Math.min(w / d.w, h / d.h), iw = d.w * r, ih = d.h * r, ix = x + (w - iw) / 2, iy = y + (h - ih) / 2;
    const out = path.join(IMG, "theme", "crops"); fs.mkdirSync(out, { recursive: true });
    for (const [i, [b0, b1, anim]] of bands.entries()) {
      const top = Math.round(b0 * d.h), ht = Math.round(b1 * d.h) - top;
      const f = path.join(out, path.basename(file, ".png") + "_" + i + ".png");
      await sharp(file).extract({ left: 0, top, width: d.w, height: ht }).toFile(f);
      s.addImage({ path: f, x: ix, y: iy + top * r, w: iw, h: ht * r, objectName: anim + "-L" + i });
    }
    return { x: ix, y: iy, w: iw, h: ih };
  }
  // moldura igual para todas as fotos e capturas de ecrã
  function frame(s, r, a = "x") {
    s.addShape(pres.shapes.RECTANGLE, { x: r.x - 0.03, y: r.y - 0.03, w: r.w + 0.06, h: r.h + 0.06,
      fill: { color: "FFFFFF", transparency: 100 }, line: { color: RULE, width: 1 },
      shadow: { type: "outer", blur: 6, offset: 2, angle: 90, opacity: 0.25, color: "000000" }, objectName: a + "-fr" });
  }
  const PHOTO = /\.jpe?g$|unity|basyx_ui|_l1_|blender/i;
  function img(s, file, x, y, w, h, anim, align = "center", noFrame = false) {
    const d = DIM[path.resolve(file)];
    if (!d) throw new Error("sem dimensões: " + file);
    const r = Math.min(w / d.w, h / d.h), iw = d.w * r, ih = d.h * r;
    const ix = align == "left" ? x : x + (w - iw) / 2;
    s.addImage({ path: file, x: ix, y: y + (h - ih) / 2, w: iw, h: ih, objectName: anim + "-img" });
    if (!noFrame && PHOTO.test(file)) frame(s, { x: ix, y: y + (h - ih) / 2, w: iw, h: ih }, anim);
    return { x: ix, y: y + (h - ih) / 2, w: iw, h: ih };
  }
  // contorno de destaque sobre uma região da imagem r (frações 0..1)
  function hl(s, r, fx0, fy0, fx1, fy1, anim) {
    s.addShape(pres.shapes.RECTANGLE, { x: r.x + fx0 * r.w, y: r.y + fy0 * r.h, w: (fx1 - fx0) * r.w, h: (fy1 - fy0) * r.h,
      fill: { color: "FFFFFF", transparency: 100 }, line: { color: ACC, width: 2.5 }, objectName: anim + "-hl" });
  }
  function caption(s, text, x, y, w, name = "x", align = "left") {
    txt(s, text, { x, y, w, h: 0.3, fontSize: 12, color: MUTED, italic: true, align, objectName: name + "-cap" });
  }
  function arrow(s, x1, y1, x2, y2, anim, o = {}) {
    s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001,
      h: Math.abs(y2 - y1) || 0.001, flipV: y2 < y1, flipH: x2 < x1,
      line: { color: o.color || TEXT, width: o.width || 1.5, dashType: o.dash ? "dash" : "solid", endArrowType: "triangle",
        beginArrowType: o.both ? "triangle" : undefined }, objectName: anim + "-arrow" });
  }
  // tabela estática: cabeçalho cinzento claro, só linhas horizontais
  const HB = { type: "solid", pt: 0.75, color: RULE }, NB = { type: "none" };
  function table(s, hdr, rows, x, y, colW, o = {}) {
    const fs = o.fs || 15;
    const data = [hdr.map((t, i) => ({ text: t, options: { bold: true, fill: { color: HEAD }, align: o.align && i ? o.align : "left" } })),
      ...rows.map((r, j) => r.map((t, i) => ({ text: t, options: { bold: i == 0 || (o.boldRow === j), align: o.align && i ? o.align : "left" } })))];
    s.addTable(data, { x, y, w: colW.reduce((a, b) => a + b), colW, fontSize: fs, fontFace: F, color: TEXT,
      rowH: o.rowH || 0.5, valign: "middle", border: [HB, NB, HB, NB], margin: [0, 0.15, 0, 0.15], objectName: o.name || "tbl" });
  }
  // tabela "desenhada" linha a linha, para poder animar linhas
  function rowsTable(s, hdr, rows, x, y, colW, o = {}) {
    const fs = o.fs || 16, rh = o.rowH || 0.6, w = colW.reduce((a, b) => a + b), PAD = 0.18;  // espaço entre colunas
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: rh, fill: { color: HEAD }, line: { color: HEAD, width: 0 }, objectName: "hdr-bg" });
    let cx = x;
    hdr.forEach((t, i) => { txt(s, t, { x: cx + PAD, y, w: colW[i] - 2 * PAD, h: rh, fontSize: fs, bold: true, valign: "middle", align: "left" }); cx += colW[i]; });
    hline(s, x, y, w, "hdr");
    hline(s, x, y + rh, w, "hdr");
    rows.forEach((r, j) => {
      const a = o.anims ? o.anims[j] : "x", ry = y + rh * (j + 1);
      let cx = x;
      r.forEach((t, i) => {
        txt(s, t, { x: cx + PAD, y: ry, w: colW[i] - 2 * PAD, h: rh, fontSize: fs, valign: "middle", align: "left", bold: i == 0,
          italic: !!(o.italic && o.italic(j, i)), objectName: a + "-c" + j + "_" + i });
        cx += colW[i];
      });
      hline(s, x, ry + rh, w, a + "-r" + j);
    });
  }

  // =================== 1. TÍTULO ===================
  {
    const s = slide(null,
`Bom dia a todos. Antes de começar, quero agradecer aos membros do júri: ao Professor João Pedro Oliveira, que preside, e ao Professor Ricardo Peres, que aceitou ser arguente. Agradeço também aos meus orientadores, o Professor André Rocha e o Nelson Freitas.

Sou o Tiago Gouveia e vou apresentar a minha tese, "Automatic Generation of Simulation-Based Digital Twins from Asset Administration Shells".

Em baixo à direita está a ideia toda em duas imagens: à esquerda a bancada real do laboratório, à direita o digital twin dela. A diferença é que ninguém montou este digital twin à mão: foi gerado automaticamente. Nos próximos minutos vou mostrar porque é que isso importa e como funciona.`, "cover");
    const WH = { color: "FFFFFF" }, SOFT = { color: "DCE6F4" };
    txt(s, "AUTOMATIC GENERATION OF SIMULATION-BASED DIGITAL TWINS FROM ASSET ADMINISTRATION SHELLS", Object.assign({ x: 1.24, y: 1.2, w: 10.84, h: 2.3, fontSize: 28, valign: "middle", align: "center" }, WH));
    hline(s, X0, 3.8, CW, "x", "FFFFFF", 1.5);
    txt(s, "TIAGO GOUVEIA", Object.assign({ x: X0, y: 4.05, w: 6.4, h: 0.45, fontSize: 22 }, WH));
    txt(s, "MSc thesis defence", Object.assign({ x: X0, y: 4.5, w: 6.9, h: 0.35, fontSize: 16 }, SOFT));
    txt(s, "NOVA School of Science and Technology", Object.assign({ x: X0, y: 4.85, w: 6.9, h: 0.35, fontSize: 14 }, SOFT));
    txt(s, "Supervisors: André Dionísio Rocha, PhD", Object.assign({ x: X0, y: 5.35, w: 6.9, h: 0.35, fontSize: 14 }, SOFT));
    txt(s, "Nelson Freitas, PhD candidate", Object.assign({ x: X0 + 0.95, y: 5.65, w: 6.9, h: 0.35, fontSize: 14 }, SOFT));
    txt(s, "Jury: João Pedro Abreu de Oliveira, PhD (president)", Object.assign({ x: X0, y: 6.0, w: 6.9, h: 0.35, fontSize: 14 }, SOFT));
    txt(s, "Ricardo Silva Peres, PhD (examiner)", Object.assign({ x: X0 + 0.38, y: 6.3, w: 6.9, h: 0.35, fontSize: 14 }, SOFT));
    txt(s, "18 DECEMBER 2026", Object.assign({ x: X0, y: 6.8, w: 6.9, h: 0.35, fontSize: 14 }, WH));
    // bancada real e gémeo, lado a lado em baixo à direita
    img(s, FIG + "fms_pilot_bench.jpg", 7.43, 4.2, 2.7, 2.6, "x");
    img(s, IMG + "unity_noG.png", 10.33, 4.2, 2.6, 2.6, "x", "left");
  }

  SECTION = "1 · Problem";
  // =================== 3. FÁBRICAS ===================
  {
    const s = slide("Production lines are reconfigured more and more often",
`Começo pelo contexto.
[CLIQUE 1] Hoje as fábricas já não produzem milhões de peças iguais: produzem lotes pequenos, com muita personalização. É a passagem de mass production para mass customization.
[CLIQUE 2] Para acompanhar isto, as linhas tornam-se modulares e reconfiguráveis: conveyors, estações e robôs entram, saem e mudam de sítio conforme o produto.
[CLIQUE 3] E aqui está o custo: cada reconfiguração obriga a fazer de novo o commissioning da linha antes de voltar a produzir. Isso é tempo de paragem e esforço de engenharia, sempre que a linha muda.`);
    const M = [["Small batches,\nhigh variety", `Mass customization replaces mass production ${cite("Rocha2024")}.`],
      ["Modular, reconfigurable lines", `Conveyors, stations and robots are added, removed or moved for each product ${cite("Rocha2024")}.`],
      ["Re-commissioning", `Every change must be validated again before production restarts: downtime and engineering effort ${cite("Striffler2023")}.`]];
    M.forEach(([h, d], i) => {
      const x = X0 + i * 4.15, a = "a" + (i + 1);
      box(s, x, 2.0, 3.6, 1.5, h, a, { fs: 18, bold: true, fill: i == 2 ? HEAD : "FFFFFF" });
      txt(s, d, { x, y: 3.75, w: 3.6, h: 1.4, fontSize: 18, color: MUTED, objectName: a + "-d" });
      if (i < 2) arrow(s, x + 3.65, 2.75, x + 4.1, 2.75, "a" + (i + 2));
    });
  }

  // =================== 4. MANUAL (inclui a definição de DT numa frase; diagrama DM/DS/DT está no backup) ===================
  {
    const s = slide("Today, every change to the line means rebuilding the twin by hand",
`Uma forma de reduzir esse custo é validar a mudança primeiro num digital twin, antes de mexer na linha real.
[CLIQUE 1] Uso a definição de Kritzinger: o sistema físico, à esquerda, e o modelo virtual, à direita, trocam dados automaticamente nos dois sentidos. Os sensor data vão do real para o virtual e os commands voltam do virtual para o real. Se só houvesse o primeiro sentido, seria um digital shadow. É esta ligação bidirecional que permite fazer virtual commissioning e depois continuar a acompanhar a linha real com o mesmo modelo.
O problema é que construir um digital twin destes hoje é quase todo trabalho manual.
[CLIQUE 2] Começa no CAD: é preciso simplificar a geometria, porque o CAD de fabrico tem parafusos e peças internas, e acrescentar os eixos de movimento e a posição dos sensores, que o CAD não traz.
[CLIQUE 3] Depois a cena: é montada à mão num editor, muitas vezes proprietário, e o movimento é programado em scripts.
[CLIQUE 4] Depois o I/O: cada sinal é ligado à mão aos pinos do PLC, e no fim compila-se tudo.
[CLIQUE 5] E quando a linha muda, repete-se o processo todo. Para uma PME, uma pequena ou média empresa sem uma equipa dedicada de simulação, isto simplesmente não compensa.
Naturalmente, outros já tentaram automatizar partes disto. Vejamos o que existe.`);
    // definição de digital twin: físico <-> virtual, automático nos dois sentidos
    { const DY = 1.3, DH = 1.4;
      const rp = img(s, FIG + "fms_pilot_bench.jpg", X0, DY, 2.2, DH, "a1");
      const rv = img(s, IMG + "unity_noG.png", 6.0, DY, 1.9, DH, "a1");
      const ax0 = rp.x + rp.w + 0.15, ax1 = rv.x - 0.15, my = DY + DH / 2;
      arrow(s, ax0, my - 0.22, ax1, my - 0.22, "a1-df", { color: ACC, width: 2 });
      arrow(s, ax1, my + 0.22, ax0, my + 0.22, "a1-db", { color: ACC, width: 2 });
      txt(s, "sensor data", { x: ax0, y: my - 0.55, w: ax1 - ax0, h: 0.3, fontSize: 12, color: MUTED, align: "center", objectName: "a1-dfl" });
      txt(s, "commands", { x: ax0, y: my + 0.27, w: ax1 - ax0, h: 0.3, fontSize: 12, color: MUTED, align: "center", objectName: "a1-dbl" });
      txt(s, rich("Digital twin: ", `physical and virtual asset exchange data automatically, in both directions ${cite("Kritzinger2018")}.`),
        { x: 8.3, y: DY + 0.15, w: 4.43, h: 0.7, fontSize: 16, color: TEXT, align: "left", objectName: "a1-def" });
      txt(s, "Building one today takes these manual steps:", { x: X0, y: 3.15, w: CW, h: 0.4, fontSize: 18, color: MUTED, align: "center", objectName: "a2-intro" }); }
    const steps = [["CAD model", "a2"], ["Simplify geometry,\nadd axes and sensors", "a2"], ["Place in a\n(proprietary) editor", "a3"],
      ["Script the\nmotion", "a3"], ["Map PLC I/O\nby hand", "a4"], ["Compile", "a4"]];
    steps.forEach(([t, a], i) => {
      const x = X0 + i * 2.05;
      box(s, x, 3.7, 1.75, 1.0, t, a + "-s" + i, { fs: 14 });
      if (i < 5) arrow(s, x + 1.77, 4.2, x + 2.03, 4.2, steps[i + 1][1] + "-r" + i);
    });
    [[`Geometry ${cite("Chowdhury2025")}`, 0, 2, "a2"], [`Scene ${cite("Striffler2023")}`, 2, 4, "a3"], [`I/O ${cite("Luder2020")}`, 4, 6, "a4"]].forEach(([l, i0, i1, a]) => {
      const x0 = X0 + i0 * 2.05, x1 = X0 + (i1 - 1) * 2.05 + 1.75;
      hline(s, x0, 4.85, x1 - x0, a + "-g", ACC, 1.5);
      txt(s, l, { x: x0, y: 4.93, w: x1 - x0, h: 0.4, fontSize: 18, bold: true, color: ACC, align: "center", objectName: a + "-gl" });
    });
    // laço: a linha muda -> repetir tudo
    s.addShape(pres.shapes.LINE, { x: X0 + 0.87, y: 5.6, w: 5 * 2.05, h: 0, line: { color: MUTED, width: 1.5, dashType: "dash", endArrowType: "triangle" }, flipH: true, objectName: "a5-loop" });
    txt(s, "when the line changes, everything is repeated", { x: X0, y: 5.7, w: CW, h: 0.4, fontSize: 14, color: MUTED, italic: true, align: "center", objectName: "a5-ll" });
  }

  // =================== 9. TABELA SOTA ===================
  {
    const s = slide("No existing approach combines all five properties",
`Esta tabela resume os trabalhos que mais se aproximam do que eu queria fazer, comparados nos cinco critérios que me interessam.
[CLIQUE 1] Repare-se que nenhum cumpre todos: uns têm física mas cena compilada, outros têm AAS mas só sinais.
[CLIQUE 2] Esta é a linha do meu trabalho, que cumpre os cinco.
Vejamos com mais detalhe os mais próximos.`);
    const hdr = ["Approach", "Open standard", "Unified schema", "Procedural runtime", "Physics", "Live HW sync"];
    const rows = [
      [`Alexopoulos et al. ${cite("Alexopoulos2025")}`, "AML", "Partial", "No", "Yes", "Yes"],
      [`Schaper et al. ${cite("Schaper2025")}`, "AAS / AML", "No", "No", "Yes", "No"],
      [`Chowdhury et al. ${cite("Chowdhury2025")}`, "Proprietary", "No", "Partial", "Yes", "No"],
      [`Pérez Vaz et al. ${cite("Perez2025")}`, "AAS", "No", "No", "No", "Yes"],
      [`Pajpach et al. ${cite("Pajpach2023")}`, "AAS / OPC UA", "No", "No", "Yes", "Yes"],
      [`Garcia et al. ${cite("Garcia2025")}`, "AAS", "No", "No", "No", "Partial"],
    ];
    const colW = [3.0, 1.9, 2.3, 1.9, 1.3, 1.7];
    table(s, hdr, rows, X0, 1.45, colW, { fs: 14, rowH: 0.45, align: "center", name: "a1-tbl" });
    // linha "This work" (aparece no clique 1)
    const yRow = 1.45 + 0.45 * 7 + 0.15;
    let x = X0;
    const ours = ["This work", "AAS (IEC 63278)", "Yes", "Yes", "Yes", "Yes"];
    colW.forEach((w, i) => {
      txt(s, ours[i], { x: x + 0.08, y: yRow, w: w - 0.16, h: 0.5, fontSize: 14, bold: true, valign: "middle",
        align: i ? "center" : "left", color: ACC, objectName: "a2-o" + i });
      x += w;
    });
    hline(s, X0, yRow + 0.5, colW.reduce((a, b) => a + b), "a2", TEXT, 1);
  }

  // =================== TRABALHOS MAIS PRÓXIMOS ===================
  {
    const s = slide("The closest works are strong, but none keeps the AAS live",
`Os três trabalhos mais próximos merecem mais detalhe.
[CLIQUE 1] O Alexopoulos gera a cena a partir de CAD e de AutomationML, ou AML, que é um formato XML normalizado para trocar dados de engenharia de uma fábrica entre ferramentas: a topologia, as ligações aos ficheiros CAD. Depois sincroniza a cena com a fábrica através de um middleware, uma camada de software intermédia. Mas o AML é traduzido para o simulador e a aplicação é compilada antes de correr.
[CLIQUE 2] O Schaper parte de AAS e AML e gera modelos de comportamento para co-simulação FMI. O FMI, Functional Mock-up Interface, é uma norma para trocar modelos de simulação entre ferramentas: cada modelo é exportado como uma FMU, uma espécie de caixa fechada que recebe entradas e devolve saídas, e um orquestrador corre várias em conjunto. Mas serve só para virtual commissioning offline, sem hardware real.
[CLIQUE 3] O Chowdhury extrai a cinemática diretamente do CAD para um motor de jogo. Mas depende de scripts de editor e funciona offline.
Nestas partes, geração a partir de CAD e AML e co-simulação FMI, são mais fortes do que o meu trabalho, e reconheço-o.
A diferença está noutro ponto, e é a lacuna que vem a seguir: aqui o AAS continua a ser a fonte de verdade em runtime, a cena é montada em memória sem compilar, e o mesmo modelo serve virtual commissioning e digital twin.`);
    const W3 = (CW - 2 * 0.4) / 3;
    [[`Alexopoulos et al. ${cite("Alexopoulos2025")}`, "Alexopoulos2025", "rel_alexopoulos.png", "Scene from CAD + AutomationML, live sync.", "AML is translated, the build is compiled."],
     [`Schaper et al. ${cite("Schaper2025")}`, "Schaper2025", null, "Behavior models from engineering data, FMI.", "Offline VC only, no live hardware."],
     [`Chowdhury et al. ${cite("Chowdhury2025")}`, "Chowdhury2025", "rel_chowdhury.png", "Kinematics from CAD into a game engine.", "Editor scripts, offline."]].forEach(([h, key, file, plus, minus], i) => {
      const x = X0 + i * (W3 + 0.4), a = "a" + (i + 1);
      txt(s, h, { x, y: 1.45, w: W3, h: 0.4, fontSize: 18, bold: true, objectName: a + "-h" });
      hline(s, x, 1.9, W3, a + "-l");
      if (file) {  // Schaper: sem figura (o paper só tem diagramas)
        img(s, IMG + file, x, 2.0, W3, 1.75, a);
        txt(s, `Figure from ${cite(key)}`, { x, y: 3.78, w: W3, h: 0.25, fontSize: 10, color: MUTED, italic: true, align: "center", objectName: a + "-c" });
      }
      const ty = file ? 4.1 : 2.05;  // sem figura, o texto sobe
      txt(s, rich("Strength: ", plus), { x, y: ty, w: W3, h: 0.65, fontSize: 15, objectName: a + "-p" });
      txt(s, rich("Limitation: ", minus), { x, y: ty + 0.7, w: W3, h: 0.65, fontSize: 15, color: MUTED, objectName: a + "-m" });
    });
  }

  // =================== 8. LACUNAS ===================
  {
    const s = slide("Four gaps remain, and they share one cause",
`Desta comparação saem quatro lacunas.
[CLIQUE 1] Uma: fragmentação. As ferramentas que tratam a geometria e a cinemática ignoram o I/O, e as ferramentas semânticas ignoram o 3D.
[CLIQUE 2] Duas: quem usa AAS normalmente converte-o em prefabs do simulador, e a partir daí o AAS deixa de mandar. Perde-se a fonte de verdade.
[CLIQUE 3] Três: as cenas continuam a ser compiladas antes de correr. Um ativo novo obriga a reconstruir.
[CLIQUE 4] Quatro: o virtual commissioning e o digital twin ligado à fábrica usam modelos e drivers diferentes.
Repare-se que todas têm a mesma raiz: falta uma descrição única e normalizada de cada ativo, que o simulador use diretamente.`);
    numbered(s, [
      ["Fragmentation. ", `Tools that handle geometry and kinematics ignore I/O and logic. Semantic tools ignore 3D.`],
      ["Lost source of truth. ", `The standard model is translated into simulator objects and is no longer used afterwards.`],
      ["Compiled scenes. ", `Adding an asset requires rebuilding the application.`],
      ["VC and DT are separate. ", `Virtual commissioning and the live twin use different models and drivers.`]],
      X0, 1.6, 11.8, { fs: 18, gap: 0.95, anims: ["a1", "a2", "a3", "a4"], labels: ["G1", "G2", "G3", "G4"] });
  }

  // =================== 7. AAS ===================
  {
    const s = slide("The AAS already describes each asset, but not its behavior",
`E essa descrição normalizada já existe: o Asset Administration Shell, ou AAS, normalizado na IEC 63278 e mantido pela IDTA, a Industrial Digital Twin Association, que junta fabricantes e institutos para definir estes modelos.
A ideia é uma camada administrativa, a shell, à volta do ativo, que dá acesso aos seus dados através de submodelos.
[CLIQUE 1] Os mais comuns já têm templates da IDTA: a chapa de identificação, os dados técnicos e a documentação.
[CLIQUE 2] Para simular e ligar o ativo é preciso mais: como é em 3D, como se mexe, como liga ao PLC, o que faz e onde está na rede.
[CLIQUE 3] Alguns templates cobrem partes disto. O 02026 traz o ficheiro 3D, mas sem eixos nem sensores. O 02005 referencia modelos de simulação, mas como FMUs, ou seja, caixas fechadas que não dizem nada sobre a geometria. O AID, Asset Interfaces Description, descreve como se comunica com o ativo, por exemplo por Modbus ou MQTT, mas não liga esses sinais ao modelo 3D. Cinemática e lógica não têm template.
Ou seja, os ingredientes existem soltos, mas nada junta tudo num AAS que chegue para montar e correr o digital twin. E é daí que vem a minha pergunta.`);
    // esquerda: a "shell" do AAS desenhada à volta do ativo (ideia da figura de Pajpach 2025)
    const SX = X0, SY = 1.55, SW = 5.0, SH = 4.1, th = 0.75, tt = 0.95, c = 0.7, c2 = 0.4;
    s.addShape(pres.shapes.CUSTOM_GEOMETRY, { x: SX, y: SY, w: SW, h: SH, fill: { color: ACC }, line: { color: ACC, width: 0 },
      points: [{ x: c, y: 0 }, { x: SW - c, y: 0 }, { x: SW, y: c }, { x: SW, y: SH }, { x: SW - th, y: SH }, { x: SW - th, y: tt + c2 },
        { x: SW - th - c2, y: tt }, { x: th + c2, y: tt }, { x: th, y: tt + c2 }, { x: th, y: SH }, { x: 0, y: SH }, { x: 0, y: c }, { close: true }],
      objectName: "x-shell" });
    txt(s, "Asset Administration Shell", { x: SX, y: SY + 0.15, w: SW, h: 0.55, fontSize: 18, bold: true, color: "FFFFFF", align: "center", valign: "middle", objectName: "x-shellt" });
    const g = 0.15, AX = SX + th + g, AY = SY + tt + g, AW = SW - 2 * (th + g), AH = SH - tt - g, c3 = c2 - 0.05;
    s.addShape(pres.shapes.CUSTOM_GEOMETRY, { x: AX, y: AY, w: AW, h: AH, fill: { color: "FFFFFF" }, line: { color: ACC, width: 2 },
      points: [{ x: c3, y: 0 }, { x: AW - c3, y: 0 }, { x: AW, y: c3 }, { x: AW, y: AH }, { x: 0, y: AH }, { x: 0, y: c3 }, { close: true }], objectName: "x-assetbox" });
    img(s, IMG + "aas_asset_photo.jpeg", AX + 0.1, AY + 0.4, AW - 0.2, AH - 0.95, "x", "center", true);
    txt(s, "Asset", { x: AX, y: AY + AH - 0.5, w: AW, h: 0.4, fontSize: 16, align: "center", objectName: "x-assetl" });
    txt(s, `Concept adapted from ${cite("Pajpach2025")}`, { x: SX, y: SY + SH + 0.05, w: SW, h: 0.25, fontSize: 10, color: MUTED, italic: true, align: "center", objectName: "x-cap" });
    // direita: submodelos que já existem (IDTA) e os que a simulação precisa
    const RX = X0 + 5.6, RW = CW - 5.6;
    txt(s, "Submodels with IDTA templates", { x: RX, y: 1.5, w: RW, h: 0.3, fontSize: 14, bold: true, color: MUTED, objectName: "a1-h1" });
    ["Digital Nameplate (02006)", "Technical Data (02003)", "Handover Documentation (02004)"].forEach((n, i) =>
      box(s, RX, 1.85 + i * 0.5, RW, 0.42, n, "a1-e" + i, { fs: 15, fill: HEAD, line: RULE }));
    txt(s, "Needed to simulate and connect the asset", { x: RX, y: 3.45, w: RW, h: 0.3, fontSize: 14, bold: true, color: ACC, objectName: "a2-h2" });
    [["Geometry", "02026: mesh only, no pivots or sensors"],
     ["Kinematics", "No template (02005 only wraps FMUs)"],
     ["PLC I/O", "AID: interfaces, not linked to 3D"],
     ["Logic", "No template"],
     ["Network", "AID: largely covered"]].forEach(([n, cov], i) => {
      const y = 3.8 + i * 0.5;
      s.addShape(pres.shapes.RECTANGLE, { x: RX, y, w: RW, h: 0.42, fill: { color: "FFFFFF" }, line: { color: ACC, width: 1.25, dashType: "dash" }, objectName: "a2-m" + i + "-box" });
      txt(s, n, { x: RX + 0.15, y, w: 1.8, h: 0.42, fontSize: 15, bold: true, color: ACC, valign: "middle", objectName: "a2-m" + i + "-t" });
      txt(s, cov, { x: RX + 2.0, y, w: RW - 2.1, h: 0.42, fontSize: 13, color: MUTED, valign: "middle", objectName: "a3-c" + i });
    });
  }

  // =================== 6. RQ ===================
  {
    const s = slide("Research question",
`A pergunta de investigação é esta.
[CLIQUE 1] Será que conseguimos usar a norma da Indústria 4.0, o Asset Administration Shell, para descrever cada máquina uma vez e deixar o digital twin montar-se sozinho, em tempo de execução, sem recompilar nada?
O resto da apresentação é a resposta a esta pergunta.`);
    s.addShape(pres.shapes.RECTANGLE, { x: 1.2, y: 2.3, w: 0.06, h: 2.4, fill: { color: ACC }, line: { color: ACC, width: 0 }, objectName: "a1-bar" });
    txt(s, "How can standardized Asset Administration Shells be used to procedurally assemble and synchronize interactive, simulation-based Digital Twins at runtime?",
      { x: 1.55, y: 2.3, w: 10.2, h: 2.4, fontSize: 30, italic: true, valign: "middle", objectName: "a1-rq" });
  }

  SECTION = "2 · Proposed approach";
  // =================== 10. REQUISITOS ===================
  {
    const s = slide("Eight requirements define what the approach must do",
`Antes de desenhar a solução, defini o que ela tem de cumprir. Sigo a metodologia de especificação do Alemão et al., de 2022: separo requisitos funcionais, FR, o que o sistema tem de fazer, de não funcionais, NFR, os atributos de qualidade. "Shall" quer dizer obrigatório e "should" recomendado.
[CLIQUE 1] Os funcionais: um ativo novo entra sem recompilar, tudo o que é preciso para o simular está num só AAS, a cena é construída a partir do registo e o digital twin mantém-se sincronizado com a máquina, corrigindo o desvio.
[CLIQUE 2] Os não funcionais: pouca latência, escalar com o número de ativos, camadas desacopladas, e modelar um ativo sem programar.
No fim volto a esta lista para ver o que foi cumprido.`);
    rowsTable(s, ["ID", "Requirement"], [
      ["FR1", "New assets shall be registered and instantiated without recompiling the simulation."],
      ["FR2", "All data needed to run an asset shall be described in one standard AAS (AASX package)."],
      ["FR3", "The simulation shall build the scene at startup by querying a registry, without pre-built scenes."],
      ["FR4", "The virtual model shall stay synchronized with the equipment and compensate drift automatically."],
      ["NFR1", "Physical state changes should reach the simulation with minimal latency."],
      ["NFR2", "Registry and storage should scale to a growing number of assets."],
      ["NFR3", "Layers shall be decoupled. A failure in modeling or storage shall not stop the simulation."],
      ["NFR4", "Authoring an asset should not require programming."]],
      X0, 1.45, [1.1, 11.0], { fs: 16, rowH: 0.54, anims: ["a1", "a1", "a1", "a1", "a2", "a2", "a2", "a2"] });
    txt(s, `FR: functional requirement  ·  NFR: non-functional requirement  ·  shall: mandatory  ·  should: recommended  ·  method after Alemão et al. ${cite("Alemao2022")}`,
      { x: X0, y: 6.4, w: CW, h: 0.35, fontSize: 14, color: MUTED });
  }

  // =================== 11. SUBMODELOS ===================
  {
    const s = slide("Five submodels make one AAS enough to simulate an asset",
`Para o AAS chegar, acrescentei-lhe o que falta. Cada ativo tem cinco submodelos.
[CLIQUE 1] VisualStructure: como é? A mesh 3D, ou seja, a malha de triângulos que forma o objeto, e a hierarquia das peças.
BehaviorMapping: como se mexe? Que eixos, até onde, e onde estão os sensores.
VirtualPins: como liga? Os pinos de entrada e saída, com os mesmos nomes do PLC.
ControlLogic: o que faz? Regras simples do tipo "quando este sensor ativa, liga este motor".
NetworkEndpoint: onde está? O IP, a porta e o protocolo do controlador.
Com isto, um único ficheiro chega para simular a máquina. O modelo de dados completo está num slide de backup.`);
    rowsTable(s, ["Submodel", "Content"], [
      ["VisualStructure", "3D mesh and node hierarchy"],
      ["BehaviorMapping", "Motion axes, limits, sensor volumes"],
      ["VirtualPins", "Inputs and outputs, named as in the PLC"],
      ["ControlLogic", "Rules linking events to actions"],
      ["NetworkEndpoint", "IP address, port, protocol"]],
      X0, 1.7, [3.6, 8.5], { fs: 16, rowH: 0.75, anims: Array(5).fill("a1") });
  }

  // =================== 13. ARQUITETURA ===================
  {
    const s = slide("Three decoupled layers: modeling, storage and runtime",
`Para pôr isto a funcionar, a arquitetura tem três camadas mais uma opcional.
[CLIQUE 1] Camada 0, opcional: se não houver modelo 3D, digitaliza-se e limpa-se em Blender.
[CLIQUE 2] Camada 1: uma aplicação sem código onde se descreve o ativo e se gera o AASX, que é o ficheiro de pacote do AAS, como um zip com os submodelos e os ficheiros 3D lá dentro.
[CLIQUE 3] Camada 2: o Eclipse BaSyx, uma implementação open source dos servidores de AAS, guarda os pacotes e o registo diz que ativos existem.
[CLIQUE 4] Camada 3: o runtime em Unity monta a cena e corre em modo simulação ou ligado ao PLC.
As camadas só falam por ficheiros ou APIs, por isso posso trocar qualquer uma, por exemplo o Unity por outro motor, sem mexer nas outras.`);
    await layered(s, IMG + "Arquitetura.drawio.png", X0, 1.45, 4.0, 5.4, [[0, 0.335, "a2"], [0.335, 0.665, "a3"], [0.665, 1, "a4"]]);
    rowsTable(s, ["Layer", "Role"], [
      ["L0", "Digitization (optional): scan the asset and clean the geometry"],
      ["L1", "No-code modeling: describe the asset and export an AASX package"],
      ["L2", "Repository and registry: store the packages and list the assets"],
      ["L3", "Runtime: assemble the scene and run it as VC or DT"]],
      5.0, 1.6, [1.1, 6.6], { fs: 16, rowH: 0.72, anims: ["a1", "a2", "a3", "a4"] });
  }

  // =================== 14. STACK ===================
  {
    const s = slide("Open tools, plus a custom modeling app and PLC firmware",
`Em cada camada usei esta tecnologia, de baixo para cima:
[CLIQUE 1] Blender para a geometria.
[CLIQUE 2] Uma aplicação própria, sem código, para modelar os ativos.
[CLIQUE 3] O BaSyx em Docker para o armazenamento e o registo.
[CLIQUE 4] Unity, um motor de jogo, com o motor de física PhysX, para o runtime.
[CLIQUE 5] E no PLC, firmware feito por mim sobre o FreeRTOS, um sistema operativo de tempo real para microcontroladores.
Tudo com interfaces abertas e a correr numa única máquina.`);
    const r = await layered(s, IMG + "Implementacao_paper.drawio.png", X0, 1.45, 4.0, 5.4,
      [[0, 0.14, "a1"], [0.14, 0.32, "a2"], [0.32, 0.565, "a3"], [0.565, 1, "a4"]]);
    hl(s, r, 0.2, 0.81, 0.8, 0.98, "a5");
    rowsTable(s, ["Layer", "Technology"], [
      ["L0", "Blender (geometry)"], ["L1", "Custom no-code application (asset modeling, AASX export)"],
      ["L2", "Eclipse BaSyx in Docker (repository + registry)"], ["L3", "Unity with PhysX (procedural runtime)"],
      ["PLC", "FreeRTOS firmware (TCP link)"]],
      5.0, 1.6, [1.1, 6.6], { fs: 16, rowH: 0.72, anims: ["a1", "a2", "a3", "a4", "a5"] });
  }

  SECTION = "3 · Implementation";
  // =================== 18. BANCADA ===================
  {
    const s = slide("Validation on a seven-module fischertechnik bench",
`Para validar, usei esta bancada fischertechnik do laboratório. Daqui para a frente vou seguir o caminho de um módulo, desde a peça real até ao digital twin.
[CLIQUE 1] É um circuito fechado: a peça circula de A até F e volta a A.
[CLIQUE 2] Tem três tapetes lineares, dois rotativos, um de translação e uma estação de punção.
[CLIQUE 3] Sensores magnéticos e fins de curso, a 24 volts.
[CLIQUE 4] E é controlada por um PLC Industrial Shields M-DUINO 57R+.`);
    s.addImage({ path: FIG + "fms_pilot_bench.jpg", x: X0, y: 1.45, w: 5.0, h: 5.0, objectName: "photo" });
    frame(s, { x: X0, y: 1.45, w: 5.0, h: 5.0 });
    // percurso A -> F sobre a foto (posições das letras em fração da foto)
    const P = [[0.147, 0.712], [0.23, 0.505], [0.29, 0.34], [0.51, 0.34], [0.74, 0.34], [0.79, 0.5]];
    for (let k = 0; k < P.length - 1; k++) {
      const [x1, y1] = [X0 + P[k][0] * 5, 1.45 + P[k][1] * 5], [x2, y2] = [X0 + P[k + 1][0] * 5, 1.45 + P[k + 1][1] * 5];
      const d = Math.hypot(x2 - x1, y2 - y1), c = 0.24 / d;
      arrow(s, x1 + (x2 - x1) * c, y1 + (y2 - y1) * c, x2 - (x2 - x1) * c, y2 - (y2 - y1) * c, "a1-p" + k, { color: ACC, width: 3 });
    }
    bullets(s, [
      `Modular fischertechnik bench ${cite("Rocha2024")} in a closed loop: the workpiece travels from A to F and back to A.`,
      "7 modules: 3 linear conveyors, 2 rotary, 1 transfer, 1 punching station.",
      "24 V magnetic sensors and limit switches.",
      "Controlled by an Industrial Shields M-DUINO 57R+ PLC."],
      6.6, 1.7, 6.1, { fs: 18, gap: 1.2, anims: ["a1", "a2", "a3", "a4"] });
  }

  // =================== 16. L0 ===================
  {
    const s = slide("L0: a real conveyor becomes a simulation-ready mesh",
`Primeiro passo, na camada 0, com um dos tapetes da bancada.
[CLIQUE 1] Simplifica-se a geometria em Blender.
[CLIQUE 2] Separam-se as peças móveis, com o pivot no eixo real.
[CLIQUE 3] E colocam-se volumes invisíveis exatamente onde estão os sensores físicos.`);
    const IS = 3.9, Y = 1.55;
    s.addImage({ path: FIG + "fms_conveyor_sensors_closeup.jpg", x: X0, y: Y, w: IS, h: IS, objectName: "p1" });
    frame(s, { x: X0, y: Y, w: IS, h: IS });
    caption(s, "Physical conveyor", X0, Y + IS + 0.05, IS);
    arrow(s, X0 + IS + 0.12, Y + IS / 2, X0 + IS + 0.58, Y + IS / 2, "a1");
    const BX = X0 + IS + 0.7;
    s.addImage({ path: FIG + "blender_kLfhitpziL.png", x: BX, y: Y, w: IS, h: IS, objectName: "a1-img" });
    frame(s, { x: BX, y: Y, w: IS, h: IS }, "a1");
    caption(s, "Simplified model in Blender", BX, Y + IS + 0.05, IS, "a1");
    const SX = BX + IS + 0.5;
    numbered(s, ["Decimate the geometry", "Split moving parts, with the pivot on the real axis", "Place sensor volumes where the real sensors are"],
      SX, Y + 0.1, X0 + CW - SX, { fs: 18, gap: 1.3, anims: ["a1", "a2", "a3"], align: "left" });
  }
  // =================== L1 ===================
  {
    const s = slide("L1: the conveyor is described without writing code",
`Na camada 1, o conveyor é descrito numa aplicação no-code.
[CLIQUE 1] O engenheiro dá identidade ao asset, a posição na linha e o endereço de rede do controlador.
[CLIQUE 2] Liga os pinos de sensor aos volumes de deteção e os pinos de atuador aos mecanismos móveis.
[CLIQUE 3] Escreve as regras de controlo num editor visual, e no fim exporta o AASX e publica-o. Em todo este processo não se escreve uma linha de código.`);
    const STEPS = [
      ["Identity and placement", "Name, position in the line and network endpoint, with a live 3D preview."],
      ["Pins", "Sensor pins bound to detection volumes, actuator pins to moving parts, with the PLC names."],
      ["Rules", "Control logic built in a visual editor from triggers, conditions and actions."]];
    STEPS.forEach(([h, d], i) => {
      const a = "a" + (i + 1), y = 1.6 + i * 1.65;
      txt(s, (i + 1) + ".", { x: X0, y, w: 0.45, h: 0.45, fontSize: 18, bold: true, color: ACC, valign: "middle", objectName: a + "-n" });
      txt(s, h, { x: X0 + 0.5, y, w: 3.6, h: 0.45, fontSize: 18, bold: true, valign: "middle", objectName: a + "-h" });
      txt(s, d, { x: X0 + 0.5, y: y + 0.45, w: 3.6, h: 1.15, fontSize: 18, objectName: a + "-d" });
    });
    // fila de cima: as três capturas com a mesma altura
    const TH = 2.11;
    img(s, FIG + "paper_l1_wizard_crop.png", 5.0, 1.5, TH * 1560 / 985, TH, "a1", "left");
    img(s, FIG + "paper_l1_sensors_crop.png", 5.0 + TH * 1560 / 985 + 0.2, 1.5, TH * 460 / 506, TH, "a2", "left");
    img(s, FIG + "paper_l1_actuators_crop.png", 5.0 + TH * (1560 / 985 + 460 / 506) + 0.4, 1.5, TH * 444 / 454, TH, "a2", "left");
    img(s, FIG + "paper_l1_rules_crop.png", 5.0, 4.0, 7.73, 2.75, "a3");
  }

  // =================== L2 ===================
  {
    const s = slide("L2: the AAS is published to Eclipse BaSyx",
`O AAS gerado na camada 1 é publicado no Eclipse BaSyx, a camada 2.
[CLIQUE 1] O repository guarda o pacote e serve os submodels pela REST API normalizada do AAS, ou seja, pedidos HTTP simples definidos na norma.
[CLIQUE 2] O registry diz que assets existem e onde estão. É a ele que o runtime pergunta ao arrancar.
[CLIQUE 3] E, como é tudo standard, qualquer cliente compatível com AAS consegue ver e editar o asset, como esta interface web do BaSyx.`);
    bullets(s, ["Repository: stores the AASX package and serves its submodels over the standard REST API.",
      "Registry: lists the assets that exist. The runtime queries it at startup.",
      "Any AAS-compliant client can browse and edit the asset, e.g. the BaSyx web interface."],
      X0, 1.7, 5.0, { fs: 18, gap: 1.5, anims: ["a1", "a2", "a3"] });
    img(s, FIG + "paper_basyx_ui.png", 5.9, 1.45, 6.8, 5.4, "a1");
  }

  // =================== 19. GÉMEO GERADO ===================
  {
    const s = slide("L3: the runtime builds the scene from the registry in under 3 s",
`Terceiro passo: com o AAS de cada módulo publicado, o runtime arranca e esta é a cena que gera.
Ninguém a montou no editor: o runtime pediu os ativos ao BaSyx e construiu-a em menos de três segundos.`);
    img(s, FIG + "5-unity_annotated.png", X0, 1.45, CW, 4.95, "unity");
    caption(s, "Scene assembled at runtime from the BaSyx registry, without opening the Unity editor and without a rebuild.", X0, 6.45, CW, "x", "center");
  }
  // =================== 20. DEMO ===================
  {
    const s = slide("Demonstration",
`Agora vou mostrar isto a acontecer, na bancada real.
Tenho o runtime a correr com a cena gerada a partir do registry. Vou publicar um módulo novo a partir da aplicação de modelação...
e ele aparece na cena, sem recompilar nada.
Depois passo para modo digital twin, ligado ao PLC, e vemos a peça a andar na bancada e no digital twin ao mesmo tempo.

SE A DEMO FALHAR: carregar no clique seguinte para o vídeo começar a tocar, e narrar por cima. Sem pedir desculpa duas vezes.`);
    numbered(s, ["Runtime running with the bench", "Publish a new AASX from L1", "The module appears, without a rebuild",
      "Connect to the PLC and move a part"], X0, 1.6, 4.7, { fs: 18, gap: 0.9 });
    // o vídeo é inserido depois pelo PowerPoint (insert_video.ps1); aqui fica só o lugar
    s.addShape(pres.shapes.RECTANGLE, { x: 5.6, y: 1.6, w: 7.13, h: 4.01, fill: { color: HEAD }, line: { color: RULE, width: 0 }, objectName: "video-slot" });
    frame(s, { x: 5.6, y: 1.6, w: 7.13, h: 4.01 });
  }

  SECTION = "4 · Results";
  // =================== 20b. TRÊS TESTES ===================
  {
    const s = slide("Three tests, three questions",
`Para avaliar o sistema fiz três testes, cada um a responder a uma pergunta.
[CLIQUE 1] Primeiro: a cena monta-se de forma fiável? Cem arranques a frio.
Segundo: o digital twin fica sincronizado com a bancada real? Duas horas ligado ao PLC.
Terceiro: até onde escala? Layouts gerados de 5 a 1000 módulos.`);
    rowsTable(s, ["Test", "Question", "Method", "Headline result"], [
      ["1. Reliability", "Does the scene build the same way every time?", "100 cold starts", "2.8 s startup (σ = 0.04 s)"],
      ["2. Synchronization", "Does the twin follow the real bench?", "2 h on the real bench", "0 failures in 888 transfers"],
      ["3. Scalability", "How large can the line get?", "5 to 1000 modules", "Real time up to 250 modules"]],
      X0, 1.7, [2.6, 4.2, 2.4, 2.6], { fs: 16, rowH: 0.9, anims: Array(3).fill("a1") });
  }
  // =================== 21. RESULTADOS BANCADA ===================
  {
    const s = slide("Test 1, Reliability: the scene builds in 2.8 s",
`Teste 1, fiabilidade: fiz cem arranques a frio da bancada.
[CLIQUE 1] Demora 2,79 segundos a construir a cena, com um desvio de apenas 4 centésimas, por isso é muito previsível.
Depois corre a quase 500 FPS.
E mesmo o 1% de piores frames fica muito acima dos 60.
[CLIQUE 2] O gráfico mostra a evolução ao longo das corridas: estável.`);
    rowsTable(s, ["Metric", "Value"], [
      ["Startup time", "2.79 s (σ = 0.04 s)"], ["Mean frame rate", "490 FPS"], ["1 % low frame rate", "272 FPS"]],
      X0, 1.7, [2.4, 2.1], { fs: 16, rowH: 0.7, anims: Array(3).fill("a1") });
    img(s, FIG + "paper_fms_timeseries.png", 5.4, 1.4, 7.3, 5.5, "a2");
  }

  // =================== 22. SYNC ===================
  {
    const s = slide("Test 2, Sync: 888 transfers, no failures",
`Teste 2, sincronização, e o teste mais importante: duas horas ligado à bancada real, sem ninguém tocar.
[CLIQUE 1] 888 transferências de peça, zero falhas.
Zero desconexões TCP.
O runtime só acrescenta 2,5 milissegundos, e 6,4 no percentil 99, ou seja, 99% das mensagens demoram menos do que isso.
[CLIQUE 2] O gráfico mostra o desfasamento entre o evento real e o virtual. Os fins de curso estão alinhados a menos de 110 ms. Nos sensores de peça há mais desvio, porque a física do Unity não é igual à realidade. É aí que entra o snapping, que corrige a posição da peça quando o sensor real dispara.`);
    rowsTable(s, ["Metric", "Value"], [
      ["Part transfers", "888 (0 failures)"], ["TCP disconnections", "0"], ["Runtime delay", "2.5 ms (P99: 6.4 ms)"]],
      X0, 1.7, [2.4, 2.3], { fs: 16, rowH: 0.7, anims: Array(3).fill("a1") });
    img(s, FIG + "dt_sync_offsets.png", 5.6, 1.4, 7.1, 5.5, "a2");
  }

  // =================== 23. ESCALA ===================
  {
    const s = slide("Test 3, Scale: real time up to 250 modules",
`Teste 3, escalabilidade: até onde escala? Para isso gerei layouts de 5 a 1000 módulos, cada um com o seu AASX completo.
[CLIQUE 1] O tempo de arranque: até 250 módulos, que já é uma fábrica grande, arranca em 20 segundos. O custo por módulo até desce, porque o custo fixo do motor se dilui.
[CLIQUE 2] Os FPS: a 250 módulos ainda corre a 254 FPS. A partir de 500 degrada, e com 1000 deixa de ser tempo real.
Conclusão: tempo real estável até 250 módulos.`);
    img(s, FIG + "paper_eval_startup.png", X0, 1.4, 5.9, 4.6, "a1");
    img(s, FIG + "paper_eval_fps.png", 6.8, 1.4, 5.9, 4.6, "a2");
  }

  // =================== 24. REQUISITOS ===================
  {
    const s = slide("Seven of the eight requirements are fully met",
`Juntando os três resultados com a demonstração, verifico os requisitos que apresentei no início.
[CLIQUE 1] Os funcionais: novos ativos sem recompilar, tudo num só AAS, cena procedural, e sincronização com correção de drift, ou seja, do desvio que se acumula entre o virtual e o real. Todos cumpridos.
[CLIQUE 2] Os não funcionais: baixa latência e camadas desacopladas, cumpridos. A escala está garantida até 250 módulos.
E o "sem programar" é parcial: só foi demonstrado por mim, não testado com utilizadores.`);
    rowsTable(s, ["ID", "Requirement", "Status", "Evidence"], [
      ["FR1", "New assets without recompiling", "Met", "Demo: asset added through the registry"],
      ["FR2", "Everything described in one AAS", "Met", "Five submodels per asset"],
      ["FR3", "Procedural scene from the registry", "Met", "Bench scene built in 2.79 s"],
      ["FR4", "Synchronization with drift correction", "Met", "Snapping; 0 lost transitions in 2 h"],
      ["NFR1", "Low latency", "Met", "2.5 ms runtime delay (P99 6.4 ms)"],
      ["NFR2", "Scalability", "Met", "Real time up to 250 modules"],
      ["NFR3", "Decoupled layers", "Met", "Layers interact only via files and APIs"],
      ["NFR4", "No programming needed", "Partially", "Shown by the author only, no user study"]],
      X0, 1.45, [1.0, 4.2, 1.5, 5.4], { fs: 16, rowH: 0.5, anims: ["a1", "a1", "a1", "a1", "a2", "a2", "a2", "a2"],
        italic: (j, i) => j == 7 && i == 2 });
    txt(s, "FR: functional requirement  ·  NFR: non-functional requirement", { x: X0, y: 6.15, w: CW, h: 0.35, fontSize: 14, color: MUTED });
  }

  SECTION = "5 · Conclusions";
  // =================== 25. LIMITAÇÕES ===================
  {
    const s = slide("Validated on one bench, with four limitations",
`Há limitações, e prefiro ser eu a dizê-las.
[CLIQUE 1] Não fiz estudo de usabilidade: o "sem código" não foi validado com utilizadores reais.
Só testei numa bancada, com um PLC e um protocolo TCP próprio.
Durante cerca de 13% do tempo há algum pino desalinhado, quase sempre por instantes, por causa das diferenças entre a física simulada e a real.
E acima de 250 módulos o arranque cresce mais do que linearmente.`);
    rowsTable(s, ["Limitation", "Evidence", "Next step"], [
      ["No user study", "No-code tool used only by the author", "Usability study with engineers"],
      ["Narrow validation", "One bench, one PLC, custom TCP protocol", "OPC UA / AID, other PLCs"],
      ["Physics ≠ reality", "12.7 % of the time a pin differs (mostly short transients)", "Calibrate belt speeds from DT logs"],
      ["Startup scaling", "Super-linear above 250 modules", "Threaded cooking, incremental startup"]],
      X0, 1.6, [2.6, 5.2, 4.3], { fs: 16, rowH: 0.95, anims: Array(4).fill("a1") });
  }

  // =================== 26. CONCLUSÕES ===================
  {
    const s = slide("Conclusions",
`Volto então à pergunta do início.
[CLIQUE 1] A principal conclusão é que um AAS normalizado por asset consegue conter tudo o que um digital twin precisa para se montar sozinho em runtime e manter-se sincronizado com a linha real. Isto foi demonstrado para módulos de corpo rígido, como conveyors e estações.
[CLIQUE 2] O que este trabalho acrescenta: o digital twin é construído diretamente a partir do AAS, a cena monta-se a partir do registo e o mesmo modelo serve para virtual commissioning e para o digital twin ligado à fábrica. Este trabalho foi também submetido como artigo ao IEEE Open Journal of the Industrial Electronics Society.
[CLIQUE 3] Como trabalho futuro: OPC UA e outros PLCs, um estudo de usabilidade, ativos mais complexos como robôs, e um arranque incremental ou paralelo.`);
    txt(s, "Main conclusion", { x: X0, y: 1.5, w: 12, h: 0.45, fontSize: 18, bold: true, color: ACC, objectName: "a1-h" });
    s.addShape(pres.shapes.RECTANGLE, { x: X0, y: 2.3, w: 0.06, h: 0.65, fill: { color: ACC }, line: { color: ACC, width: 0 }, objectName: "a1-bar" });
    txt(s, "A standard AAS per asset can carry everything a digital twin needs to build itself at runtime and stay in sync with the real line.",
      { x: X0 + 0.3, y: 2.3, w: CW - 0.3, h: 0.65, fontSize: 17, italic: true, fit: "none", wrap: false, valign: "middle", objectName: "a1-t" });
    txt(s, "Contributions", { x: X0, y: 3.6, w: 6, h: 0.45, fontSize: 18, bold: true, color: ACC, objectName: "a2-h" });
    bullets(s, ["The digital twin is built directly from the AAS", "Scene assembled from the registry, no rebuild",
      "One model for both VC and the live DT", "Journal article submitted to IEEE OJ-IES"], X0, 4.15, 5.9, { fs: 18, gap: 0.6, anims: ["a2", "a2", "a2", "a2"] });
    txt(s, "Future work", { x: 7.0, y: 3.6, w: 5.7, h: 0.45, fontSize: 18, bold: true, color: ACC, objectName: "a3-h" });
    bullets(s, ["OPC UA and other PLCs", "Usability study with engineers", "Robots and other complex assets", "Incremental or parallel startup"],
      7.0, 4.15, 5.7, { fs: 18, gap: 0.6, anims: ["a3", "a3", "a3", "a3"] });
  }

  // =================== 27. OBRIGADO ===================
  {
    const s = slide(null,
`Para terminar, agradeço mais uma vez ao júri, e aos meus orientadores pelo acompanhamento ao longo deste trabalho. Obrigado a todos pela atenção. Fico disponível para as vossas perguntas.

Perguntas prováveis (ver backup e preparacao_defesa.txt):
- Porquê Unity e não Isaac Sim ou Gazebo?
- Porquê não OPC UA?
- Como se compara com Siemens NX MCD / Process Simulate?
- O que acontece se o BaSyx cair durante a execução?
- Porque não usar os templates IDTA (02026, AID)? Ver slide de backup.`, "cover");
    txt(s, "THANK YOU", { x: X0, y: 2.6, w: 11, h: 1.0, fontSize: 44, color: "FFFFFF" });
    hline(s, X0, 3.7, 6.4, "x", "FFFFFF", 1.5);
    txt(s, "Automatic Generation of Simulation-Based Digital Twins from Asset Administration Shells", { x: X0, y: 3.95, w: 11, h: 0.45, fontSize: 18, color: "DCE6F4" });
    txt(s, "Tiago Gouveia", { x: X0, y: 4.4, w: 11, h: 0.45, fontSize: 18, color: "DCE6F4" });
  }

  SECTION = "Backup";
  // =================== BACKUP: ÍNDICE ===================
  // Ordem tem de bater com a ordem em que os backups são criados abaixo; os números são calculados.
  const BK = ["IDTA templates vs. my submodels", "Why Unity?", "Why a custom TCP link, not OPC UA?",
    "Twin or shadow? Who wins?", "Snapping, step by step", "AAS vs. AutomationML vs. OPC UA",
    "Digital model, shadow or twin?", "L1 publication sequence", "Runtime ingestion sequence",
    "BaSyx deployment & failure", "How things were measured", "Bench metric distributions",
    "Why startup is super-linear", "Does it generalize?", "Known weak points", "Asset data model", "Journal article", "References"];
  const IDX = n + 1;
  {
    const s = slide("Backup slides",
`Índice dos slides de backup. Cada linha é um link: clicar salta diretamente para o slide.
Para voltar aqui, escrever ${IDX} e Enter durante a apresentação.`);
    BK.forEach((t, i) => {
      const k = IDX + 1 + i;
      const per = Math.ceil(BK.length / 2), col = Math.floor(i / per), row = i % per, x = X0 + col * 6.2, y = 1.5 + row * 0.56;
      txt(s, String(k), { x, y, w: 0.6, h: 0.5, fontSize: 17, color: MUTED, valign: "middle" });
      s.addText([{ text: t, options: { hyperlink: { slide: String(k) }, color: ACC } }],
        { x: x + 0.65, y, w: 5.3, h: 0.5, fontSize: 17, fontFace: F, margin: 0, valign: "middle", isTextBox: true });
    });
  }

  // ---------- helpers de backup ----------
  function toIndex(s) {
    s.addText([{ text: "Backup index", options: { hyperlink: { slide: String(IDX) }, color: MUTED } }],
      { x: 8.3, y: 7.06, w: 2.0, h: 0.3, fontSize: 10, align: "right", valign: "middle", fontFace: F, margin: 0, isTextBox: true });
  }
  function bslide(title, notes) { const s = slide(title, notes); toIndex(s); return s; }
  // perguntas e respostas: pergunta a negrito, resposta por baixo, separadas por linhas finas
  function qa(s, pairs, cols = 2, y0 = 1.55, h = 2.3) {
    const gap = 0.4, w = (CW - (cols - 1) * gap) / cols;
    pairs.forEach(([q, a], i) => {
      const x = X0 + (i % cols) * (w + gap), y = y0 + Math.floor(i / cols) * h;
      if (i >= cols) hline(s, x, y - 0.12, w);
      txt(s, q, { x, y, w, h: 0.45, fontSize: 18, bold: true });
      txt(s, a, { x, y: y + 0.5, w, h: h - 0.7, fontSize: 16, align: jal(a) });
    });
  }
  function figSlide(title, notes, file, side) {
    const s = bslide(title, notes);
    if (side) {
      img(s, file, X0, 1.4, 8.2, 5.5, "x");
      side.forEach(([h, d], i) => {
        txt(s, h, { x: 9.2, y: 1.6 + i * 1.3, w: 3.5, h: 0.4, fontSize: 17, bold: true });
        txt(s, d, { x: 9.2, y: 2.0 + i * 1.3, w: 3.5, h: 0.8, fontSize: 15, color: MUTED });
      });
    } else img(s, file, X0, 1.4, CW, 5.5, "x");
    return s;
  }

  // =================== 29. BACKUP IDTA ===================
  {
    const s = bslide("My submodels vs. existing IDTA templates",
`Slide de backup, só se perguntarem pelos templates IDTA.
O meu esquema antecede ou complementa estes templates. O que já está coberto, o 3D pelo 02026, a rede pelo AID e AIMC e a identidade pelo Nameplate, pode ser migrado.
O que falta propor à IDTA é a cinemática, os volumes de sensor e a lógica.`);
    table(s, ["My submodel", "Closest IDTA template", "Coverage"], [
      ["VisualStructure", "02026 Provision of 3D Models", "3D file: yes. Pivots and sensor volumes: no"],
      ["BehaviorMapping", `02005 Simulation Models (FMU) ${cite("IDTA02005")}`, "No: an FMU is a black box"],
      ["VirtualPins", "02017 AID + 02027 AIMC", "Partial: interfaces, not linked to 3D"],
      ["ControlLogic", "02020 Capability Description", "No"],
      ["NetworkEndpoint", "02017 AID", "Almost fully"],
      ["(identity)", "02006 Digital Nameplate", "Yes: should be adopted"]],
      X0, 1.6, [2.9, 4.4, 4.8], { fs: 16, rowH: 0.62 });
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
    table(s, ["Engine / tool", "License", "Runtime asset loading", "Physics", "Fit for this work"], [
      ["Unity (chosen)", "Free for research", "Yes (glTF/GLB at runtime)", "PhysX", "Procedural scene, light hardware"],
      ["NVIDIA Isaac Sim", "Free, RTX GPU needed", "Yes (USD)", "PhysX 5", "Heavy, robotics-oriented"],
      ["Gazebo", "Open source", "Yes (SDF)", "ODE / DART / Bullet", "ROS-centric"],
      ["Godot", "Open source", "Yes", "Godot / Jolt", "Smaller industrial ecosystem"],
      ["NX MCD / Process Simulate", "Commercial", "Editor-based", "Yes", "License cost for SMEs"],
      ["Visual Components / FACTORY I/O", "Commercial", "Component libraries", "Yes", "Closed model formats"]],
      X0, 1.6, [3.1, 2.2, 2.6, 1.9, 2.3], { fs: 14, rowH: 0.58, boldRow: 0 });
    txt(s, "The layers are decoupled, so replacing Unity would only affect L3.", { x: X0, y: 6.3, w: 12, h: 0.4, fontSize: 16, color: MUTED });
  }

  // =================== 31. TCP vs OPC UA ===================
  figSlide("Why a custom TCP link, not OPC UA?",
`Porquê TCP próprio e não OPC UA?
O PLC é um ATmega2560 com um W5500: tem 8 KB de RAM. Um servidor OPC UA completo não cabe aí.
O firmware usa FreeRTOS para separar tarefas: rede, leitura de I/O e execução de skills, com tempos previsíveis.
O protocolo é mínimo: os comandos de atuação vão por um endpoint HTTP REST no PLC, e a telemetria dos sensores vem num stream TCP de baixa latência.
OPC UA e o AID (IDTA 02017) são o passo seguinte: o NetworkEndpoint já guarda o protocolo, por isso trocar o transporte não muda o resto da arquitetura.`,
    IMG + "arduino_freertos_sequence.drawio.png",
    [["ATmega2560 + W5500", "8 KB of RAM: not enough for a full OPC UA server"], ["FreeRTOS tasks", "Network, I/O and skills, with predictable timing"],
     ["Minimal protocol", "Commands via HTTP REST, sensor telemetry via a TCP stream"], ["Replaceable", "NetworkEndpoint stores the protocol, and OPC UA or AID is the next step"]]);

  // =================== 32. TWIN OU SHADOW ===================
  {
    const s = bslide("Twin or shadow? And who wins a disagreement?",
`É mesmo um digital twin ou só um digital shadow?
É bidirecional: o digital twin pede skills ao PLC (1036 pedidos no teste de 2 horas) e recebe a telemetria. O PLC continua a ser o executor final, por segurança.
Quem ganha quando discordam? Hoje o físico, através do snapping. Não há arbitragem formal, e isso está assumido como limitação antes de usar em equipamento com risco.
Em modo DT a lógica corre no PLC. Em modo VC a ControlLogic corre localmente, no rule engine, a cada 100 ms.`);
    qa(s, [
      ["Is it really bidirectional?", "Yes. The twin requests skills from the PLC (1036 requests in 2 h) and receives every input transition (4736, none lost)."],
      ["Who executes the logic?", "In DT mode, the PLC, for safety. In VC mode, the ControlLogic rule engine, every 100 ms."],
      ["Who wins when they disagree?", "The physical side. Snapping moves the virtual part when the real sensor fires."],
      ["Limitation", "There is no formal arbitration yet. It would be needed before use on equipment with safety risk."]]);
  }

  // =================== 33. SNAPPING ===================
  {
    const s = bslide("Snapping, step by step",
`Como funciona o snapping, passo a passo.
Um: a peça virtual anda pela física do Unity, que não é exatamente igual à real.
Dois: o sensor real dispara e o PLC envia a transição.
Três: se a peça virtual ainda não chegou, ou já passou, salta para a posição do sensor.
Quatro: a correção é registada. A mediana foi 15% do comprimento de um tapete.
Os fins de curso, que são acionados por relé, ficam a menos de 110 ms. Os sensores de peça dependem da física e chegam a 322 ms no P95.`);
    numbered(s, [
      ["The virtual part moves, ", "driven by PhysX belt contact."],
      ["The real sensor fires ", "and the PLC sends the input transition."],
      ["The part snaps: ", "if it has not arrived yet, or has already passed, it jumps to the sensor position."],
      ["The correction is logged."]].map(x => x.length == 1 ? [x[0], ""] : x), X0, 1.6, 6.6, { fs: 18, gap: 1.05 });
    table(s, ["Measurement", "Value"], [
      ["Limit switches, |median| offset", "≤ 110 ms"], ["Workpiece sensors, P95 offset", "322 ms"], ["Median snap correction", "15 % of a conveyor"]],
      7.6, 1.6, [3.3, 1.8], { fs: 15, rowH: 0.6 });
  }

  // =================== 34. AAS vs AML vs OPC UA ===================
  {
    const s = bslide("AAS vs. AutomationML vs. OPC UA",
`Porquê AAS e não AutomationML ou OPC UA?
O AutomationML é um formato de engenharia em ficheiro: ótimo para trocar dados entre ferramentas, mas sem API de runtime nem registo.
O OPC UA trata do transporte e do modelo de informação em tempo real, mas não descreve geometria nem cinemática.
O AAS tem API REST, registo para descoberta e é o padrão da Indústria 4.0.
Não são concorrentes: o AML pode ser fonte na L0/L1 e o OPC UA pode substituir o meu TCP.`);
    table(s, ["", "AutomationML", "AAS", "OPC UA"], [
      ["Purpose", "Engineering data exchange (file)", "Digital description of an asset, served live", "Real-time communication"],
      ["Runtime API", "No", "REST API + registry", "Live data and methods"],
      ["Geometry / kinematics", "Plant topology, CAD links", "Through submodels", "No"],
      ["Notes", "No discovery registry", "IEC 63278, submodel per concern", "Heavy for small PLCs"],
      ["Role in this work", "Possible input for L0 / L1", "Source of truth (chosen)", "Could replace the custom TCP link"]],
      X0, 1.5, [2.8, 3.1, 3.1, 3.1], { fs: 16, rowH: 0.64 });
    txt(s, "The three standards are complementary rather than competing.", { x: X0, y: 5.55, w: CW, h: 0.35, fontSize: 14, color: MUTED });
  }

  // =================== 35. DM / DS / DT ===================
  {
    const s = bslide("Digital model, shadow or twin?",
`Classificação de Kritzinger, se perguntarem pela definição.
Um digital model é só uma cópia: os dados passam à mão nos dois sentidos.
Uma digital shadow recebe dados da fábrica automaticamente, mas não manda nada de volta.
Só o digital twin tem as duas direções automáticas. O meu sistema pede skills ao PLC e recebe a telemetria, por isso é um digital twin.`);
    const R = [["Digital model", false, false], ["Digital shadow", true, false], ["Digital twin", true, true]];
    R.forEach(([name, fw, bw], i) => {
      const y = 1.55 + i * 1.32, a = "x" + i;
      txt(s, name, { x: X0, y: y + 0.3, w: 3, h: 0.5, fontSize: 18, bold: true });
      box(s, 3.6, y, 2.2, 1.0, "Physical object", a, { fs: 18 });
      box(s, 9.0, y, 2.2, 1.0, "Virtual object", a, { fs: 18 });
      arrow(s, 5.9, y + 0.33, 8.9, y + 0.33, a + "f", { dash: !fw, color: fw ? TEXT : MUTED });
      arrow(s, 8.9, y + 0.72, 5.9, y + 0.72, a + "b", { dash: !bw, color: bw ? TEXT : MUTED });
      txt(s, fw ? "automatic" : "manual", { x: 5.9, y: y - 0.02, w: 3.0, h: 0.3, fontSize: 12, color: MUTED, align: "center" });
      txt(s, bw ? "automatic" : "manual", { x: 5.9, y: y + 0.76, w: 3.0, h: 0.3, fontSize: 12, color: MUTED, align: "center" });
    });
    txt(s, `Classification after Kritzinger et al. ${cite("Kritzinger2018")}`, { x: X0, y: 5.4, w: CW, h: 0.35, fontSize: 14, color: MUTED, italic: true });
  }

  // =================== 36-38. FIGURAS ===================
  figSlide("L1: publication sequence",
`Sequência da camada 1: o utilizador importa o GLB, configura pinos, comportamento e regras, a aplicação valida o esquema, gera o AASX, faz upload para o repositório e regista os endpoints no registo.
A validação apanha erros de esquema, mas não erros de cablagem física.`,
    IMG + "sequence_layer1_paper.png",
    [["Import and configure", "GLB, pins, behavior, rules"], ["Validate", "Schema errors, not wiring errors"],
     ["Export AASX", "One package per asset"], ["Publish", "Upload and register endpoints"]]);

  figSlide("Runtime: ingestion sequence",
`Sequência do runtime: no arranque, pergunta ao registo que ativos existem. Para cada um, uma coroutine resolve os submodelos, põe os pinos num estado seguro, lê a VisualStructure e o endpoint, e descarrega as meshes pelo endpoint /attachment.
Depois instancia nós, colliders e controladores e liga os pinos. Só no fim liga ao PLC, se estiver em modo DT.`,
    IMG + "unity_runtime_sequence.png",
    [["Query the registry", "Which assets exist?"], ["One coroutine per asset", "Submodels, safe pin state"],
     ["Download meshes", "GLB via /attachment"], ["Build and bind", "Nodes, colliders, controllers, pins"]]);

  figSlide("BaSyx deployment, and what if it fails?",
`Topologia do BaSyx em Docker: repositório de AAS, repositório de submodelos, registos e a UI web, com MongoDB.
E se o BaSyx cair a meio? O runtime continua com o que já carregou, porque a cena está em memória, e a sincronização com o PLC não passa pelo BaSyx. Só não se conseguem adicionar ativos novos até voltar.`,
    IMG + "basyx_docker_topology.drawio.png",
    [["Docker stack", "AAS and submodel repositories, registries, web UI, MongoDB"], ["If BaSyx goes down", "The scene keeps running: it is in memory"],
     ["PLC sync unaffected", "The TCP link does not go through BaSyx"], ["What is lost", "No new assets until BaSyx is back"]]);

  // =================== 39. MEDIÇÕES ===================
  {
    const s = bslide("How things were measured",
`Como foram feitas as medições.
Latência: tudo carimbado no relógio do PC. Por isso os 2,5 ms são o atraso do runtime, entre receber a mensagem e despachá-la. A rede não está isolada. Medir one-way com relógios sincronizados é trabalho futuro.
Zero transições perdidas: comparei a sequência esperada de inputs, dada pelo circuito, com a recebida.
Os 12,7%: fração do tempo em que pelo menos um pino virtual difere do físico. A maioria são transientes curtos, e só 13 duraram 3 s ou mais.
Hardware: ter de cor CPU, GPU, RAM, versão do Unity e do BaSyx.`);
    qa(s, [
      ["Latency: 2.5 ms (P99 6.4 ms)", "All timestamps on the PC clock: runtime delay from reception to dispatch. The network share is not isolated. One-way latency with synced clocks is future work."],
      ["0 lost transitions", "The expected input sequence of the closed loop was compared with the received one: 4736 transitions, none missing."],
      ["12.7 % misaligned", "Share of time with at least one pin differing. Mostly short transients, only 13 lasted 3 s or more."],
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
    img(s, FIG + "eval_correlation_matrix.png", X0, 1.4, 5.6, 5.5, "x");
    [["Cause", "Ingestion advances one step per frame on the main thread: the number of steps grows with N, and each frame gets heavier as the scene grows."],
      ["Also on the main thread", "Collider cooking and physics with many bodies."],
      ["Possible fixes", "Threaded collider cooking, DOTS, culling, incremental or parallel startup."],
      ["Caveat", "Mostly identical modules (a punch every 5 conveyors). Real plants are more varied."]].forEach(([h, d], i) => {
      txt(s, h, { x: 6.6, y: 1.6 + i * 1.32, w: 6.1, h: 0.4, fontSize: 17, bold: true });
      txt(s, d, { x: 6.6, y: 2.0 + i * 1.32, w: 6.1, h: 0.85, fontSize: 15 });
    });
  }

  // =================== 42. GENERALIZAÇÃO ===================
  {
    const s = bslide("Does it generalize?",
`Funciona noutros casos?
Robô de 6 eixos: ainda não. O BehaviorMapping só tem movimentos simples, lineares e rotativos, sem cadeias cinemáticas. Teria de evoluir, ou ligar-se a um URDF ou ao 02026.
Outros PLCs: basta respeitar o protocolo do NetworkEndpoint. Com OPC UA ou AID seria genérico.
Quem cria o AAS na vida real? Idealmente o fabricante entrega o AASX com a máquina e o integrador só o publica.
Processos contínuos: fora do âmbito, a física de corpos rígidos não os representa. Exigiriam co-simulação FMI, via IDTA 02005.
Segurança: TCP e HTTP sem cifra nem autenticação. Trabalho futuro.`);
    qa(s, [
      ["6-axis robots?", "Not yet: only linear and rotary motions, no kinematic chains. BehaviorMapping would need to be extended, or linked to URDF / 02026."],
      ["Other PLCs (Siemens, Beckhoff)?", "Any PLC that speaks the NetworkEndpoint protocol. With OPC UA / AID it becomes generic."],
      ["Who writes the AAS?", "Ideally the vendor ships the AASX with the machine and the integrator only publishes it."],
      ["Continuous processes?", "Out of scope for rigid-body physics. They would need FMI co-simulation (IDTA 02005)."],
      ["Security?", "TCP and HTTP are neither encrypted nor authenticated. Future work."],
      ["Browser / cloud?", "The layers are decoupled: L3 could be another engine, e.g. WebGL."]], 3, 1.55, 2.6);
  }

  // =================== 43. PONTOS FRACOS ===================
  {
    const s = bslide("Known weak points",
`Os pontos fracos, ditos antes que os apontem.
Uma só bancada, uma peça de cada vez, um PLC.
Sem utilizadores no teste do no-code.
Sem comparação quantitativa com a modelação manual: não sei dizer quanto tempo poupa.
O esquema é próprio, não normalizado. Ver o slide dos templates IDTA.
Se começasse hoje: partia dos templates 02026, 02017 e Nameplate e só criava o que falta, e media a latência one-way desde o início.`);
    bullets(s, ["One bench, one part at a time, one PLC", "No users in the no-code evaluation",
      "No time comparison against manual modeling", "Own schema, not (yet) standardized"], X0, 1.6, 6.3, { fs: 19, gap: 0.85 });
    txt(s, "What I would do differently", { x: 7.4, y: 1.55, w: 5.3, h: 0.5, fontSize: 19, bold: true });
    bullets(s, ["Start from IDTA 02026, 02017 and the Digital Nameplate, and only add what is missing",
      "Measure one-way latency with synchronized clocks from the start", "Time a manual module build against an L1 build"],
      7.4, 2.15, 5.3, { fs: 17, gap: 1.0 });
  }

  // =================== BACKUP: MODELO DE DADOS ===================
  figSlide("Asset data model",
`Este é o modelo de dados completo. Não vou entrar em todos os campos.
O importante é ver que os pinos virtuais são o centro: ligam o comportamento à lógica e à rede.
É isso que permite trocar entre simulação e PLC real sem mudar nada no modelo.`,
    IMG + "modelo_dados.png");

  // =================== BACKUP: REFERÊNCIAS ===================
  {
    {
    const s = bslide("Journal article (submitted)",
`Artigo submetido ao IEEE Open Journal of the Industrial Electronics Society, com o Nelson Freitas e o André Rocha. Cobre o mesmo trabalho e os mesmos três testes.`);
    s.addImage({ path: THEME + "paper_p1.png", x: X0, y: 1.45, w: 4.1, h: 5.3 });
    frame(s, { x: X0, y: 1.45, w: 4.1, h: 5.3 });
    txt(s, "Automatic Generation of Simulation-Based Digital Twins From Asset Administration Shells", { x: 5.3, y: 1.6, w: 7.4, h: 1.0, fontSize: 22, bold: true });
    txt(s, "T. Gouveia, N. Freitas, A. D. Rocha", { x: 5.3, y: 2.75, w: 7.4, h: 0.45, fontSize: 18 });
    txt(s, "Submitted to the IEEE Open Journal of the Industrial Electronics Society", { x: 5.3, y: 3.25, w: 7.4, h: 0.45, fontSize: 18, italic: true, color: MUTED });
    bullets(s, ["Same framework and three-layer architecture", "Same three tests: 2.79 s startup, 888 transfers without failures, real time up to 250 modules"], 5.3, 4.2, 7.4, { fs: 18, gap: 0.8 });
    }
    const s = bslide("References",
`Lista completa das referências citadas nos slides, pela ordem em que aparecem. Mesma bibliografia do paper.`);
    const half = Math.ceil(ORDER.length / 2);
    [ORDER.slice(0, half), ORDER.slice(half)].forEach((col, c) => {
      col.forEach((k, i) => txt(s, `[${ORDER.indexOf(k) + 1}] ${REFS[k]}`,
        { x: X0 + c * 6.2, y: 1.45 + i * 0.49, w: 5.95, h: 0.47, fontSize: 9.5, valign: "top" }));
    });
  }
  flushRefs(); cur = null;

  if (n != IDX + BK.length) throw new Error(`índice de backup desalinhado: ${n} slides, esperado ${IDX + BK.length}`);
  await pres.writeFile({ fileName: process.env.OUT || path.join(__dirname, "apresentacao_v3.pptx") });

  // ---------- guião ----------
  let md = "# Guião da apresentação\n\nCada `[CLIQUE n]` corresponde a um clique: faz aparecer o elemento seguinte do slide.\n\n";
  script.forEach(([t, notes], i) => { md += `## Slide ${i + 1}: ${t}\n\n${notes.replace(/\[CLIQUE/g, "\n**[CLIQUE").replace(/(\d)\]/g, "$1]**")}\n\n`; });
  fs.writeFileSync(path.join(__dirname, "guiao_v3.md"), md);
  console.log("ok", n, "slides");
})();
