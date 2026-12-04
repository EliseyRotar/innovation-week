"""Compila il template Innovation Week 26-27 con il progetto SafeZone (BASF).

Uso:  python3 tools/compila_template.py
Input:  materiali/template_originale.pptx, brand/*.png
Output: consegne/Innovationweek_26-27_SafeZone.pptx

Regole di stile: si usa solo DM Sans (il font incorporato nel template),
testi grandi (corpo 15-20 pt su una slide di 20"), poche parole per riquadro.
Tutte le coordinate sono in pollici (helper I()).
"""
import copy
from pathlib import Path

from lxml import etree
from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Pt

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "materiali" / "template_originale.pptx"
OUT = ROOT / "consegne" / "Innovationweek_26-27_SafeZone.pptx"
BASF_LOGO = ROOT / "brand" / "basf_logo.png"
SZ_LOGO = ROOT / "brand" / "safezone_logo.png"
SZ_ICON = ROOT / "brand" / "safezone_icon.png"

TEAM = "SAFEZONE"
FONT = "DM Sans"
A_NS = "{http://schemas.openxmlformats.org/drawingml/2006/main}"

NAVY = RGBColor(0x0B, 0x1F, 0x3A)
INK = RGBColor(0x1A, 0x1A, 0x1A)
GREY = RGBColor(0x5B, 0x63, 0x70)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
YELLOW = RGBColor(0xFF, 0xD2, 0x1F)
AMBER = RGBColor(0xC9, 0x7E, 0x00)
LIGHT = RGBColor(0xF2, 0xF4, 0xF7)
B_DARKBLUE = RGBColor(0x00, 0x4A, 0x96)
B_LIGHTBLUE = RGBColor(0x21, 0xA0, 0xD2)
B_GREEN = RGBColor(0x65, 0xAC, 0x1E)
B_DARKGREEN = RGBColor(0x00, 0x79, 0x3A)
B_ORANGE = RGBColor(0xF3, 0x95, 0x00)
B_RED = RGBColor(0xC5, 0x00, 0x22)

EMU_IN = 914400
SCALE = 1.45  # i testi del template sono grandi (21-34 pt): i nostri contenuti vanno in proporzione


def I(x):
    """pollici -> EMU (int)"""
    return Emu(int(round(x * EMU_IN)))


def inch(v):
    return v / EMU_IN


# ---------------------------------------------------------------- helpers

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


def remove(shape):
    el = shape._element
    el.getparent().remove(el)


def box_of(sh):
    """bbox in pollici (x, y, w, h)"""
    return inch(sh.left), inch(sh.top), inch(sh.width), inch(sh.height)


def set_text(shape, text, size=None, bold=None, color=None, align=None, font=FONT):
    """Sostituisce il testo di una casella del template mantenendone lo stile
    (colore, spaziatura); imposta il font DM Sans e, se dato, dimensione/grassetto."""
    tf = shape.text_frame
    paras = tf.paragraphs
    rpr = None
    for p in paras:
        for r in p.runs:
            rpr = r._r.find(A_NS + "rPr")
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
    lines = text.split("\n")
    for i in range(len(lines)):
        parent.insert(idx + i, copy.deepcopy(tmpl))
    for para, line in zip(tf.paragraphs, lines):
        r = para.add_run()
        if rpr is not None:
            old = r._r.find(A_NS + "rPr")
            if old is not None:
                r._r.remove(old)
            r._r.insert(0, copy.deepcopy(rpr))
        r.text = line
        if align is not None:
            para.alignment = align
        if font:
            r.font.name = font
        if size:
            r.font.size = Pt(size)
        if bold is not None:
            r.font.bold = bold
        if color is not None:
            r.font.color.rgb = color


def add_text(slide, x, y, w, h, paras, size=16, color=INK, bold=False, align=PP_ALIGN.LEFT,
             anchor=MSO_ANCHOR.TOP, spacing=1.0, after=4):
    """paras: lista di stringhe o liste di run (testo, {bold,color,size,italic})."""
    tb = slide.shapes.add_textbox(I(x), I(y), I(w), I(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = tf.margin_right = I(0.06)
    tf.margin_top = tf.margin_bottom = I(0.03)
    for k, para in enumerate(paras):
        p = tf.paragraphs[0] if k == 0 else tf.add_paragraph()
        p.alignment = align
        p.line_spacing = spacing
        p.space_after = Pt(after)
        runs = para if isinstance(para, list) else [(para, {})]
        for txt, st in runs:
            r = p.add_run()
            r.text = txt
            f = r.font
            f.name = FONT
            f.size = Pt(round(st.get("size", size) * SCALE))
            f.bold = st.get("bold", bold)
            f.italic = st.get("italic", False)
            f.color.rgb = st.get("color", color)
    return tb


def add_box(slide, x, y, w, h, fill=WHITE, line=None, radius=0.08, shape=MSO_SHAPE.ROUNDED_RECTANGLE, lw=1.5):
    s = slide.shapes.add_shape(shape, I(x), I(y), I(w), I(h))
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
        s.line.width = Pt(lw)
    s.shadow.inherit = False
    return s


def add_line(slide, x1, y1, x2, y2, color=NAVY, width=2.5, arrow=False):
    c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, I(x1), I(y1), I(x2), I(y2))
    c.line.color.rgb = color
    c.line.width = Pt(width)
    if arrow:
        ln = c.line._get_or_add_ln()
        t = etree.SubElement(ln, A_NS + "tailEnd")
        t.set("type", "triangle")
        t.set("w", "med")
        t.set("len", "med")
    return c


def add_picture_fit(slide, path, x, y, w, h, scale=0.8):
    iw, ih = Image.open(path).size
    r = min(w * scale / iw, h * scale / ih)
    pw, ph = iw * r, ih * r
    return slide.shapes.add_picture(str(path), I(x + (w - pw) / 2), I(y + (h - ph) / 2), I(pw), I(ph))


def replace_logo_placeholders(slide):
    for sh in list(slide.shapes):
        if sh.has_text_frame and "INSERIRE LOGO AZIENDA" in sh.text_frame.text:
            cx, cy = sh.left + sh.width / 2, sh.top + sh.height / 2
            best = None
            for g in slide.shapes:
                if g.shape_type == 6 and g.left <= cx <= g.left + g.width and g.top <= cy <= g.top + g.height:
                    if best is None or g.width * g.height < best.width * best.height:
                        best = g
            x, y, w, h = box_of(best if best is not None else sh)
            remove(sh)
            add_picture_fit(slide, BASF_LOGO, x, y, w, h, scale=0.72)


def replace_group_name(slide):
    def walk(shapes):
        for sh in shapes:
            if sh.shape_type == 6:
                walk(sh.shapes)
            elif sh.has_text_frame and "INSERIRE NOME DEL GRUPPO" in sh.text_frame.text:
                set_text(sh, TEAM, align=PP_ALIGN.CENTER)
    walk(slide.shapes)


def card(slide, x, y, w, h, title, body, color, tsize=18, bsize=15, hh=0.6, after=4):
    add_box(slide, x, y, w, h, fill=WHITE, line=color, radius=0.06, lw=2.25)
    add_box(slide, x, y, w, hh, fill=color, radius=0.22)
    add_text(slide, x + 0.12, y, w - 0.24, hh, [title], size=tsize, bold=True, color=WHITE, anchor=MSO_ANCHOR.MIDDLE)
    add_text(slide, x + 0.14, y + hh + 0.1, w - 0.28, h - hh - 0.15, body, size=bsize, after=after)


def kpi(slide, x, y, w, h, value, label, col, vsize=34, lsize=14):
    add_box(slide, x, y, w, h, fill=LIGHT, radius=0.1)
    add_box(slide, x, y + 0.15, 0.1, h - 0.3, fill=col, radius=0.5)
    add_text(slide, x + 0.25, y + 0.08, w - 0.35, 0.75, [value], size=vsize, bold=True, color=col, anchor=MSO_ANCHOR.MIDDLE)
    add_text(slide, x + 0.25, y + 0.85, w - 0.35, h - 0.9, [label], size=lsize, color=INK, spacing=0.95)


def avatar(slide, x, y, d, initials, color):
    c = add_box(slide, x, y, d, d, fill=color, shape=MSO_SHAPE.OVAL, line=WHITE, lw=3)
    add_text(slide, x, y, d, d, [initials], size=24, bold=True, color=WHITE, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
    return c


def fix_template_fonts(prs):
    """I font 'Body Text' e 'Body Text Bold' non sono incorporati nel template:
    li sostituiamo con DM Sans (incorporato) così il file appare uguale su ogni PC."""
    for s in prs.slides:
        for el in s._element.iter(A_NS + "latin"):
            tf = el.get("typeface")
            if tf in ("Body Text", "Body Text Bold"):
                el.set("typeface", FONT)
                if tf == "Body Text Bold":
                    rpr = el.getparent()
                    if rpr.tag == A_NS + "rPr":
                        rpr.set("b", "1")


# ---------------------------------------------------------------- slide

def slide1(s):
    replace_logo_placeholders(s)
    set_text(find(s, 20), "SAFEZONE  ·  ITI MARCONI", align=PP_ALIGN.CENTER)
    members = [("ROTAR", "ELISEY", "5BI"), ("VALENTE", "ANDREA", "5BI"),
               ("GRECO", "MANUEL", "5BI"), ("TAFIHI", "AIMEN", "4BI"),
               ("BABAIANU", "CRISTIAN", "3BI"), ("", "", "")]
    i = 0
    for tid in (13, 14, 15):
        for row in find(s, tid).table.rows:
            for cell, val in zip(row.cells, members[i]):
                p = cell.text_frame.paragraphs[0]
                if p.runs:
                    p.runs[0].text = val
                    for r in p.runs[1:]:
                        r.text = ""
                    p.runs[0].font.bold = True
                    p.runs[0].font.size = Pt(15)
                    p.runs[0].font.name = FONT
            i += 1
    # ultima riga vuota della terza tabella -> logo SafeZone
    x, y, w, h = box_of(find(s, 15))
    add_box(s, x + 0.02, y + h / 2 + 0.02, w - 0.04, h / 2 - 0.04, fill=WHITE, radius=0.05)
    add_picture_fit(s, SZ_LOGO, x, y + h / 2, w, h / 2, scale=0.85)
    # foto di esempio -> avatar con iniziali (da sostituire con le vostre foto)
    av = [(21, "ER", NAVY), (24, "AV", B_DARKBLUE), (27, "MG", B_GREEN),
          (29, "AT", B_ORANGE), (31, "CB", B_RED), (33, None, None)]
    for gid, ini, col in av:
        g = find(s, gid)
        gx, gy, gw, gh = box_of(g)
        remove(g)
        if ini:
            avatar(s, gx + 0.03, gy + 0.03, min(gw, gh) - 0.06, ini, col)
        else:
            add_picture_fit(s, SZ_ICON, gx, gy, gw, gh, scale=0.9)
    remove(find(s, 26))  # "INSERIRE FOTO"


def slide2(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    set_text(find(s, 29), "L'IDENTITÀ", size=26, bold=True)
    set_text(find(s, 31), "MISSION", size=26, bold=True)
    set_text(find(s, 30), "VALORI", size=26, bold=True)
    set_text(find(s, 33), "MOTTO", size=26, bold=True)
    for sid in (29, 31, 30, 33):
        find(s, sid).width = I(3.5)

    def body(gid, paras, size=16, top=0.78):
        x, y, w, h = box_of(find(s, gid))
        add_text(s, x + 0.22, y + top, w - 0.44, h - top - 0.15, paras, size=size, after=5)

    body(11, [
        [("BASF SE", {"bold": True}), (" · dal 1865", {})],
        "Sede: Ludwigshafen (DE)",
        [("N° 1 al mondo", {"bold": True}), (" nella chimica", {})],
        [("In Italia dal 1946", {"bold": True})],
    ])
    body(17, [
        [("“We create chemistry for a sustainable future”", {"bold": True, "color": B_DARKBLUE})],
        [("Creiamo chimica per un futuro sostenibile", {"italic": True})],
    ], size=17)
    body(14, [
        [("C", {"bold": True, "color": B_DARKBLUE}), ("reative", {"bold": True})],
        [("O", {"bold": True, "color": B_DARKBLUE}), ("pen", {"bold": True})],
        [("R", {"bold": True, "color": B_RED}), ("esponsible", {"bold": True}), (" → sicurezza prima di tutto", {"color": B_RED})],
        [("E", {"bold": True, "color": B_DARKBLUE}), ("ntrepreneurial", {"bold": True})],
    ], size=16, top=0.72)
    body(20, [
        [("“We create chemistry”", {"bold": True, "color": B_DARKBLUE, "size": 22})],
        "In Italia: “Sviluppare il cambiamento, insieme”",
    ], size=15, top=0.85)
    set_text(find(s, 32), "basf.com  ·  basf.com/it  ·  @basf_it", size=20, bold=True)
    find(s, 32).height = I(0.5)


def slide3(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    set_text(find(s, 17), "I 6 SETTORI DI BUSINESS DI BASF", size=28, bold=True)
    x, y, w, h = box_of(find(s, 11))
    x0, y0 = x + 0.3, y + 0.75
    gap = 0.25
    cw = (w - 0.6 - 2 * gap) / 3
    ch = (h - 0.75 - 0.55 - gap) / 2
    segs = [
        ("Chemicals", B_DARKBLUE, "Chimica di base per tutto il gruppo", "etilene, ammine"),
        ("Materials", B_LIGHTBLUE, "Plastiche tecniche e poliuretani", "Ultramid®, Elastollan®"),
        ("Industrial Solutions", B_GREEN, "Additivi, resine e dispersioni", "additivi per plastica"),
        ("Nutrition & Care", B_DARKGREEN, "Cosmetica, detergenza e alimentazione", "filtri UV, vitamine"),
        ("Surface Technologies", B_ORANGE, "Batterie e catalizzatori", "catalizzatori per auto"),
        ("Agricultural Solutions", B_RED, "Protezione colture e sementi", "fitofarmaci, xarvio"),
    ]
    for i, (name, col, desc, ex) in enumerate(segs):
        card(s, x0 + (i % 3) * (cw + gap), y0 + (i // 3) * (ch + gap), cw, ch, name,
             [desc, [("Es.: " + ex, {"italic": True, "color": GREY})]], col, tsize=17, bsize=17, hh=0.65)
    add_text(s, x0, y + h - 0.5, w - 0.6, 0.4,
             ["Fonte: BASF Report 2025 · il business Coatings è stato ceduto a Carlyle a giugno 2026"],
             size=11, color=GREY)


def slide4(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    lab = find(s, 17)
    set_text(lab, "I NUMERI DI BASF (2025)", size=28, bold=True, color=NAVY)
    x, y, w, h = box_of(find(s, 11))
    lab.left, lab.top, lab.width, lab.height = I(x + 0.3), I(y + 0.2), I(w - 0.6), I(0.5)
    x0, y0 = x + 0.3, y + 0.85
    tw, th, gap = 3.75, 1.95, 0.2
    data = [
        ("59,7 mld €", "di fatturato", B_DARKBLUE),
        ("108.251", "dipendenti nel mondo", B_LIGHTBLUE),
        ("2 mld €", "all'anno in ricerca e sviluppo", B_GREEN),
        ("898", "nuovi brevetti in un anno", B_DARKGREEN),
        ("7", "siti integrati “Verbund” nel mondo", B_ORANGE),
        ("-26%", "di CO₂ rispetto al 2018", B_RED),
    ]
    for i, (v, l, c) in enumerate(data):
        kpi(s, x0 + (i % 2) * (tw + gap), y0 + (i // 2) * (th + gap), tw, th, v, l, c, vsize=30, lsize=15)
    px = x0 + 2 * (tw + gap) + 0.1
    pw = x + w - 0.3 - px
    ph = 3 * th + 2 * gap
    add_box(s, px, y0, pw, ph, fill=NAVY, radius=0.05)
    add_text(s, px + 0.3, y0 + 0.2, pw - 0.6, ph - 0.3, [
        [("BASF IN ITALIA", {"bold": True, "size": 22, "color": YELLOW})],
        [("dal 1946 · 1,74 mld € di vendite", {"bold": True})],
        "Cesano Maderno (MB) · sede",
        "Pontecchio Marconi (BO)",
        "Fino Mornasco (CO)",
        "Villanova d'Asti · Roma",
        "Piacenza · Sant'Agata Bolognese",
        [("★ Zingonia (BG): a 10 km dal Marconi!", {"bold": True, "color": YELLOW})],
    ], size=17, color=WHITE, after=7)


def slide5(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    set_text(find(s, 17), "BASF SPIEGATA A CHI NON NE SA NULLA", size=28, bold=True)
    x0, y0, W = 0.6, 3.95, 18.9
    gap = 0.55
    cw = (W - 3 * gap) / 4
    ch = 3.9
    cols = [
        ("1  MATERIE PRIME", B_LIGHTBLUE, ["Petrolio e gas", "Sale, aria, acqua", "Plastica riciclata"]),
        ("2  IL VERBUND", B_DARKBLUE, ["BASF le trasforma in migliaia di sostanze.", "Lo scarto di un impianto è la materia prima di un altro."]),
        ("3  INGREDIENTI", B_GREEN, ["Plastiche e schiume", "Vitamine", "Catalizzatori", "Fitofarmaci"]),
        ("4  LA TUA GIORNATA", B_ORANGE, ["Le suole delle scarpe", "L'auto", "La crema solare", "Il cibo nel piatto"]),
    ]
    for i, (t, c, items) in enumerate(cols):
        cx = x0 + i * (cw + gap)
        body = items if i == 1 else ["• " + it for it in items]
        card(s, cx, y0, cw, ch, t, body, c, tsize=19, bsize=18, hh=0.7, after=6)
        if i < 3:
            add_line(s, cx + cw + 0.07, y0 + ch / 2, cx + cw + gap - 0.07, y0 + ch / 2, width=4.5, arrow=True)
    add_box(s, x0, y0 + ch + 0.3, W, 0.95, fill=NAVY, radius=0.3)
    add_text(s, x0 + 0.3, y0 + ch + 0.3, W - 0.6, 0.95, [
        [("In una frase: ", {"bold": True, "color": YELLOW}),
         ("c'è chimica BASF in quasi tutto quello che usi ogni giorno.", {"color": WHITE})]
    ], size=21, anchor=MSO_ANCHOR.MIDDLE, align=PP_ALIGN.CENTER)


def slide6(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    set_text(find(s, 5), "Della mia azienda mi voglio occupare di… SICUREZZA. E perché?")

    def corner(label_id, gid, label, body):
        x, y, w, h = box_of(find(s, gid))
        lb = find(s, label_id)
        set_text(lb, label, size=24, bold=True, align=PP_ALIGN.LEFT)
        lb.left, lb.top, lb.width, lb.height = I(x + 0.2), I(y + 0.15), I(w - 0.4), I(0.55)
        add_text(s, x + 0.2, y + 0.8, w - 0.4, h - 0.9, body, size=15.5, after=5)

    corner(28, 10, "MERCATO", [
        [("Impianti chimici", {"bold": True})],
        "933 siti a rischio rilevante in Italia",
        "Poi laboratori e scuole",
    ])
    corner(32, 16, "PRODOTTI", [
        "• DPI: casco, occhiali, guanti",
        "• Etichette di pericolo",
        "• Schede di sicurezza (SDS)",
    ])
    corner(29, 13, "DATI", [
        [("2.082", {"bold": True, "color": B_RED}), (" infortuni nella chimica (INAIL 2024)", {})],
        [("38%", {"bold": True, "color": B_RED}), (" delle imprese UE usa sostanze pericolose", {})],
    ])
    corner(30, 19, "TECNOLOGIA", [
        "• Computer vision (YOLO)",
        "• AI generativa + OCR",
        "• Raspberry Pi + web app",
    ])
    x, y, w, h = box_of(find(s, 7))
    lb = find(s, 27)
    set_text(lb, "LA NOSTRA AREA", size=24, bold=True)
    lb.left, lb.top, lb.width, lb.height = I(x + 0.3), I(y + 0.2), I(w - 0.6), I(0.45)
    add_text(s, x + 0.35, y + 0.75, w - 0.7, h - 0.9, [
        [("SICUREZZA SUL LAVORO", {"bold": True, "size": 20, "color": B_RED})],
        "• “Health and safety first” è un valore BASF",
        "• BASF Zingonia forma già il Marconi sulla sicurezza",
        "• Impianto sicuro = impianto sostenibile",
    ], size=15.5, align=PP_ALIGN.LEFT, after=6)
    set_text(find(s, 31), "Fonti: INAIL · ISPRA · EU-OSHA", size=18)


def slide7(s):
    replace_logo_placeholders(s)
    replace_group_name(s)
    set_text(find(s, 12), "LE TECNOLOGIE CHE USEREMO", size=28, bold=True)
    x, y, w, h = box_of(find(s, 7))
    x0, y0 = x + 0.4, y + 0.8
    techs = [
        ("Computer Vision (YOLO)", "riconosce casco, occhiali e guanti dalla webcam", B_DARKBLUE),
        ("OCR + pittogrammi", "legge l'etichetta e i 9 simboli di pericolo", B_ORANGE),
        ("AI generativa (RAG)", "risponde usando solo le schede di sicurezza ufficiali", B_GREEN),
        ("Raspberry Pi", "elabora tutto sul posto: nessuna immagine salvata", B_RED),
        ("Web app + Cloudflare", "dashboard per il responsabile sicurezza", B_LIGHTBLUE),
    ]
    rh = (h - 1.0) / 5
    for i, (t, d, c) in enumerate(techs):
        yy = y0 + i * rh
        add_box(s, x0, yy + 0.1, 0.12, rh - 0.25, fill=c, radius=0.5)
        add_text(s, x0 + 0.35, yy, w - 1.0, rh, [[(t, {"bold": True, "size": 21, "color": c})], d],
                 size=17, after=1)
    lb = find(s, 22)
    gx, gy, gw, gh = box_of(find(s, 18))
    set_text(lb, "COMPETENZE", size=26, bold=True)
    lb.left, lb.top, lb.width, lb.height = I(gx + 0.25), I(gy + 0.2), I(gw - 0.5), I(0.5)
    add_text(s, gx + 0.25, gy + 0.85, gw - 0.5, gh - 1.0, [
        "• Python", "• Machine learning", "• Web (HTML/JS)", "• Database e API",
        "• Linux e Raspberry Pi", "• Arduino", "• Stampa 3D", "• Norme di sicurezza", "• Video e pitch",
    ], size=17, after=7)


def slide9(s):
    # nel template il testo del foglietto (50 pt) esce dal foglio: lo riduciamo
    for p in find(s, 3).text_frame.paragraphs:
        for r in p.runs:
            r.font.size = Pt(34)


def slide10(s):
    replace_group_name(s)
    set_text(find(s, 53), "SICUREZZA\nNEGLI IMPIANTI\nCHIMICI", size=28, bold=True, color=WHITE)
    needs = {
        29: "DPI dimenticati o indossati male",
        32: "Etichette di pericolo difficili da capire",
        34: "Schede di sicurezza troppo lunghe",
        36: "Stagisti che non conoscono i rischi",
        38: "Quasi-incidenti non segnalati",
        40: "Nessun dato in tempo reale",
        42: "Sostanze incompatibili vicine",
        44: "Operatori di lingue diverse",
    }
    for gid, txt in needs.items():
        x, y, w, h = box_of(find(s, gid))
        add_text(s, x + 0.08, y, w - 0.16, h, [txt], size=15, bold=True, color=NAVY,
                 align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE, spacing=0.92, after=0)
    t = find(s, 55)
    set_text(t, "LA NOSTRA DOMANDA: come aiutare chi lavora in un reparto chimico a proteggersi "
                "e a capire i rischi di una sostanza in pochi secondi?", size=22, bold=True)


def slide13(s):
    for sid, t in zip((27, 28, 30, 29), ("DPI", "Etichette", "Rifiuti", "Agricoltura")):
        set_text(find(s, sid), t, size=9, bold=True)


def slide14(s):
    ideas = [
        (25, 24, "Elisey ★", "SafeZone: varco AI per i DPI + assistente per le etichette"),
        (7, 8, "Andrea", "Cestino AI che riconosce i rifiuti"),
        (29, 28, "Manuel", "Gemello digitale con manutenzione predittiva"),
        (30, 31, "Aimen", "Spruzzatura mirata con AI in vigna"),
        (21, 22, "Cristian", "Passaporto digitale con la CO₂ del prodotto"),
        (13, 14, "Elisey", "Agenti AI che controllano le risorse"),
        (3, 4, "Andrea ★", "Chatbot delle schede di sicurezza → unito a SafeZone"),
        (16, 17, "Manuel", "Sensore IoT per i vapori di solvente"),
    ]
    for oid, cid, owner, txt in ideas:
        set_text(find(s, oid), owner, size=26, bold=True)
        set_text(find(s, cid), txt, size=21)
    set_text(find(s, 27), "8 idee, 2 scelte e unite in SafeZone ★", size=18, bold=True)


def slide15(s):
    for sid, t in zip((16, 17, 19, 18), ("Intervista BASF", "Dataset DPI", "Prototipo", "Pitch")):
        set_text(find(s, sid), t, size=8, bold=True)


def slide16(s):
    for sid, t in zip((27, 28, 32, 29), ("Varco DPI", "Etichette", "Chat SDS", "Dashboard")):
        set_text(find(s, sid), t, size=9, bold=True)
    for sid in (33, 35, 58):
        remove(find(s, sid))
    set_text(find(s, 2), "Elementi di azione", size=34)
    actions = [
        (15, 9, "1 · Ricerca e social", "Manuel + Aimen", ["Intervista BASF e questionari", "Mercato, costi e normative", "Social e video spot"]),
        (18, 11, "2 · AI per i DPI", "Elisey", ["Dataset + foto nostre", "Training YOLO", "Precisione > 90%"]),
        (23, 19, "3 · Schermo e web", "Andrea + Elisey", ["Schermata del varco", "Sito e pannello RSPP", "Risposte dalle SDS"]),
        (43, 39, "4 · Prototipo", "Cristian + Elisey", ["Colonna con Raspberry Pi", "Pezzi stampati in 3D", "Arduino e strisce LED"]),
    ]
    for hid, gid, title, who, items in actions:
        set_text(find(s, hid), title, size=26, bold=True)
        x, y, w, h = box_of(find(s, gid))
        add_text(s, x + 0.25, y + 1.0, w - 0.5, h - 1.1,
                 [[(who, {"bold": True, "color": B_DARKBLUE, "size": 18})]] + ["• " + it for it in items],
                 size=18, after=9)


def slide17(s):
    replace_group_name(s)
    set_text(find(s, 10), "I DATI A SUPPORTO DELLA NOSTRA IDEA", size=30, bold=True)
    x, y, w, h = box_of(find(s, 5))
    x0, y0 = x + 0.45, y + 0.95
    tw, th, gap = 3.85, 2.05, 0.22
    data = [
        ("2.082", "infortuni nella chimica italiana nel 2024 (INAIL)", B_RED),
        ("933", "siti a rischio di incidente rilevante in Italia (ISPRA)", B_ORANGE),
        ("38%", "delle imprese UE usa sostanze pericolose (EU-OSHA)", B_DARKBLUE),
        ("16", "sezioni in ogni scheda di sicurezza: troppe in emergenza", B_GREEN),
        ("9", "pittogrammi di pericolo da riconoscere al volo", B_LIGHTBLUE),
        ("1°", "valore BASF: “health and safety first”", B_DARKGREEN),
    ]
    for i, (v, l, c) in enumerate(data):
        kpi(s, x0 + (i % 2) * (tw + gap), y0 + (i // 2) * (th + gap), tw, th, v, l, c, vsize=36, lsize=15)
    px = x0 + 2 * (tw + gap) + 0.15
    pw = x + w - 0.45 - px
    ph = 3 * th + 2 * gap
    add_box(s, px, y0, pw, ph, fill=NAVY, radius=0.04)
    add_text(s, px + 0.35, y0 + 0.25, pw - 0.7, ph - 0.4, [
        [("I NOSTRI DATI (in raccolta)", {"bold": True, "size": 22, "color": YELLOW})],
        [("Intervista a BASF Zingonia", {"bold": True})],
        "Contatto dal PCTO vinto all'Hackathon BASF",
        [("Questionario: 30+ risposte", {"bold": True})],
        "Tecnici di laboratorio, operatori, studenti PCTO",
        [("Test del prototipo", {"bold": True})],
        "Precisione su 200 foto, tempo di risposta",
        [("Concorrenti", {"bold": True})],
        "Protex AI: 45.000 $ a sito. SafeZone: 1.490 € a varco + 59 €/mese, fatto per la chimica.",
    ], size=17, color=WHITE, after=5)


def slide18(s):
    tb = find(s, 15)
    tf = tb.text_frame
    tb.left, tb.top, tb.width, tb.height = I(1.45), I(1.95), I(11.4), I(6.6)
    blocks = [
        ("COSA FA", "Un varco intelligente all'ingresso delle aree a rischio: badge (sei abilitato a quest'area?), "
                    "controllo dei DPI con l'AI in 2 secondi, info d'emergenza sul prodotto dalla scheda di sicurezza "
                    "e segnalazione dei quasi incidenti per l'RSPP."),
        ("TARGET", "Prima la chimica (3.700 siti, come BASF Zingonia) e i laboratori; poi manifattura e logistica; "
                   "dal 2° anno i grandi cantieri. Vale anche per visitatori e fornitori."),
        ("TIPO DI BUSINESS", "B2B: varco installato a 1.490 € + abbonamento 59 €/mese. Gratis per le scuole."),
        ("PERCHÉ INTERESSA A BASF", "Mette in pratica “health and safety first”, si può testare subito a Zingonia "
                                    "e BASF può offrirlo ai suoi clienti."),
    ]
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
        r.font.bold, r.font.size, r.font.name = True, Pt(28), FONT
        r.font.color.rgb = B_RED
        p.space_after = Pt(2)
        q = tf.add_paragraph()
        r2 = q.add_run()
        r2.text = body
        r2.font.bold, r2.font.size, r2.font.name = False, Pt(24), FONT
        r2.font.color.rgb = INK
        q.space_after = Pt(14)


def slide20(s):
    set_text(find(s, 2), "IL NOSTRO ORGANIGRAMMA", size=40, bold=True, color=NAVY)
    t = find(s, 2)
    t.width, t.height = I(11), I(1.0)
    add_picture_fit(s, SZ_LOGO, 13.6, 0.2, 6.0, 1.5, scale=0.9)
    W = 20.0

    def person(x, y, w, h, role, name, desc, col, badge=None):
        add_box(s, x, y, w, h, fill=WHITE, line=col, radius=0.1, lw=3)
        add_box(s, x, y, w, 0.6, fill=col, radius=0.3)
        add_text(s, x, y, w, 0.6, [role], size=16, bold=True, color=WHITE, align=PP_ALIGN.CENTER, anchor=MSO_ANCHOR.MIDDLE)
        add_text(s, x + 0.15, y + 0.7, w - 0.3, h - 0.75,
                 [[(name, {"bold": True, "size": 20, "color": NAVY})], [(desc, {"size": 15, "color": GREY})]]
                 + ([[(badge, {"size": 14, "bold": True, "color": AMBER})]] if badge else []),
                 align=PP_ALIGN.CENTER, after=3)

    bw, bh = 6.6, 2.45
    tx, ty = (W - bw) / 2, 1.75
    person(tx, ty, bw, bh, "PROJECT MANAGER · AI E SVILUPPO", "Elisey Rotar · 5BI", "coordina il team, modello AI, software e Raspberry Pi", NAVY,
           badge="★ Vincitore Hackathon BASF 2026")
    roles = [
        ("WEB & FRONT-END", "Andrea Valente", "5BI · sito, schermo del varco, pannello", B_DARKBLUE),
        ("RICERCA & BUSINESS", "Manuel Greco", "5BI · dati, mercato, costi, normative", B_GREEN),
        ("HARDWARE & IoT", "Cristian Babaianu", "3BI · colonna, Arduino, LED, 3D", B_ORANGE),
        ("SOCIAL MEDIA", "Aimen Tafihi", "4BI · social, foto, video spot", B_RED),
    ]
    cw, chh, gap = 4.35, 2.3, 0.3
    total = 4 * cw + 3 * gap
    sx = (W - total) / 2
    cy = 5.0
    bus = ty + bh + (cy - ty - bh) / 2
    lc = RGBColor(0x9A, 0xA4, 0xB2)
    add_line(s, W / 2, ty + bh, W / 2, bus, color=lc, width=3)
    add_line(s, sx + cw / 2, bus, sx + total - cw / 2, bus, color=lc, width=3)
    for i, (r, n, d, c) in enumerate(roles):
        xx = sx + i * (cw + gap)
        add_line(s, xx + cw / 2, bus, xx + cw / 2, cy, color=lc, width=3)
        person(xx, cy, cw, chh, r, n, d, c)
    ey = 7.9
    add_box(s, sx, ey, total, 1.2, fill=RGBColor(0xFF, 0xF4, 0xCC), line=AMBER, radius=0.25, lw=2)
    add_text(s, sx + 0.3, ey, total - 0.6, 1.2, [
        [("SUPPORTO:  ", {"bold": True, "color": AMBER}), ("tutor BASF Zingonia (PCTO vinto all'Hackathon BASF) · Dream Coach Junior Achievement · docenti ITI Marconi", {"color": NAVY})]
    ], size=18, anchor=MSO_ANCHOR.MIDDLE, align=PP_ALIGN.CENTER)


def slide21(s):
    for sid, txt in ((22, "AI e software\n(Elisey + Andrea)"), (23, "Hardware e 3D\n(Cristian + Elisey)"),
                     (24, "Ricerca e social\n(Manuel + Aimen)")):
        set_text(find(s, sid), txt, align=PP_ALIGN.LEFT)
    for sid, txt in ((30, "Prototipo AI dei DPI"), (31, "App + assistente SDS"), (32, "Logo e sito web"),
                     (33, "Varco Raspberry + 3D"), (34, "Test con utenti + video"), (35, "Stand e pitch IT/EN")):
        set_text(find(s, sid), txt)
    set_text(find(s, 36), "Attività · SafeZone")


def slide22(s):
    T = 13
    E6 = 1e6 / EMU_IN  # le coordinate del canvas sono misurate in milioni di EMU
    blocks = [
        (0.7, 2.8, 3.2, 4.0, ["BASF Zingonia", "Junior Achievement", "ITI Marconi", "Fornitori Raspberry", "Cloudflare (AI)"]),
        (4.1, 2.12, 3.25, 1.95, ["Addestrare l'AI", "Costruire i varchi", "Installare e formare"]),
        (4.1, 4.78, 3.25, 2.0, ["Dataset DPI + foto nostre", "Team AI, web e hardware", "Schede di sicurezza"]),
        (7.55, 2.12, 3.3, 4.6, [[("Meno infortuni", {"bold": True})], "Badge + DPI in un solo varco",
                                "Emergenza prodotto in 1 tocco", "Quasi incidenti in 10 s", "Niente cloud, niente video"]),
        (11.05, 2.12, 3.2, 1.95, ["Installazione e formazione", "Assistenza in italiano"]),
        (11.05, 4.78, 3.2, 2.0, ["Vendita diretta B2B", "Fiere (Ambiente Lavoro)", "Referenza BASF"]),
        (14.45, 2.12, 3.1, 4.6, ["Impianti chimici", "Laboratori e farmaceutica", "Manifattura e logistica", "Grandi cantieri (anno 2)", "Scuole (gratis)"]),
        (0.7, 7.6, 8.3, 2.1, ["Varco ~295 € + installazione ~150 €  ·  Marcatura CE", "Team, ufficio, privacy e assicurazione: ~75.000 €/anno"]),
        (9.3, 7.6, 8.2, 2.1, ["Varco installato 1.490 €  ·  Abbonamento 59 €/mese", "Pareggio: ~57 varchi nel 1° anno"]),
    ]
    for x, y, w, h, body in blocks:
        paras = [b if isinstance(b, list) else "• " + b for b in body]
        add_text(s, x * E6, y * E6, w * E6, h * E6, paras, size=T, after=4)
    add_picture_fit(s, SZ_ICON, 17.05 * E6, 0.2 * E6, 1.1 * E6, 1.1 * E6, scale=0.95)


def slide_mercato(s):
    """Slide aggiunta dopo l'incontro con il Dream Coach di Junior Achievement: quanto è grande il mercato."""
    add_text(s, 0.8, 0.4, 12.5, 1.0, ["IL NOSTRO MERCATO"], size=28, bold=True, color=NAVY)
    add_text(s, 0.8, 1.25, 12.5, 0.6, ["Partiamo dalla chimica, cresciamo ovunque i DPI sono obbligatori"], size=15, color=GREY)
    add_picture_fit(s, SZ_LOGO, 13.6, 0.2, 6.0, 1.5, scale=0.9)
    # cerchi annidati (mercato totale, servibile, obiettivo), appoggiati sulla stessa base
    base = 10.6
    for d, fill, line in ((8.0, RGBColor(0xE6, 0xEE, 0xF8), B_DARKBLUE), (5.4, RGBColor(0xC9, 0xE6, 0xF4), B_LIGHTBLUE), (2.8, YELLOW, AMBER)):
        add_box(s, 5.0 - d / 2, base - d, d, d, fill=fill, line=line, shape=MSO_SHAPE.OVAL, lw=2.5)
    add_text(s, 2.6, 3.05, 4.8, 1.6, [[("MERCATO TOTALE", {"bold": True, "color": B_DARKBLUE})],
                                     "Industria + costruzioni in Italia"], size=13, align=PP_ALIGN.CENTER, after=2)
    add_text(s, 3.1, 5.6, 3.8, 1.6, [[("SERVIBILE", {"bold": True, "color": B_DARKBLUE})],
                                    "Chimica, laboratori, manifattura, logistica, grandi cantieri"], size=12, align=PP_ALIGN.CENTER, after=2)
    add_text(s, 3.7, 8.45, 2.6, 1.5, [[("OBIETTIVO", {"bold": True, "color": NAVY})], "Anno 1 · Lombardia"],
             size=12, align=PP_ALIGN.CENTER, after=2)
    # numeri a destra
    rows = [
        ("900.000+", "imprese in Italia dove servono i DPI: industria e costruzioni (stima su dati ISTAT)", B_DARKBLUE),
        ("3.700", "siti chimici (Federchimica), 933 a rischio Seveso: circa 7.400 varchi solo nella chimica", B_LIGHTBLUE),
        ("57 varchi", "nel 1° anno = pareggio: lo 0,8% della sola chimica. Si parte da BASF Zingonia", AMBER),
    ]
    x, w, y = 9.9, 9.4, 1.95
    for v, lab, col in rows:
        add_box(s, x, y, w, 1.55, fill=LIGHT, radius=0.1)
        add_box(s, x, y + 0.18, 0.1, 1.19, fill=col, radius=0.5)
        add_text(s, x + 0.3, y, 3.0, 1.55, [v], size=26, bold=True, color=col, anchor=MSO_ANCHOR.MIDDLE)
        add_text(s, x + 3.35, y, w - 3.55, 1.55, [lab], size=13, anchor=MSO_ANCHOR.MIDDLE, spacing=0.95)
        y += 1.72
    add_box(s, x, y, w, 1.5, fill=NAVY, radius=0.1)
    add_text(s, x + 0.3, y, w - 0.6, 1.5, [
        [("1.490 € a varco + 59 €/mese", {"bold": True, "color": YELLOW})],
        "Un sito con 3 varchi: ~6.600 € il 1° anno. Concorrente: 45.000 $ a sito.",
    ], size=13, color=WHITE, anchor=MSO_ANCHOR.MIDDLE, after=3)
    y += 1.65
    add_box(s, x, y, w, 1.45, fill=RGBColor(0xFF, 0xF4, 0xCC), line=AMBER, radius=0.1, lw=2)
    add_text(s, x + 0.3, y, w - 0.6, 1.45, [
        [("Anno 2 · SafeZone Cantiere", {"bold": True, "color": AMBER})],
        "Versione stagna a batteria, a noleggio, con il nuovo badge di cantiere. Le costruzioni: 175 morti nel 2025.",
    ], size=12, color=NAVY, anchor=MSO_ANCHOR.MIDDLE, after=3)


def aggiungi_slide_mercato(prs, dopo=22):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    slide_mercato(s)
    lst = prs.slides._sldIdLst
    el = lst[-1]
    lst.remove(el)
    lst.insert(dopo, el)


def main():
    prs = Presentation(str(SRC))
    fix_template_fonts(prs)
    fns = {1: slide1, 2: slide2, 3: slide3, 4: slide4, 5: slide5, 6: slide6, 7: slide7,
           9: slide9, 10: slide10, 13: slide13, 14: slide14, 15: slide15, 16: slide16, 17: slide17,
           18: slide18, 20: slide20, 21: slide21, 22: slide22}
    for i, s in enumerate(prs.slides, 1):
        if i in fns:
            fns[i](s)
        else:
            replace_group_name(s)
    aggiungi_slide_mercato(prs)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(OUT))
    print("salvato", OUT)


if __name__ == "__main__":
    main()
