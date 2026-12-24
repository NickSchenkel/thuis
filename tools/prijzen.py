"""Maakt ah.json uit de open dataset van Checkjebon (MIT): https://github.com/supermarkt/checkjebon"""
import json, pathlib, re, sys
src, datum = sys.argv[1], sys.argv[2]
ah = next(s for s in json.load(open(src, encoding="utf-8")) if s["n"] == "ah")["d"]
schoon = lambda t: re.sub(r"\s+", " ", t or "").strip()
rijen = [[int(m[1]), schoon(p["n"]), schoon(p["s"]), p["p"]] for p in ah if p.get("p") and (m := re.match(r"wi(\d+)", p["l"]))]
if len(rijen) < 5000:
    sys.exit(f"Maar {len(rijen)} producten gevonden, oude lijst blijft staan")
doel = pathlib.Path(__file__).parent.parent / "ah.json"
doel.write_text('{"datum":%s,"p":[\n' % json.dumps(datum) + ",\n".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in rijen) + "\n]}\n", encoding="utf-8")
print(len(rijen), "producten")
