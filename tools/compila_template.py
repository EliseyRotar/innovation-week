"""Compila il template Innovation Week 26-27 con i contenuti del progetto SafeZone (BASF).

Uso:  python3 tools/compila_template.py
Input:  materiali/template_originale.pptx, brand/*.png
Output: consegne/Innovationweek_26-27_TeamCatalyst_SafeZone.pptx
"""
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Pt

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "materiali" / "template_originale.pptx"
OUT = ROOT / "consegne" / "Innovationweek_26-27_TeamCatalyst_SafeZone.pptx"
BASF_LOGO = ROOT / "brand" / "basf_logo.png"
SZ_LOGO = ROOT / "brand" / "safezone_logo.png"
SZ_ICON = ROOT / "brand" / "safezone_icon.png"

TEAM = "TEAM CATALYST"
FONT = "Arial"
NAVY = RGBColor(0x0B, 0x1F, 0x3A)
INK = RGBColor(0x1F, 0x29, 0x37)
GREY = RGBColor(0x55, 0x5F, 0x6D)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
YELLOW = RGBColor(0xFF, 0xC4, 0x00)
AMBER = RGBColor(0xD9, 0x8E, 0x04)
RED = RGBColor(0xC5, 0x00, 0x22)
# palette BASF
B_DARKBLUE = RGBColor(0x00, 0x4A, 0x96)
B_LIGHTBLUE = RGBColor(0x21, 0xA0, 0xD2)
B_GREEN = RGBColor(0x65, 0xAC, 0x1E)
B_DARKGREEN = RGBColor(0x00, 0x79, 0x3A)
B_ORANGE = RGBColor(0xF3, 0x95, 0x00)
B_RED = RGBColor(0xC5, 0x00, 0x22)

M = 914400  # EMU per pollice
SCALE = 1.35  # la slide è 20" di larghezza: i testi vanno ingranditi


def E(x):
    return Emu(int(x))


# ---------------------------------------------------------------- helpers

def remove(shape):
    el = shape._element
    el.getparent().remove(el)


def find(slide, shape_id):
    def walk(shapes):
        for sh in shapes:
            if sh.shape_id == shape_id:
                return sh
            if sh.shape_type == 6:
                r = walk(sh.shapes)
                if r is not None:
                    return r
        return None
    r = walk(slide.shapes)
    if r is None:
        raise KeyError(shape_id)
    return r


def set_text(shape, text, size=None, bold=None, color=None, align=None):
    """Sostituisce il testo mantenendo la formattazione della prima run (font, colore, dimensione)."""
    import copy
    tf = shape.text_frame
    paras = tf.paragraphs
    rpr = None
    for p in paras:
        for r in p.runs:
            rpr = r._r.find("{http://schemas.openxmlformats.org/drawingml/2006/main}rPr")
            break
        if rpr is not None:
            break
    rpr = copy.deepcopy(rpr) if rpr is not None else None
    p0 = paras[0]._p
    for p in paras[1:]:
        p._p.getparent().remove(p._p)
    tmpl = copy.deepcopy(p0)
    for child in list(tmpl):
        if not child.tag.endswith("}pPr"):
            tmpl.remove(child)
    parent = p0.getparent()
    idx = list(parent).index(p0)
    parent.remove(p0)
    for i, line in enumerate(text.split("\n")):
        np_ = copy.deepcopy(tmpl)
        parent.insert(idx + i, np_)
    for para, line in zip(tf.paragraphs, text.split("\n")):
        r = para.add_run()
        if rpr is not None:
            old = r._r.find("{http://schemas.openxmlformats.org/drawingml/2006/main}rPr")
            if old is not None:
                r._r.remove(old)
            r._r.insert(0, copy.deepcopy(rpr))
        r.text = line
        if align is not None:
            para.alignment = align
        if size:
            r.font.size = Pt(size)
        if bold is not None:
            r.font.bold = bold
        if color is not None:
            r.font.color.rgb = color


def add_text(slide, x, y, w, h, paras, size=12, color=INK, bold=False, align=PP_ALIGN.LEFT,
             anchor=MSO_ANCHOR.TOP, font=FONT, spacing=1.0, space_after=3):
    """paras: lista di stringhe o liste di run (testo, {bold, color, size, italic})."""
    tb = slide.shapes.add_textbox(E(x), E(y), E(w), E(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = E(0.05 * M)
    tf.margin_top = tf.margin_bottom = E(0.03 * M)
    first = True
    for para in paras:
        p = tf.paragraphs[0] if first else tf.add_paragraph()
        first = False
        p.alignment = align
        p.line_spacing = spacing
        p.space_after = Pt(space_after)
        runs = para if isinstance(para, list) else [(para, {})]
        for txt, st in runs:
            r = p.add_run()
            r.text = txt
            f = r.font
            f.name = font
            f.size = Pt(round(st.get("size", size) * SCALE, 1))
            f.bold = st.get("bold", bold)
            f.italic = st.get("italic", False)
            f.color.rgb = st.get("color", color)
    return tb


def add_box(slide, x, y, w, h, fill=WHITE, line=None, radius=0.08, shape=MSO_SHAPE.ROUNDED_RECTANGLE, line_w=1.5):
    s = slide.shapes.add_shape(shape, E(x), E(y), E(w), E(h))
    if shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        s.adjustments[0] = radius
    if fill is None:
        s.fill.background()
    else:
        s.fill.solid()
        s.fill.fore_color.rgb = fill
    if line is None:
        s.line.fill.background()
    else:
        s.line.color.rgb = line
        s.line.width = Pt(line_w)
    s.shadow.inherit = False
    s.text_frame.text = ""
    return s


def add_arrow(slide, x1, y1, x2, y2, color=NAVY, width=2.5):
    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, E(x1), E(y1), E(x2), E(y2))
    c.line.color.rgb = color
    c.line.width = Pt(width)
    ln = c.line._get_or_add_ln()
    from lxml import etree
    tail = etree.SubElement(ln, "{http://schemas.openxmlformats.org/drawingml/2006/main}tailEnd")
    tail.set("type", "triangle")
    tail.set("w", "med")
    tail.set("len", "med")
    return c


def add_picture_fit(slide, path, x, y, w, h, scale=0.8):
    from PIL import Image
    iw, ih = Image.open(path).size
    bw, bh = w * scale, h * scale
    r = min(bw / iw, bh / ih)
    pw, ph = iw * r, ih * r
    return slide.shapes.add_picture(str(path), E(x + (w - pw) / 2), E(y + (h - ph) / 2), E(pw), E(ph))


def bbox(sh):
    return sh.left, sh.top, sh.width, sh.height


def replace_logo_placeholders(slide):
    for sh in list(slide.shapes):
        if sh.has_text_frame and "INSERIRE LOGO AZIENDA" in sh.text_frame.text:
            cx = sh.left + sh.width / 2
            cy = sh.top + sh.height / 2
            best = None
            for g in slide.shapes:
                if g.shape_type == 6 and g.left <= cx <= g.left + g.width and g.top <= cy <= g.top + g.height:
                    if best is None or g.width * g.height < best.width * best.height:
                        best = g
            x, y, w, h = bbox(best) if best is not None else bbox(sh)
            remove(sh)
            add_picture_fit(slide, BASF_LOGO, x, y, w, h, scale=0.72)


def replace_group_name(slide):
    for sh in slide.shapes:
        if sh.has_text_frame and "INSERIRE NOME DEL GRUPPO" in sh.text_frame.text:
            set_text(sh, TEAM)
        if sh.shape_type == 6:
            for c in sh.shapes:
                if c.has_text_frame and "INSERIRE NOME DEL GRUPPO" in c.text_frame.text:
                    set_text(c, TEAM)


def card(slide, x, y, w, h, title, body, color, title_size=15, body_size=11.5, header_h=0.55 * M):
    add_box(slide, x, y, w, h, fill=WHITE, line=color, radius=0.06, line_w=2)
    add_box(slide, x, y, w, header_h, fill=color, radius=0.25)
    add_text(slide, x + 0.1 * M, y, w - 0.2 * M, header_h, [title], size=title_size, bold=True,
             color=WHITE, anchor=MSO_ANCHOR.MIDDLE)
    add_text(slide, x + 0.12 * M, y + header_h + 0.08 * M, w - 0.24 * M, h - header_h - 0.12 * M,
             body, size=body_size, color=INK)


# ---------------------------------------------------------------- slide

def slide1(s):
    replace_logo_placeholders(s)
    set_text(find(s, 20), "TEAM CATALYST · SafeZone", align=PP_ALIGN.CENTER)
    members = [
        ("ROTAR", "ELISEY", "5BI"), ("VALENTE", "ANDREA", "5BI"),
        ("GRECO", "MANUEL", "5BI"), ("TAFIHI", "AIMEN", "4BI"),
        ("BABAIANU", "CRISTIAN", "3BI"), ("", "", ""),
    ]
    tables = [find(s, 13).table, find(s, 14).table, find(s, 15).table]
    i = 0
    for t in tables:
        for row in t.rows:
            for cell, val in zip(row.cells, members[i]):
                p = cell.text_frame.paragraphs[0]
                if p.runs:
                    p.runs[0].text = val
                    for r in p.runs[1:]:
                        r.text = ""
                    p.runs[0].font.bold = True
            i += 1
    # nell'ultima casella vuota: logo del progetto
    t15 = find(s, 15)
    x, y, w, h = bbox(t15)
    # copri la seconda riga della terza tabella con il logo SafeZone
    row_h = h / 2
    add_box(s, x, y + row_h + 0.02 * M, w, row_h - 0.04 * M, fill=WHITE)
    add_picture_fit(s, SZ_LOGO, x, y + row_h, w, row_h, scale=0.85)
    remove(find(s, 26))  # "INSERIRE FOTO"


def slide2(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    set_text(find(s, 29), "L'IDENTITÀ")
    set_text(find(s, 31), "MISSION")
    set_text(find(s, 30), "VALORI")
    set_text(find(s, 33), "MOTTO")
    pad = 0.18 * M
    # identità (Group 11)
    g = find(s, 11)
    add_text(s, g.left + pad, g.top + 0.72 * M, g.width - 2 * pad, g.height - 0.8 * M, [
        [("BASF SE", {"bold": True})],
        "Fondata nel 1865 a Mannheim, sede a Ludwigshafen (Germania).",
        [("Il più grande gruppo chimico al mondo", {"bold": True}), (": 108.000 dipendenti, clienti in quasi tutti i Paesi.", {})],
        [("In Italia dal 1946", {"bold": True}), (" – a 10 km da noi c'è il sito di ", {}), ("Zingonia (BG)", {"bold": True}), (".", {})],
    ], size=11.5)
    # mission (Group 17)
    g = find(s, 17)
    add_text(s, g.left + pad, g.top + 0.72 * M, g.width - 2 * pad, g.height - 0.8 * M, [
        [("“We create chemistry for a sustainable future”", {"bold": True, "color": B_DARKBLUE, "size": 13})],
        [("Creiamo chimica per un futuro sostenibile.", {"italic": True})],
        "Strategia: “Winning Ways”.",
    ], size=11.5)
    # valori (Group 14)
    g = find(s, 14)
    add_text(s, g.left + pad, g.top + 0.72 * M, g.width - 2 * pad, g.height - 0.75 * M, [
        [("C", {"bold": True, "color": B_DARKBLUE, "size": 14}), ("reative", {"bold": True}), (" – idee audaci, prodotti eccellenti", {})],
        [("O", {"bold": True, "color": B_DARKBLUE, "size": 14}), ("pen", {"bold": True}), (" – diversità e feedback onesto", {})],
        [("R", {"bold": True, "color": B_RED, "size": 14}), ("esponsible", {"bold": True}), (" – ", {}), ("salute e sicurezza prima di tutto", {"bold": True, "color": B_RED})],
        [("E", {"bold": True, "color": B_DARKBLUE, "size": 14}), ("ntrepreneurial", {"bold": True}), (" – focus sul cliente", {})],
    ], size=11.5)
    # motto (Group 20)
    g = find(s, 20)
    add_text(s, g.left + pad, g.top + 0.65 * M, g.width - 2 * pad, g.height - 0.8 * M, [
        [("“We create chemistry”", {"bold": True, "color": B_DARKBLUE, "size": 14})],
        "il claim del marchio BASF",
        [("“Sviluppare il cambiamento, insieme”", {"bold": True, "size": 12})],
        "campagna di BASF Italia",
    ], size=11)
    set_text(find(s, 32), "www.basf.com  ·  www.basf.com/it\nLinkedIn: /company/basf  ·  Instagram: @basf_it\nFonte: BASF Report 2025 (report.basf.com)", size=11)


def slide3(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    set_text(find(s, 17), "I PRINCIPALI SETTORI DI BUSINESS DI BASF  (6 segmenti · 11 divisioni)")
    g = find(s, 11)
    x0, y0 = g.left + 0.3 * M, g.top + 0.75 * M
    W = g.width - 0.6 * M
    gap = 0.22 * M
    cw = (W - 2 * gap) / 3
    ch = 2.6 * M
    segs = [
        ("Chemicals", B_DARKBLUE, "La chimica di base che alimenta tutto il gruppo.", "Es.: etilene, propilene, ammine, butandiolo"),
        ("Materials", B_LIGHTBLUE, "Plastiche tecniche e poliuretani per auto, edilizia, scarpe.", "Es.: Ultramid®, Elastollan®, MDI/TDI"),
        ("Industrial Solutions", B_GREEN, "Additivi, dispersioni e resine per altre industrie.", "Es.: Acronal®, additivi per plastica (Pontecchio Marconi, BO)"),
        ("Nutrition & Care", B_DARKGREEN, "Ingredienti per cosmetica, detergenza e alimentazione.", "Es.: tensioattivi, filtri UV, vitamine (Fino Mornasco, CO)"),
        ("Surface Technologies", B_ORANGE, "Materiali per batterie, catalizzatori e metalli preziosi.", "Es.: catalizzatori per auto (Roma), catodi per batterie"),
        ("Agricultural Solutions", B_RED, "Protezione delle colture, sementi e agricoltura digitale.", "Es.: fitofarmaci, sementi Nunhems, app xarvio"),
    ]
    for i, (name, col, desc, ex) in enumerate(segs):
        cx = x0 + (i % 3) * (cw + gap)
        cy = y0 + (i // 3) * (ch + gap)
        card(s, cx, cy, cw, ch, name, [desc, [(ex, {"color": GREY, "italic": True})]], col,
             title_size=17, body_size=15)
    add_text(s, x0, y0 + 2 * ch + gap + 0.05 * M, W, 0.4 * M, [
        "Core business: Chemicals, Materials, Industrial Solutions, Nutrition & Care  ·  Standalone: Surface Technologies, Agricultural Solutions (verso la quotazione separata entro metà 2027).  "
        "Il business Coatings è stato ceduto a Carlyle il 30/06/2026.  Fonte: BASF Report 2025."
    ], size=9, color=GREY)


def kpi(s, x, y, w, h, value, label, col=B_DARKBLUE):
    add_box(s, x, y, w, h, fill=RGBColor(0xF3, 0xF6, 0xFA), line=None, radius=0.1)
    add_box(s, x, y + 0.12 * M, 0.08 * M, h - 0.24 * M, fill=col, radius=0.5)
    add_text(s, x + 0.2 * M, y + 0.08 * M, w - 0.3 * M, 0.75 * M, [value], size=26, bold=True, color=col,
             anchor=MSO_ANCHOR.MIDDLE)
    add_text(s, x + 0.2 * M, y + 0.8 * M, w - 0.3 * M, h - 0.85 * M, [label], size=12, color=INK)


def slide4(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    lab = find(s, 17)
    set_text(lab, "I NUMERI CHIAVE DI BASF (anno 2025)", color=NAVY)
    lab.top, lab.height = E(2.95 * M), E(0.45 * M)
    g = find(s, 11)
    x0, y0 = g.left + 0.3 * M, g.top + 0.75 * M
    tw, th, gap = 3.55 * M, 1.62 * M, 0.18 * M
    data = [
        ("59,7 mld €", "di fatturato (EBITDA ante special items: 6,6 mld €)", B_DARKBLUE),
        ("108.251", "dipendenti nel mondo (31/12/2025)", B_LIGHTBLUE),
        ("1,99 mld €", "investiti in Ricerca & Sviluppo, circa 9.000 ricercatori", B_GREEN),
        ("898", "nuovi brevetti, il 45% legati alla sostenibilità", B_DARKGREEN),
        ("7 Verbund", "siti integrati: Ludwigshafen è il più grande complesso chimico al mondo (10 km²)", B_ORANGE),
        ("-26% CO₂", "emissioni 2025 rispetto al 2018 (16,1 Mt): obiettivo 2030 già raggiunto", B_RED),
    ]
    for i, (v, l, c) in enumerate(data):
        kpi(s, x0 + (i % 2) * (tw + gap), y0 + (i // 2) * (th + gap), tw, th, v, l, c)
    # pannello Italia
    px = x0 + 2 * (tw + gap) + 0.1 * M
    pw = g.left + g.width - 0.3 * M - px
    ph = 3 * th + 2 * gap
    add_box(s, px, y0, pw, ph, fill=NAVY, radius=0.05)
    add_text(s, px + 0.2 * M, y0 + 0.12 * M, pw - 0.4 * M, ph - 0.2 * M, [
        [("BASF IN ITALIA", {"bold": True, "size": 16, "color": YELLOW})],
        [("dal 1946 · 1,74 mld € di vendite · ~1.300 dipendenti", {"bold": True})],
        "• Cesano Maderno (MB) – sede italiana",
        "• Pontecchio Marconi (BO) – additivi per plastica",
        "• Fino Mornasco (CO) – cura persona e casa",
        "• Villanova d'Asti – sistemi poliuretanici",
        "• Roma – catalizzatori",
        "• Piacenza (Horta) – agricoltura digitale",
        "• Sant'Agata Bolognese – sementi Nunhems",
        [("★ Zingonia (BG) – poliesteri per il calzaturiero: a ~10 km dal Marconi!", {"bold": True, "color": YELLOW})],
    ], size=13, color=WHITE, space_after=5)
    add_text(s, x0, y0 + ph + 0.06 * M, g.width - 0.6 * M, 0.35 * M, [
        "Fonti: report.basf.com/2025 · basf.com/it (comunicato marzo 2026, siti produttivi) · BASF in Italia – Local Report 2024"
    ], size=9, color=GREY)


def slide5(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    set_text(find(s, 17), "COME SPIEGARE BASF A CHI NON NE SA NULLA: DALLE MATERIE PRIME ALLA TUA GIORNATA")
    y0 = 3.75 * M
    x0 = 0.6 * M
    W = 17.2 * M
    gap = 0.6 * M
    cw = (W - 3 * gap) / 4
    ch = 4.05 * M
    cols = [
        ("1 · MATERIE PRIME", B_LIGHTBLUE, ["Petrolio e gas naturale", "Sale, aria e acqua", "Materie prime rinnovabili", "Plastica riciclata (ChemCycling)"]),
        ("2 · IL VERBUND", B_DARKBLUE, ["BASF le trasforma in migliaia di sostanze chimiche.",
                                         "Gli “scarti” di un impianto diventano la materia prima di quello vicino: meno energia, meno rifiuti, meno CO₂."]),
        ("3 · INGREDIENTI", B_GREEN, ["Plastiche e schiume", "Vitamine e ingredienti cosmetici", "Catalizzatori", "Fitofarmaci e sementi", "Materiali per batterie"]),
        ("4 · LA TUA GIORNATA", B_ORANGE, ["👟 La suola delle scarpe (Zingonia!)", "🚗 Il cruscotto e il catalizzatore dell'auto", "🧴 Shampoo e crema solare",
                                            "🍅 Il pomodoro nel piatto", "🔋 La batteria dell'auto elettrica"]),
    ]
    for i, (t, c, items) in enumerate(cols):
        cx = x0 + i * (cw + gap)
        body = [("• " + it) if i != 1 else it for it in items]
        card(s, cx, y0, cw, ch, t, body, c, title_size=15, body_size=14.5, header_h=0.7 * M)
        if i < 3:
            add_arrow(s, cx + cw + 0.08 * M, y0 + ch / 2, cx + cw + gap - 0.08 * M, y0 + ch / 2, color=NAVY, width=4)
    add_box(s, x0, y0 + ch + 0.3 * M, W, 0.85 * M, fill=NAVY, radius=0.3)
    add_text(s, x0 + 0.3 * M, y0 + ch + 0.3 * M, W - 0.6 * M, 0.85 * M, [
        [("In una frase: ", {"bold": True, "color": YELLOW}),
         ("BASF quasi non vende nulla direttamente a te, ma c'è chimica BASF in quasi tutto quello che usi ogni giorno.", {"color": WHITE})]
    ], size=14, anchor=MSO_ANCHOR.MIDDLE, align=PP_ALIGN.CENTER)


def slide6(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    set_text(find(s, 5), "Analizziamo i settori di intervento: della mia azienda mi voglio occupare di SICUREZZA. E perché?")
    pad = 0.16 * M
    # sposta le etichette in alto nei box e aggiungi contenuti
    def corner(label_id, group_id, label, body):
        g = find(s, group_id)
        lb = find(s, label_id)
        set_text(lb, label, size=14, bold=True)
        lb.left, lb.top, lb.width, lb.height = E(g.left + pad), E(g.top + 0.12 * M), E(g.width - 2 * pad), E(0.4 * M)
        for p in lb.text_frame.paragraphs:
            p.alignment = PP_ALIGN.LEFT
        add_text(s, g.left + pad, g.top + 0.6 * M, g.width - 2 * pad, g.height - 0.7 * M, body, size=11.5)

    corner(28, 10, "MERCATO DI RIFERIMENTO", [
        "Industria chimica e di processo:",
        [("933 stabilimenti", {"bold": True}), (" a rischio di incidente rilevante in Italia (Seveso).", {})],
        "Poi: laboratori di controllo qualità, università e scuole con laboratori chimici.",
    ])
    corner(32, 16, "PRODOTTI DI RIFERIMENTO", [
        "Quello che serve ogni giorno in reparto:",
        "• DPI: casco, occhiali, guanti, camice",
        "• Etichette CLP con i 9 pittogrammi di pericolo",
        "• Schede di Dati di Sicurezza (SDS, 16 sezioni)",
    ])
    corner(29, 13, "DATI DI RIFERIMENTO A SUPPORTO", [
        [("2.082", {"bold": True}), (" infortuni denunciati nella chimica italiana nel 2024 (INAIL)", {})],
        [("38%", {"bold": True}), (" delle imprese UE ha sostanze pericolose sul luogo di lavoro (EU-OSHA)", {})],
        [("933", {"bold": True}), (" siti Seveso in Italia (ISPRA, 2024)", {})],
    ])
    corner(30, 19, "TECNOLOGIA DI RIFERIMENTO", [
        "• Computer vision (YOLO) per riconoscere i DPI",
        "• OCR + riconoscimento pittogrammi",
        "• AI generativa con RAG sulle SDS",
        "• Edge computing su Raspberry Pi",
        "• Web app e cloud (Cloudflare)",
    ])
    # centro
    g = find(s, 7)
    lb = find(s, 27)
    set_text(lb, "AREA DI CUI MI PIACEREBBE OCCUPARMI", size=14, bold=True)
    lb.left, lb.top, lb.width, lb.height = E(g.left + 0.3 * M), E(g.top + 0.15 * M), E(g.width - 0.6 * M), E(0.4 * M)
    add_text(s, g.left + 0.3 * M, g.top + 0.6 * M, g.width - 0.6 * M, g.height - 0.75 * M, [
        [("SICUREZZA SUL LAVORO NEGLI IMPIANTI CHIMICI (HSE)", {"bold": True, "size": 13, "color": B_RED})],
        [("Perché?", {"bold": True})],
        [("• “Responsible – health and safety first”", {"bold": True}), (" è uno dei 4 valori CORE di BASF.", {})],
        "• BASF Zingonia ha già portato la sicurezza sul lavoro al Marconi con i suoi seminari.",
        "• Un impianto sicuro è un impianto sostenibile: meno incidenti = meno danni a persone e ambiente.",
    ], size=12, align=PP_ALIGN.LEFT)
    set_text(find(s, 31), "inail.it · isprambiente.gov.it\nosha.europa.eu · basf.com/it", size=10)


def slide7(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    set_text(find(s, 5), "La tecnologia")
    set_text(find(s, 12), "TECNOLOGIE DI RIFERIMENTO CHE CI PIACEREBBE APPROFONDIRE")
    g = find(s, 7)
    x0, y0 = g.left + 0.3 * M, g.top + 0.65 * M
    W = g.width - 1.0 * M
    techs = [
        ("👁  Computer Vision – YOLO", "Una rete neurale riconosce in tempo reale casco, occhiali, guanti e camice dall'immagine della webcam. Partiamo dal dataset aperto SH17 (8.099 immagini) + foto nostre.", B_DARKBLUE),
        ("🏷  OCR + riconoscimento pittogrammi CLP", "Legge il nome della sostanza sull'etichetta e riconosce i 9 pittogrammi di pericolo (fiamma, teschio, corrosivo…).", B_ORANGE),
        ("🤖  AI generativa con RAG", "Un LLM risponde alle domande (“posso stoccarlo vicino all'acido?”) usando SOLO le Schede di Sicurezza ufficiali e citando la sezione. Modelli gratuiti via OpenRouter.", B_GREEN),
        ("🍓  Edge computing su Raspberry Pi", "Le immagini vengono elaborate sul posto e mai salvate: privacy (GDPR) e funziona anche senza internet.", B_RED),
        ("☁  Web app + cloud", "Dashboard HSE e segnalazione quasi-incidenti su Cloudflare (Pages, Workers, database D1).", B_LIGHTBLUE),
    ]
    rh = 1.08 * M
    for i, (t, d, c) in enumerate(techs):
        y = y0 + i * (rh + 0.08 * M)
        add_box(s, x0, y + 0.08 * M, 0.1 * M, rh - 0.16 * M, fill=c, radius=0.5)
        add_text(s, x0 + 0.25 * M, y, W, rh, [[(t, {"bold": True, "size": 15, "color": c})], d], size=12.5, space_after=1)
    g2 = find(s, 18)
    add_text(s, g2.left + 0.2 * M, g2.top + 1.5 * M, g2.width - 0.4 * M, g2.height - 1.6 * M, [
        "• Python (OpenCV, Ultralytics)",
        "• Machine learning: dataset, training, test",
        "• Prompt engineering e RAG",
        "• Web: HTML/CSS/JavaScript",
        "• API e database (SQL)",
        "• Linux e Raspberry Pi",
        "• Elettronica: Arduino, LED, relè",
        "• Stampa 3D (case del varco)",
        "• Normativa: CLP, REACH, D.Lgs. 81/08",
        "• Inglese tecnico, video e pitch",
    ], size=12.5, space_after=5)


def slide10(s):
    replace_group_name(s)
    set_text(find(s, 53), "SICUREZZA\nNEGLI IMPIANTI\nCHIMICI", size=15, bold=True, color=WHITE)
    needs = {
        29: "Gli operatori dimenticano o indossano male i DPI",
        32: "Le etichette di pericolo sono difficili da capire al volo",
        34: "Le SDS sono lunghe (16 sezioni): in emergenza nessuno le legge",
        36: "Neo-assunti e stagisti non conoscono ancora i rischi del reparto",
        38: "I quasi-incidenti spesso non vengono segnalati",
        40: "Il responsabile HSE non ha dati in tempo reale",
        42: "Sostanze incompatibili stoccate troppo vicine",
        44: "Operatori e ditte esterne che parlano lingue diverse",
    }
    for gid, txt in needs.items():
        g = find(s, gid)
        add_text(s, g.left + 0.08 * M, g.top, g.width - 0.16 * M, g.height, [txt], size=10.5, bold=True,
                 color=NAVY, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, spacing=0.95)
    set_text(find(s, 55),
             "ATTORI COINVOLTI: operatori di reparto · neo-assunti e stagisti PCTO · capi turno · responsabile HSE/RSPP · ditte esterne · docenti e studenti dei laboratori\n"
             "DOMANDA DI PROGETTO: come possiamo aiutare chi lavora in un reparto chimico a proteggersi e a capire i rischi in pochi secondi, senza burocrazia?")


def postit(shape, text, size):
    set_text(shape, text, size=size)


def slide13(s):
    for sid, t in zip((27, 28, 30, 29), ("DPI", "Etichette", "Rifiuti", "Agricoltura")):
        set_text(find(s, sid), t, size=8, bold=True)


def slide14(s):
    ideas = [
        (25, 24, "Elisey ★ SCELTA", "SafeZone: varco AI che controlla i DPI + assistente che spiega le etichette di pericolo"),
        (7, 8, "Andrea", "SecondaVita: cestino AI che riconosce il rifiuto + passaporto digitale del materiale"),
        (29, 28, "Manuel", "Mini-Verbund Twin: gemello digitale di un impianto con manutenzione predittiva"),
        (30, 31, "Aimen", "VignAI: spruzzatura mirata con AI solo sulle foglie malate"),
        (21, 22, "Cristian", "PassaportoChimico: QR con impronta di CO₂ e fine vita del prodotto"),
        (13, 14, "Elisey", "Agenti AI che monitorano le risorse dell'impianto (idea dall'hackathon BASF)"),
        (3, 4, "Andrea", "Chatbot SDS: chiedi “cosa faccio se…” e risponde dalla scheda di sicurezza → unita a SafeZone"),
        (16, 17, "Manuel", "Sensore IoT che rileva vapori di solvente e avvisa sullo smartphone"),
    ]
    for oid, cid, owner, txt in ideas:
        set_text(find(s, oid), owner, size=15, bold=True)
        set_text(find(s, cid), txt, size=14)
    set_text(find(s, 27), "Le nostre 8 idee: votando abbiamo scelto SafeZone e ci abbiamo unito il Chatbot SDS.")


def slide15(s):
    for sid, t in zip((16, 17, 19, 18), ("Intervista BASF", "Dataset DPI", "Prototipo", "Pitch")):
        set_text(find(s, sid), t, size=7.5, bold=True)


def slide16(s):
    for sid, t in zip((27, 28, 32, 29), ("Varco DPI", "Scanner etichette", "Chat SDS", "Dashboard HSE")):
        set_text(find(s, sid), t, size=8, bold=True)
    # pulisci gli esempi nel box Action 2
    for sid in (33, 35, 58):
        remove(find(s, sid))
    set_text(find(s, 2), "Elementi di azione", size=34)
    actions = [
        (15, 9, "1 · Ricerca & utenti", "Cristian + Aimen", [
            "• Intervista a BASF Zingonia (contatti dell'hackathon)",
            "• Questionario a tecnici di laboratorio e operatori",
            "• Dati INAIL, ISPRA, EU-OSHA",
        ]),
        (18, 11, "2 · Modello AI dei DPI", "Elisey", [
            "• Dataset SH17 + 300 foto nostre",
            "• Training YOLO e test (obiettivo > 90%)",
            "• Ottimizzazione per Raspberry Pi 4",
        ]),
        (23, 19, "3 · App e assistente SDS", "Andrea + Elisey", [
            "• Lettura etichette (OCR) e pittogrammi",
            "• Risposte AI solo dalle SDS (RAG)",
            "• Modelli gratuiti via OpenRouter",
        ]),
        (43, 39, "4 · Prototipo fisico e stand", "Manuel + Aimen", [
            "• Varco: Raspberry Pi + camera + semaforo LED",
            "• Case stampato in 3D",
            "• Sito web, video e pitch IT/EN",
        ]),
    ]
    for hid, gid, title, who, items in actions:
        set_text(find(s, hid), title, bold=True)
        g = find(s, gid)
        add_text(s, g.left + 0.2 * M, g.top + 0.95 * M, g.width - 0.4 * M, g.height - 1.1 * M,
                 [[("Responsabili: " + who, {"bold": True, "color": B_DARKBLUE})]] + items, size=14, space_after=8)


def slide17(s):
    replace_group_name(s)
    set_text(find(s, 10), "I DATI A SUPPORTO DELLA NOSTRA IDEA")
    g = find(s, 5)
    x0, y0 = g.left + 0.45 * M, g.top + 0.85 * M
    tw, th, gap = 3.6 * M, 1.75 * M, 0.2 * M
    data = [
        ("2.082", "denunce di infortunio nell'industria chimica italiana nel 2024 (INAIL)", B_RED),
        ("933", "stabilimenti a rischio di incidente rilevante in Italia (ISPRA, 31/12/2024)", B_ORANGE),
        ("38%", "delle imprese europee ha sostanze pericolose sul luogo di lavoro (EU-OSHA, ESENER)", B_DARKBLUE),
        ("16", "sezioni in ogni Scheda di Dati di Sicurezza (Reg. REACH, all. II): troppe da leggere in emergenza", B_GREEN),
        ("9", "pittogrammi di pericolo del Regolamento CLP (CE 1272/2008) da riconoscere a colpo d'occhio", B_LIGHTBLUE),
        ("1°", "valore BASF citato su salute e sicurezza: “Responsible – health and safety first”", B_DARKGREEN),
    ]
    for i, (v, l, c) in enumerate(data):
        kpi(s, x0 + (i % 2) * (tw + gap), y0 + (i // 2) * (th + gap), tw, th, v, l, c)
    px = x0 + 2 * (tw + gap) + 0.15 * M
    pw = g.left + g.width - 0.45 * M - px
    ph = 3 * th + 2 * gap
    add_box(s, px, y0, pw, ph, fill=NAVY, radius=0.04)
    add_text(s, px + 0.25 * M, y0 + 0.15 * M, pw - 0.5 * M, ph - 0.3 * M, [
        [("I NOSTRI DATI (in raccolta)", {"bold": True, "size": 16, "color": YELLOW})],
        [("Intervista a BASF Zingonia", {"bold": True}), (" – quali errori sui DPI vedete più spesso? Come formate stagisti e neo-assunti?", {})],
        [("Questionario (obiettivo: 30+ risposte)", {"bold": True}), (" – tecnici di laboratorio della scuola, operatori, studenti PCTO: “quanto tempo serve per capire i rischi di un prodotto nuovo?”", {})],
        [("Test del prototipo", {"bold": True}), (" – accuratezza del riconoscimento DPI su 200 foto, tempo di risposta del varco, chiarezza delle risposte dell'assistente.", {})],
        [("Concorrenti", {"bold": True}), (" – esistono piattaforme di video-analisi per la sicurezza (es. Intenseye, Protex AI) ma sono cloud, costose e generiche: SafeZone è low-cost, locale e specifico per la chimica (DPI + etichette + SDS).", {})],
    ], size=13, color=WHITE, space_after=10)


def slide18(s):
    tb = find(s, 15)
    tf = tb.text_frame
    tb.width = E(10.9 * M)
    tb.height = E(6.0 * M)
    tb.top = E(1.85 * M)
    blocks = [
        ("COSA FA (BISOGNO A CUI RISPONDE)",
         "SafeZone è un assistente AI per la sicurezza nei reparti chimici. ① Varco intelligente: una telecamera verifica in un secondo che "
         "l'operatore indossi casco, occhiali e guanti prima di entrare. ② Scanner etichette: inquadri un fusto, l'app riconosce i pittogrammi "
         "e ti spiega rischi, DPI e incompatibilità citando la Scheda di Sicurezza. ③ Dashboard HSE: quasi-incidenti segnalati con una foto e statistiche in tempo reale."),
        ("TARGET",
         "Stabilimenti chimici e di processo (come BASF Zingonia), laboratori industriali e scolastici. Utenti: operatori, neo-assunti, stagisti, responsabili HSE."),
        ("TIPO DI BUSINESS (B2B / B2C)",
         "B2B: abbonamento per sito + kit hardware low-cost (Raspberry Pi + camera). Versione gratuita per le scuole."),
        ("IN COSA PUÒ INTERESSARE BASF?",
         "Mette in pratica il valore “Responsible – health and safety first”; si può testare subito a Zingonia; le immagini restano in locale (GDPR); "
         "BASF può offrirlo ai propri clienti che manipolano i suoi prodotti (product stewardship)."),
    ]
    # costruisci il testo da zero con formattazione esplicita
    for p in list(tf.paragraphs)[1:]:
        p._p.getparent().remove(p._p)
    p0 = tf.paragraphs[0]
    for r in list(p0.runs):
        p0._p.remove(r._r)
    first = True
    for label, body in blocks:
        p = p0 if first else tf.add_paragraph()
        first = False
        r = p.add_run()
        r.text = label
        r.font.bold = True
        r.font.size = Pt(19)
        r.font.name = FONT
        r.font.color.rgb = B_RED
        p.space_after = Pt(2)
        q = tf.add_paragraph()
        r2 = q.add_run()
        r2.text = body
        r2.font.size = Pt(16.5)
        r2.font.bold = False
        r2.font.name = FONT
        r2.font.color.rgb = INK
        q.space_after = Pt(10)


def slide20(s):
    set_text(find(s, 2), "IL NOSTRO ORGANIGRAMMA", size=24, bold=True, color=NAVY)
    add_picture_fit(s, SZ_LOGO, 13.2 * M, 0.25 * M, 6.4 * M, 1.4 * M, scale=0.9)
    # vertice
    W = 20 * M
    bw, bh = 5.6 * M, 1.9 * M
    tx = (W - bw) / 2
    ty = 1.9 * M

    def person(x, y, w, h, role, name, desc, col):
        add_box(s, x, y, w, h, fill=WHITE, line=col, radius=0.12, line_w=2.5)
        add_box(s, x, y, w, 0.5 * M, fill=col, radius=0.3)
        add_text(s, x, y, w, 0.5 * M, [role], size=12.5, bold=True, color=WHITE, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
        add_text(s, x + 0.1 * M, y + 0.55 * M, w - 0.2 * M, h - 0.6 * M,
                 [[(name, {"bold": True, "size": 15, "color": NAVY})], [(desc, {"size": 12, "color": GREY})]],
                 align=PP_ALIGN.CENTER)

    person(tx, ty, bw, bh, "PROJECT MANAGER & AI LEAD", "Elisey Rotar · 5BI",
           "coordinamento, modello AI dei DPI, rapporti con BASF", NAVY)
    # secondo livello
    roles = [
        ("BACKEND & DATI", "Andrea Valente · 5BI", "API, database, assistente SDS (RAG)", B_DARKBLUE),
        ("HARDWARE & IoT", "Manuel Greco · 5BI", "Raspberry Pi, varco con semaforo, stampa 3D", B_GREEN),
        ("DESIGN, WEB & UX", "Aimen Tafihi · 4BI", "app, sito web, logo e grafiche", B_ORANGE),
        ("RICERCA & COMUNICAZIONE", "Cristian Babaianu · 3BI", "interviste, questionari, video e social", B_RED),
    ]
    n = len(roles)
    cw, chh, gap = 4.3 * M, 2.2 * M, 0.3 * M
    total = n * cw + (n - 1) * gap
    sx = (W - total) / 2
    cy = 5.0 * M
    busy = ty + bh + (cy - ty - bh) / 2
    # connettori
    line_col = RGBColor(0x9A, 0xA4, 0xB2)
    c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, E(W / 2), E(ty + bh), E(W / 2), E(busy))
    c.line.color.rgb = line_col
    c.line.width = Pt(2.5)
    c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, E(sx + cw / 2), E(busy), E(sx + total - cw / 2), E(busy))
    c.line.color.rgb = line_col
    c.line.width = Pt(2.5)
    for i, (r, nme, d, col) in enumerate(roles):
        x = sx + i * (cw + gap)
        c = s.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, E(x + cw / 2), E(busy), E(x + cw / 2), E(cy))
        c.line.color.rgb = line_col
        c.line.width = Pt(2.5)
        person(x, cy, cw, chh, r, nme, d, col)
    # supporto esterno
    ey = 7.8 * M
    add_box(s, sx, ey, total, 1.05 * M, fill=RGBColor(0xFF, 0xF4, 0xCC), line=AMBER, radius=0.2, line_w=1.5)
    add_text(s, sx + 0.3 * M, ey, total - 0.6 * M, 1.05 * M, [
        [("SUPPORTO ESTERNO  ", {"bold": True, "color": AMBER}),
         ("Tutor BASF (sito di Zingonia) · Docenti tutor dell'ITI Marconi · Laboratori della scuola per i test", {"color": NAVY})]
    ], size=12, anchor=MSO_ANCHOR.MIDDLE, align=PP_ALIGN.CENTER)
    add_text(s, sx, ey + 1.2 * M, total, 0.8 * M, [
        "Tutti partecipano a: test del prototipo, preparazione dello stand e pitch al Marconi's Day."
    ], size=12, color=GREY, align=PP_ALIGN.CENTER)


def slide21(s):
    set_text(find(s, 22), "AI & Software\n(Elisey + Andrea)", align=PP_ALIGN.LEFT)
    set_text(find(s, 23), "Hardware & Design\n(Manuel + Aimen)", align=PP_ALIGN.LEFT)
    set_text(find(s, 24), "Ricerca & Marketing\n(Cristian + tutti)", align=PP_ALIGN.LEFT)
    set_text(find(s, 30), "Prototipo AI dei DPI")
    set_text(find(s, 31), "App + assistente SDS")
    set_text(find(s, 32), "Logo, stile e sito web")
    set_text(find(s, 33), "Varco Raspberry Pi + case 3D")
    set_text(find(s, 34), "Test con utenti + video")
    set_text(find(s, 35), "Stand e pitch IT/EN")
    set_text(find(s, 36), "Attività – SafeZone")


def slide22(s):
    T = 10.5
    blocks = {
        "KP": (0.7, 2.78, 3.2, 4.0, [
            "• BASF Zingonia: sito pilota ed esperti HSE",
            "• ITI Marconi: laboratori per i test",
            "• Fornitori hardware (Raspberry Pi, camere)",
            "• Modelli AI aperti / OpenRouter",
            "• Cloudflare (hosting)",
        ]),
        "KA": (4.1, 2.12, 3.25, 1.95, [
            "• Addestrare i modelli AI (DPI, pittogrammi)",
            "• Sviluppare app e dashboard",
            "• Installare e assistere i varchi",
            "• Aggiornare il database delle SDS",
        ]),
        "KR": (4.1, 4.78, 3.25, 2.0, [
            "• Dataset immagini DPI (SH17 + nostre)",
            "• Team AI / web / hardware",
            "• Kit edge Raspberry Pi + camera",
            "• Base di conoscenza delle SDS",
        ]),
        "VP": (7.55, 2.12, 3.3, 4.6, [
            [("Meno infortuni e quasi-incidenti.", {"bold": True})],
            "• Controllo DPI in 1 secondo, senza salvare i volti",
            "• Rischi di una sostanza spiegati in parole semplici, citando la SDS, in più lingue",
            "• Dati HSE in tempo reale",
            "• Costo basso: kit sotto i 150 €",
        ]),
        "CR": (11.05, 2.12, 3.2, 1.95, [
            "• Installazione e formazione iniziale",
            "• Assistenza dedicata",
            "• Aggiornamenti continui del modello",
        ]),
        "CH": (11.05, 4.78, 3.2, 2.0, [
            "• Vendita diretta B2B",
            "• Demo nei siti BASF e alle fiere",
            "• Federchimica e associazioni",
            "• Sito web e LinkedIn",
        ]),
        "CS": (14.45, 2.12, 3.1, 4.6, [
            "• Stabilimenti chimici e di processo (Seveso e non)",
            "• Laboratori di controllo qualità",
            "• Scuole e università con laboratori",
            "• Clienti BASF che manipolano prodotti chimici",
        ]),
        "COST": (0.7, 7.6, 8.3, 2.1, [
            "• Sviluppo software e AI  • Hardware: ~120-150 € per varco",
            "• Cloud (Cloudflare: piano gratuito all'inizio)  • API dei modelli AI (gratis in fase di prototipo)",
            "• Installazione, assistenza e marketing",
        ]),
        "REV": (9.3, 7.6, 8.2, 2.1, [
            "• Abbonamento per sito (es. 49 €/mese per varco)",
            "• Vendita del kit hardware  • Installazione e formazione",
            "• Licenza gratuita per le scuole (fa conoscere il prodotto)",
        ]),
    }
    for _, (x, y, w, h, body) in blocks.items():
        add_text(s, x * 1e6, y * 1e6, w * 1e6, h * 1e6, body, size=T, space_after=3)
    add_picture_fit(s, SZ_ICON, 17.05e6, 0.2e6, 1.1e6, 1.1e6, scale=0.95)


def main():
    prs = Presentation(str(SRC))
    sl = prs.slides
    fns = {1: slide1, 2: slide2, 3: slide3, 4: slide4, 5: slide5, 6: slide6, 7: slide7,
           10: slide10, 13: slide13, 14: slide14, 15: slide15, 16: slide16, 17: slide17,
           18: slide18, 20: slide20, 21: slide21, 22: slide22}
    for i, s in enumerate(sl, 1):
        if i in fns:
            fns[i](s)
        else:
            replace_group_name(s)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(OUT))
    print("salvato", OUT)


if __name__ == "__main__":
    main()
