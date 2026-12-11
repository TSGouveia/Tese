"""Adiciona animações (fade on click) e transições ao apresentacao.pptx.
Objetos com nome 'aN-...' aparecem no clique N (todos os do mesmo N em conjunto)."""
import re, sys, zipfile, shutil, os
from collections import defaultdict

SRC = sys.argv[1] if len(sys.argv) > 1 else "apresentacao.pptx"
TMP = SRC + ".tmp"

def timing(groups):
    nid = [2]
    def i():
        nid[0] += 1
        return nid[0]
    clicks = []
    bld = []
    for n in sorted(groups):
        effs = []
        for k, (spid, is_sp, wipe) in enumerate(groups[n]):
            grp = ' grpId="0"' if is_sp else ''
            if is_sp:
                bld.append(f'<p:bldP spid="{spid}" grpId="0" animBg="1"/>')
            node = "clickEffect" if k == 0 else "withEffect"
            effs.append(
                f'<p:par><p:cTn id="{i()}" presetID="{22 if wipe else 10}" presetClass="entr" presetSubtype="{4 if wipe else 0}" fill="hold"{grp} nodeType="{node}">'
                f'<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                f'<p:set><p:cBhvr><p:cTn id="{i()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
                f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>'
                f'</p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
                f'<p:animEffect transition="in" filter="{'wipe(down)' if wipe else 'fade'}"><p:cBhvr><p:cTn id="{i()}" dur="{600 if wipe else 450}"/>'
                f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:animEffect>'
                f'</p:childTnLst></p:cTn></p:par>')
        clicks.append(
            f'<p:par><p:cTn id="{i()}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>'
            f'<p:par><p:cTn id="{i()}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
            + "".join(effs) + '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>')
    return ('<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
            '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
            + "".join(clicks) +
            '</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
            '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
            '</p:childTnLst></p:cTn></p:par></p:tnLst>'
            + (f'<p:bldLst>{"".join(bld)}</p:bldLst>' if bld else '') + '</p:timing>')

zin = zipfile.ZipFile(SRC)
zout = zipfile.ZipFile(TMP, "w", zipfile.ZIP_DEFLATED)
for item in zin.infolist():
    if item.filename.endswith("/"): continue
    data = zin.read(item.filename)
    if re.match(r"ppt/slides/slide\d+\.xml$", item.filename):
        x = data.decode("utf8")
        groups = defaultdict(list)
        # o pptxgenjs às vezes repete ids (ex.: tabela + texto seguinte); dar ids únicos antes de animar
        seen, nxt = set(), [max(int(i) for i in re.findall(r'<p:cNvPr id="(\d+)"', x)) + 1]
        def uniq(m):
            i = m.group(1)
            if i in seen: i = str(nxt[0]); nxt[0] += 1
            seen.add(i); return f'<p:cNvPr id="{i}"'
        x = re.sub(r'<p:cNvPr id="(\d+)"', uniq, x)
        # elemento de topo: p:sp / p:pic / p:graphicFrame com cNvPr
        for m in re.finditer(r'<p:cNvPr id="(\d+)" name="([^"]*)"', x):
            spid, name = m.groups()
            ks = re.findall(r"<p:(sp|pic|graphicFrame|cxnSp)>", x[:m.start()]); kind = ks[-1] if ks else ""
            g = re.match(r"a(\d+)(?!\d)", name)
            if g:
                groups[int(g.group(1))].append((spid, kind == "sp", "-L" in name))
        x = re.sub(r"<p:transition.*?</p:transition>|<p:transition[^>]*/>", "", x, flags=re.S)
        if 'name="cover-mark"' in x: extra = '<p:transition spd="slow"><p:fade thruBlk="1"/></p:transition>'
        elif 'name="section-mark"' in x: extra = '<p:transition spd="slow"><p:push dir="l"/></p:transition>'
        else: extra = '<p:transition spd="med"><p:fade/></p:transition>'
        if groups:
            extra += timing(groups)
        x = x.replace("</p:clrMapOvr>", "</p:clrMapOvr>" + extra, 1) if "</p:clrMapOvr>" in x else x.replace("</p:sld>", extra + "</p:sld>")
        data = x.encode("utf8")
    zout.writestr(item, data)
zin.close(); zout.close()
shutil.move(TMP, SRC)
print("animated", SRC)
