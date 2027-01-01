#!/usr/bin/env python3
"""Construit index.html, la page web du dépôt, à partir de sources/. Usage : python3 tools/make_page.py"""
import glob, html, json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); e = html.escape
groupes = {}
for f in sorted(glob.glob(os.path.join(R, 'sources/tweaks/*/package.json'))):
    p = json.load(open(f, encoding='utf-8')); p['icone'] = os.path.relpath(os.path.dirname(f), R) + '/icon.png'
    groupes.setdefault(p.get('section', 'Tweaks').split(' · ')[0].strip(), []).append(p)
fete = [g for g in groupes if '2027' in g]
n = sum(map(len, groupes.values())); blocs = []
for g in sorted(groupes, key=lambda x: (x not in fete, x.replace('É', 'E'))):
    lignes = ''.join(f'''<li><img src="{e(p['icone'])}" alt="" width="56" height="56" loading="lazy"><div><h3>{e(p['name'])} <span>{e(p['version'])}</span></h3><p>{e(p['description'].split(' / ')[0])}</p></div></li>'''
                     for p in sorted(groupes[g], key=lambda p: p['name'].lower()))
    blocs.append(f'<section><h2>{e(g)}</h2><ul>{lignes}</ul></section>')
page = f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>YV5B0 Repo · tweaks jinsb pour iOS 27</title>
<meta name="description" content="{n} tweaks jinsb en français pour iOS 27, par YV5B0.">
<meta property="og:title" content="YV5B0 Repo"><meta property="og:description" content="{n} tweaks jinsb en français pour iOS 27.">
<meta name="theme-color" content="#0b0d14"><link rel="icon" href="sources/icon.png"><link rel="apple-touch-icon" href="sources/icon.png">
<style>
:root{{--fond:#0b0d14;--carte:#161a25;--trait:#262c3b;--texte:#f3f5fa;--doux:#a3abbd;--bleu:#2f74f5;--rouge:#f04a57}}
*{{box-sizing:border-box;margin:0}}
body{{background:var(--fond);color:var(--texte);font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;-webkit-text-size-adjust:100%}}
body::before{{content:"";display:block;height:5px;background:linear-gradient(90deg,var(--bleu) 33.3%,#fff 33.3% 66.6%,var(--rouge) 66.6%)}}
main{{max-width:680px;margin:0 auto;padding:36px 20px calc(48px + env(safe-area-inset-bottom))}}
header{{display:flex;gap:18px;align-items:center}}
header img{{border-radius:20px}}
h1{{font-size:30px;line-height:1.15;letter-spacing:-.02em}}
header p,li p,.aide,footer{{color:var(--doux)}}
.ajout{{margin:28px 0 8px;padding:18px;background:var(--carte);border:1px solid var(--trait);border-radius:20px}}
.ajout p{{margin-bottom:12px}}
code{{display:block;padding:12px 14px;background:var(--fond);border-radius:12px;font:14px/1.5 ui-monospace,Menlo,monospace;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all}}
button{{width:100%;min-height:48px;margin-top:12px;border:0;border-radius:14px;background:var(--bleu);color:#fff;font-family:inherit;font-size:16px;font-weight:600;cursor:pointer}}
button:active{{opacity:.8}}
button:focus-visible,a:focus-visible{{outline:3px solid #fff;outline-offset:2px}}
h2{{margin:32px 4px 10px;font-size:15px;color:var(--doux)}}
ul{{list-style:none;padding:0;background:var(--carte);border:1px solid var(--trait);border-radius:20px}}
li{{display:flex;gap:14px;padding:16px}}
li+li{{border-top:1px solid var(--trait)}}
li img{{border-radius:13px;flex:none}}
li div{{min-width:0}}
h3{{font-size:17px}}
h3 span{{font-weight:400;font-size:13px;color:var(--doux);margin-left:4px}}
li p{{font-size:15px;margin-top:2px}}
footer{{margin-top:36px;font-size:14px}}
footer p+p{{margin-top:10px}}
a{{color:#7fabff}}
</style></head><body><main>
<header><img src="sources/icon.png" alt="" width="84" height="84"><div><h1>YV5B0 Repo</h1><p>{n} tweaks jinsb pour iOS 27, en français</p></div></header>
<div class="ajout"><p>Dans jinsb, ouvrez <b>Sources</b>, touchez <b>+</b> et collez cette adresse :</p><code id="adresse">https://damiienl.github.io/YV5B0Repo/</code><button id="copier" type="button">Copier l'adresse</button></div>
<p class="aide">Les tweaks s'arrêtent au prochain respring : relancez alors Inject.</p>
{''.join(blocs)}
<footer><p>Par YV5B0 · <a href="https://x.com/YV5B0">@YV5B0 sur X</a> · <a href="https://github.com/DamiienL/YV5B0Repo">Code sur GitHub</a></p>
<p>HideBar est d'Alaaaya. iPad Dock est adapté de Cyanide-terminus (kolbicz, Banana). Crédits et licences complets sur GitHub.</p></footer>
</main><script>
const a=document.getElementById('adresse'),b=document.getElementById('copier');
if(/^https?:/.test(location.protocol))a.textContent=location.href.split(/[?#]/)[0].replace(/index\\.html$/,'');
b.onclick=async()=>{{try{{await navigator.clipboard.writeText(a.textContent);b.textContent='Adresse copiée'}}catch(x){{getSelection().selectAllChildren(a);b.textContent='Adresse sélectionnée, copiez-la'}}setTimeout(()=>b.textContent="Copier l'adresse",2500)}};
</script></body></html>
'''
open(os.path.join(R, 'index.html'), 'w', encoding='utf-8').write(page); print('index.html :', n, 'tweaks')
