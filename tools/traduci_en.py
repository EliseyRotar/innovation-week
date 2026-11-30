"""Crea la versione inglese della presentazione partendo da quella italiana compilata.

Uso:  python3 tools/compila_template.py && python3 tools/traduci_en.py
Il design resta identico: si sostituisce solo il testo di ogni 'run'."""
import sys
from pathlib import Path

from pptx import Presentation

sys.path.insert(0, str(Path(__file__).resolve().parent))
from traduzioni_en import EN as _EN  # noqa: E402


def norm(t):
    """ignora spazi invisibili e non separabili presenti nel template"""
    return t.replace("\u200b", "").replace("\xa0", " ")


EN = {norm(k): v for k, v in _EN.items()}

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "consegne" / "Innovationweek_26-27_TeamCatalyst_SafeZone.pptx"
OUT = ROOT / "consegne" / "Innovationweek_26-27_TeamCatalyst_SafeZone_EN.pptx"


def text_frames(shapes):
    for sh in shapes:
        if sh.shape_type == 6:
            yield from text_frames(sh.shapes)
            continue
        if sh.has_text_frame:
            yield sh.text_frame
        if getattr(sh, "has_table", False) and sh.has_table:
            for row in sh.table.rows:
                for cell in row.cells:
                    yield cell.text_frame


def main():
    prs = Presentation(str(SRC))
    done = 0
    for s in prs.slides:
        for tf in text_frames(s.shapes):
            for p in tf.paragraphs:
                for r in p.runs:
                    key = norm(r.text)
                    if key in EN:
                        r.text = EN[key]
                        done += 1
    prs.save(str(OUT))
    print("tradotte", done, "frasi ->", OUT)


if __name__ == "__main__":
    main()
