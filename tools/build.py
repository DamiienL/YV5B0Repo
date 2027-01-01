#!/usr/bin/env python3
"""Construit repo.json (français) et en/repo.json (anglais) à partir de sources/.
Usage : tools/build.py chemin/vers/jinsb/tools/make_source.py
Un champ « title_en », « options_en »... remplace « title », « options »... dans la version anglaise."""
import json, os, shutil, subprocess, sys, tempfile
racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def choisir(x, en):
    if isinstance(x, list): return [choisir(v, en) for v in x]
    if not isinstance(x, dict): return x
    return {k: choisir(x.get(k + "_en", v) if en else v, en) for k, v in x.items() if not k.endswith("_en")}
for en, sortie in ((False, "repo.json"), (True, "en/repo.json")):
    with tempfile.TemporaryDirectory() as t:
        d = os.path.join(t, "sources"); shutil.copytree(os.path.join(racine, "sources"), d)
        for dossier, _, fichiers in os.walk(d):
            for f in fichiers:
                if f.endswith(".json"):
                    p = os.path.join(dossier, f); j = choisir(json.load(open(p, encoding="utf-8")), en)
                    json.dump(j, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        s = os.path.join(racine, sortie); os.makedirs(os.path.dirname(s), exist_ok=True)
        subprocess.check_call([sys.executable, sys.argv[1], d, "--inline", s])
