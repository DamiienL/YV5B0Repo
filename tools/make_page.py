#!/usr/bin/env python3
"""Construit index.html, la page web du dépôt, à partir de sources/. Usage : python3 tools/make_page.py"""
import glob, html, json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); e = html.escape
FR = json.load(open(os.path.join(R, 'tools/fr.json'), encoding='utf-8'))      # textes français de la page ; jinsb affiche l'anglais
groupes = {}
def lien(p): return f'<a class="outil" href="{e(p["lien"][0])}">{e(p["lien"][1])}</a>' if p.get('lien') else ''
for f in sorted(glob.glob(os.path.join(R, 'sources/tweaks/*/package.json'))):
    p = json.load(open(f, encoding='utf-8')); p.update(FR.get(p['id'], {})); p['icone'] = os.path.relpath(os.path.dirname(f), R) + '/icon.png'
    groupes.setdefault(p.get('section', 'Tweaks').split(' · ')[0].strip(), []).append(p)
fete = [g for g in groupes if '2027' in g]
n = sum(map(len, groupes.values())); blocs = []
for g in sorted(groupes, key=lambda x: (x not in fete, x.replace('É', 'E'))):
    lignes = ''.join(f'''<details><summary><img src="{e(p['icone'])}" alt="" width="52" height="52"><span class="t"><b>{e(p['name'])}</b><small>{e(p['author'])} · {e(p['version'])}</small><span class="d">{e(p['description'].split(' / ')[0])}</span></span><svg class="f" viewBox="0 0 8 14" aria-hidden="true"><path d="m1 1 6 6-6 6"/></svg></summary>{lien(p)}</details>'''
                     for p in sorted(groupes[g], key=lambda p: p['name'].lower()))
    blocs.append(f'<section><h2>{e(g)}</h2><div class="carte">{lignes}</div></section>')
page = f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>YV5B0 Repo · tweaks jinsb pour iOS 27</title>
<meta name="description" content="{n} tweaks jinsb pour iOS 27, par YV5B0.">
<meta property="og:title" content="YV5B0 Repo"><meta property="og:description" content="{n} tweaks jinsb pour iOS 27.">
<meta name="theme-color" content="#000000"><link rel="icon" href="sources/icon.png"><link rel="apple-touch-icon" href="sources/icon.png">
<style>
:root{{--carte:#1c1c1e;--trait:#38383a;--doux:#98989f;--bleu:#4aa3ff}}
*{{box-sizing:border-box;margin:0;-webkit-tap-highlight-color:transparent}}
html{{background:#000;color-scheme:dark}}
body{{color:#fff;font:17px/1.3 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif;-webkit-text-size-adjust:100%}}
button{{font:inherit;color:inherit;border:0;cursor:pointer}}
a{{color:var(--bleu);text-decoration:none}}
:focus-visible{{outline:3px solid var(--bleu);outline-offset:2px}}
.haut{{position:sticky;top:0;z-index:2;padding:calc(14px + env(safe-area-inset-top)) 20px 12px;background:linear-gradient(#000 70%,transparent)}}
.haut>*{{max-width:600px;margin-inline:auto}}
.titre{{display:flex;align-items:center;justify-content:center;gap:10px;height:44px;margin-bottom:12px}}
.titre img{{border-radius:8px}}
h1{{font-size:18px;font-weight:600}}
.verre{{background:rgba(44,44,48,.72);-webkit-backdrop-filter:blur(22px) saturate(1.6);backdrop-filter:blur(22px) saturate(1.6);box-shadow:inset 0 0 0 1px rgba(255,255,255,.11),inset 0 1px 0 rgba(255,255,255,.14)}}
.lien{{display:flex;align-items:center;gap:10px;width:100%;height:46px;padding:0 16px;border-radius:23px;text-align:left}}
.lien span{{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:16px}}
svg{{flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}}
.lien svg{{width:20px;height:20px}}
.lien svg:last-child{{color:var(--bleu)}}
.lien:active{{opacity:.6}}
main{{max-width:640px;margin:auto;padding:4px 20px calc(40px + env(safe-area-inset-bottom))}}
.aide{{padding:0 20px;font-size:14px;color:var(--doux)}}
h2{{margin:32px 20px 8px;font-size:17px;font-weight:600;color:var(--doux)}}
.carte{{background:var(--carte);border-radius:26px;overflow:hidden}}
summary{{display:flex;align-items:center;gap:12px;padding:16px 20px;list-style:none;cursor:pointer}}
summary::-webkit-details-marker{{display:none}}
summary:active{{background:#2a2a2d}}
summary:focus-visible{{outline-offset:-3px;border-radius:26px}}
details+details summary{{position:relative}}
details+details summary::before{{content:"";position:absolute;inset:0 20px auto;height:1px;background:var(--trait)}}
summary img{{border-radius:12px;flex:none}}
.t{{flex:1;min-width:0;display:grid;gap:2px}}
.t b{{font-weight:600}}
.t small,.d{{font-size:14px;color:var(--doux)}}
.d{{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}}
details[open] .d{{display:block}}
.f{{width:8px;height:14px;color:#6b6b70;transition:transform .2s}}
details[open] .f{{transform:rotate(90deg)}}

.outil{{display:block;margin:0 20px 18px;padding:13px;border-radius:16px;background:#2c2c2e;text-align:center;font-weight:600}}
.x{{display:block;margin:28px auto 0;padding:12px;text-align:center;font-weight:600}}
footer{{margin:16px 20px 0;font-size:14px;color:var(--doux)}}
@media(prefers-reduced-motion:reduce){{.f{{transition:none}}}}
</style></head><body>
<div class="haut"><div class="titre"><img src="sources/icon.png" alt="" width="32" height="32"><h1>YV5B0 Repo</h1></div>
<button class="lien verre copier" type="button" aria-label="Copier l'adresse de la source"><svg viewBox="0 0 24 24"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.500 1.500M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.500-1.500"/></svg><span id="adresse" aria-live="polite">https://damiienl.github.io/YV5B0Repo/</span><svg viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="3"/><path d="M15 9V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v5a3 3 0 0 0 3 3h2"/></svg></button></div>
<main><p class="aide">Touchez le lien pour le copier, puis dans jinsb : Sources, + et collez-le.</p>
{''.join(blocs)}
<footer>{n} tweaks pour iOS 27, par YV5B0. Ils s'arrêtent au prochain respring : relancez alors Inject. HideBar est d'Alaaaya, iPad Dock est adapté de Cyanide-terminus (kolbicz, Banana). Crédits et licences complets sur <a href="https://github.com/DamiienL/YV5B0Repo">GitHub</a>.</footer>
<a class="x" href="https://x.com/YV5B0">Twitter/X : @YV5B0</a></main>
<script>
const a=document.getElementById('adresse');
if(/^https?:/.test(location.protocol))a.textContent=location.href.split(/[?#]/)[0].replace(/index\\.html$/,'');
const adresse=a.textContent;let retour;
function dire(t){{a.textContent=t;clearTimeout(retour);retour=setTimeout(()=>a.textContent=adresse,1800)}}
async function copier(){{
  try{{await navigator.clipboard.writeText(adresse);dire('Lien copié')}}
  catch(x){{const z=document.createElement('textarea');z.value=adresse;document.body.append(z);z.select();const ok=document.execCommand('copy');z.remove();ok?dire('Lien copié'):prompt('Copiez ce lien :',adresse)}}
}}
document.querySelectorAll('.copier').forEach(b=>b.onclick=copier);
</script></body></html>
'''
open(os.path.join(R, 'index.html'), 'w', encoding='utf-8').write(page); print('index.html :', n, 'tweaks')
