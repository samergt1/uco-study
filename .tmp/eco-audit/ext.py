import sys, glob, os
from pypdf import PdfReader
out = sys.argv[1]
root = r"public\materiales\1-primero\economia-empresa\temario"
for tema_dir in sorted(glob.glob(os.path.join(root, "tema-*"))):
    n = int(os.path.basename(tema_dir).split("-")[1])
    for f in sorted(glob.glob(os.path.join(tema_dir, "*.pdf"))):
        base = os.path.basename(f).lower()
        txt = "\n".join((p.extract_text() or "") for p in PdfReader(f).pages)
        if n == 1:
            if "ciencia" in base: key = "t1-ciencia"
            elif "jur" in base: key = "t1-formas"
            elif "ideas" in base: key = "t1-ideas"
            else: key = "t1-otros"
        else:
            key = f"t{n:02d}"
        with open(os.path.join(out, key + ".txt"), "w", encoding="utf-8") as fh:
            fh.write(txt)
        print(key, len(txt))
