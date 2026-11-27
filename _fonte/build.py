"""Gera o site EVOXFIT Fitness Health Club (demo v2 · UNO Studio).

Dois clubes (Maia e Aveiro), dois idiomas (PT na raiz, EN em /en/), páginas estáticas.
  python3 _fonte/build.py

Dados:    _fonte/site.json   (clubes, zonas, planos)
Conteúdo: _fonte/pages.py    (cada página é uma função que devolve (meta, corpo))
O PT está no HTML; o EN em data-en="…" (o JS troca ao carregar; nas páginas /en/ a língua inicial já é EN).
"""
import json, os, re, glob, html, shutil, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
S = json.load(open(os.path.join(HERE, 'site.json'), encoding='utf-8'))
CLUBS = S['clubes']
MARCA = S['marca']
BASE_URL = (MARCA.get('base_url') or '').rstrip('/')

def esc(s): return html.escape(str(s), quote=True)
def bi(pt, en, tag='span', cls=''):
    c = f' class="{cls}"' if cls else ''
    return f'<{tag}{c} data-en="{esc(en)}">{pt}</{tag}>'

def svg(body, extra=''):
    return f'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"{extra}>{body}</svg>'

ICON = {
    "arrow": svg('<path d="M4 12h15M13 6l6 6-6 6"/>', ' class="arr"'),
    "up": svg('<path d="M7 17L17 7M8 7h9v9"/>'),
    "phone": svg('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
    "wa": '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2Zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.42.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z"/></svg>',
    "menu": svg('<path class="b1" d="M3 7h18"/><path class="b2" d="M3 12h18"/><path class="b3" d="M3 17h12"/>'),
    "down": svg('<path d="M12 4v15M6 13l6 6 6-6"/>'),
    "close": svg('<path d="M5 5l14 14M19 5L5 19"/>'),
    "pin": svg('<path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.8" r="2.3"/>'),
    "clock": svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    "desk": svg('<rect x="3" y="9" width="18" height="9" rx="3"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>'),
    "star": '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8L12 2.8Z"/></svg>',
    "ig": svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>'),
    "dumbbell": svg('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
    "parking": svg('<rect x="4" y="3" width="16" height="18" rx="5"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>'),
    "users": svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.5a5 5 0 0 1 4.5 5"/>'),
    "user": svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    "bolt": svg('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'),
    "left": svg('<path d="M15 5l-7 7 7 7"/>'),
    "right": svg('<path d="M9 5l7 7-7 7"/>'),
    "check": svg('<path d="M5 12.5l4.5 4.5L19 7"/>'),
    "cal": svg('<rect x="3.5" y="5" width="17" height="15.5" rx="4"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
    "mail": svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 6 8-6"/>'),
    "sheet": svg('<rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M4 9h16M4 14.5h16M10 9v11.5"/>'),
    "swap": svg('<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>'),
    "edit": svg('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/>'),
    "chart": svg('<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>'),
    "calm": svg('<path d="M3 12h4l2-5 4 10 2-5h6"/>'),
}

# ---------------------------------------------------------------- contexto
class Ctx:
    """Uma página a gerar: idioma, clube e caminho de saída."""
    def __init__(self, lang, club, outpath):
        self.lang, self.club, self.out = lang, club, outpath
        self.K = CLUBS[club] if club else None
        self.depth = outpath.count('/')
        self.P = '../' * self.depth
    @property
    def en(self): return self.lang == 'en'
    def asset(self, p): return self.P + 'assets/' + p
    def img(self, name):
        """As ilustrações com a placa «MAIA» têm versão própria para o Aveiro (placa «AVEIRO»)."""
        if self.club == 'aveiro' and name in ('ev-fachada.jpg', 'ev-exterior.jpg', 'ev-entrada.jpg'): name = name.replace('.jpg', '-aveiro.jpg')
        return self.asset('img/' + name)
    def home(self): return 'index.html'
    def other(self):
        o = [k for k in CLUBS if k != self.club][0]
        return o

def _rel(frm, to):
    return os.path.relpath(to, os.path.dirname(frm) or '.').replace(os.sep, '/')

def out_for(lang, club, file):
    return ('en/' if lang == 'en' else '') + (club + '/' if club else '') + file

# ---------------------------------------------------------------- dados dos clubes
DAYS_PT = {1: "Segunda-feira", 2: "Terça-feira", 3: "Quarta-feira", 4: "Quinta-feira", 5: "Sexta-feira", 6: "Sábado", 0: "Domingo"}
DAYS_EN = {1: "Monday", 2: "Tuesday", 3: "Wednesday", 4: "Thursday", 5: "Friday", 6: "Saturday", 0: "Sunday"}
ABB_PT = {1: "Seg", 2: "Ter", 3: "Qua", 4: "Qui", 5: "Sex", 6: "Sáb", 0: "Dom"}
ABB_EN = {1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat", 0: "Sun"}
ORDER = [1, 2, 3, 4, 5, 6, 0]

def spans(dias):
    out = []
    for d in ORDER:
        h = dias.get(str(d), [])
        key = '; '.join(f'{a}–{b}' for a, b in h)
        if out and out[-1][2] == key: out[-1][1] = d
        else: out.append([d, d, key])
    return out

def hours_html(K):
    dias = K['rececao']['dias']
    def label(a, b, lang):
        n = DAYS_PT if lang == 'pt' else DAYS_EN
        if a == b: return n[a]
        return (n[a] + ' a ' + n[b].split('-')[0].lower()) if lang == 'pt' else (n[a] + ' to ' + n[b])
    rows_pt = ''.join(f'<li><span>{label(a, b, "pt")}</span><b>{k or "Fechada"}</b></li>' for a, b, k in spans(dias))
    rows_en = ''.join(f'<li><span>{label(a, b, "en")}</span><b>{k or "Closed"}</b></li>' for a, b, k in spans(dias))
    return ('<div class="hours-card"><h3 data-en="Gym access">Acesso ao ginásio</h3><ul class="hours"><li><span data-en="Every day">Todos os dias</span><b data-en="24 hours">24 horas</b></li></ul></div>'
            f'<div class="hours-card"><h3 data-en="Reception">Receção</h3><ul class="hours" data-en="{esc(rows_en)}">{rows_pt}</ul></div>')

def rec_line(K):
    def lab(a, b, ab): return ab[a] if a == b else ab[a] + '–' + ab[b]
    sp = [(a, b, k) for a, b, k in spans(K['rececao']['dias']) if k]
    pt = ' · '.join(f'{lab(a, b, ABB_PT)} {k.replace("; ", " e ")}' for a, b, k in sp)
    en = ' · '.join(f'{lab(a, b, ABB_EN)} {k.replace("; ", " and ")}' for a, b, k in sp)
    return f'<span data-en="{esc(en)}">{pt}</span>'

def rec_core(K):
    w = K['rececao']['dias'].get('1') or next((v for v in K['rececao']['dias'].values() if v), [])
    return (w[0][0][:2] + '–' + w[-1][1][:2]) if w else '—'

def rec_tag(K):
    if not K['rececao'].get('exemplo'): return ''
    return bi('Horário de exemplo, a confirmar com o ginásio', 'Sample hours, to be confirmed with the gym', 'span', 'chip chip--note')

def ex_tag(pt, en):
    return bi(pt, en, 'span', 'chip chip--note')

def nota_num(K): return float(str(K['nota']).replace(',', '.')) if K.get('nota') else 0

def wa_msg(K, lang):
    return MARCA['wa_msg_' + lang].replace('{cidade}', K['cidade' if lang == 'pt' else 'cidade_en'])

def wa_link(K, pt, en, cls='btn', inner='', extra=''):
    href = f"https://wa.me/{K['whatsapp']}?text=" + __import__('urllib.parse', fromlist=['quote']).quote(pt)
    return f'<a class="{cls}" href="{href}" data-wa="{esc(pt)}" data-wa-en="{esc(en)}" target="_blank" rel="noopener"{extra}>{inner}</a>'

def morada_txt(K):
    return f"{K['morada']}, {K['codigo_postal']}" if K['morada'] else ''

# ---------------------------------------------------------------- configuração inline (por clube)
def config_js(c):
    K = c.K
    cfg = {"lang": c.lang, "assets": c.P + 'assets/'}
    if K:
        cfg.update({"club": c.club, "nome": K['nome'], "cidade": K['cidade'], "cidadeEn": K['cidade_en'], "wa": K['whatsapp'],
                    "tel": K['telefone_e164'], "telDisplay": K['telefone'], "rota": K['google_rota'],
                    "rececao": K['rececao']['dias'], "rececaoExemplo": bool(K['rececao'].get('exemplo')),
                    "rececaoNota": {"pt": "Horário de exemplo, a confirmar com o ginásio.", "en": "Sample hours, to be confirmed with the gym."},
                    "zonas": len(S['zonas']), "nota": nota_num(K), "avaliacoes": K['n_avaliacoes'],
                    "planos": [{"id": p['id'], "pt": p['pt'], "en": p['en']} for p in S['planos']],
                    "clubes": {k: {"nome": v['nome'], "cidade": v['cidade'], "wa": v['whatsapp']} for k, v in CLUBS.items()}})
    else:
        cfg.update({"wa": CLUBS['maia']['whatsapp'], "clubes": {k: {"nome": v['nome'], "cidade": v['cidade'], "wa": v['whatsapp']} for k, v in CLUBS.items()}})
    return '<script>window.EVOX=' + json.dumps(cfg, ensure_ascii=False) + ';</script>'

# ---------------------------------------------------------------- cabeçalho do documento
def schema_gym(c):
    K = c.K
    d = {"@context": "https://schema.org", "@type": "ExerciseGym", "name": "EVOXFIT Fitness Health Club " + K['cidade'],
         "description": "Ginásio aberto 24 horas, todos os dias." if not c.en else "Gym open 24 hours, every day.",
         "telephone": K['telefone_e164'], "image": (BASE_URL + '/' if BASE_URL else c.P) + "assets/og.png",
         "address": {"@type": "PostalAddress", "addressLocality": K['cidade'], "addressCountry": "PT"},
         "openingHoursSpecification": [{"@type": "OpeningHoursSpecification", "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], "opens": "00:00", "closes": "23:59"}],
         "hasMap": K['google_ficha'], "inLanguage": c.lang, "slogan": "We Got This"}
    if K['morada']:
        d["address"].update({"streetAddress": K['morada'], "postalCode": K['codigo_postal'].split(' ')[0]})
    if K.get('lat'):
        d["geo"] = {"@type": "GeoCoordinates", "latitude": K['lat'], "longitude": K['lng']}
    if K['instagram']: d["sameAs"] = [K['instagram']]
    return '<script type="application/ld+json">' + json.dumps(d, ensure_ascii=False) + '</script>'

def head(c, m):
    title = m['title_en'] if c.en else m['title']
    desc = m['desc_en'] if c.en else m['desc']
    alts = ''
    if BASE_URL and m.get('alt_pt') and m.get('alt_en'):
        alts = (f'<link rel="canonical" href="{BASE_URL}/{m["alt_en"] if c.en else m["alt_pt"]}">'
                f'<link rel="alternate" hreflang="pt-PT" href="{BASE_URL}/{m["alt_pt"]}">'
                f'<link rel="alternate" hreflang="en" href="{BASE_URL}/{m["alt_en"]}">'
                f'<link rel="alternate" hreflang="x-default" href="{BASE_URL}/{m["alt_pt"]}">')
    ld = schema_gym(c) if (m.get('ldjson') and c.K) else ''
    lang_attr = ' data-lang="en"' if c.en else (' data-lang="pt"' if c.club or m.get('fixlang') else '')
    robots = '<meta name="robots" content="noindex,nofollow">' if m.get('noindex') else ''
    return f'''<!doctype html>
<html lang="{'en' if c.en else 'pt-PT'}" class="no-js"{lang_attr} data-title-en="{esc(m['title_en'])}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#1f1f23">
{robots}
<meta property="og:type" content="website">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:image" content="{c.asset('og.png')}">
<meta property="og:locale" content="{'en_GB' if c.en else 'pt_PT'}">
<link rel="icon" href="{c.asset('img/logo-evoxfit-128.png')}" type="image/png">
<link rel="preload" href="{c.asset('fonts/archivo-wdth.woff2')}" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add("js-anim")</script>
<link rel="stylesheet" href="{c.asset('css/style.css')}">
<link rel="stylesheet" href="{c.asset('css/v2.css')}">
{alts}
{ld}
</head>'''

# ---------------------------------------------------------------- navegação
NAV = [
    ("inicio", "index.html", "Início", "Home"),
    ("planos", "planos.html", "Planos", "Plans"),
    ("aulas", "aulas.html", "Aulas", "Classes"),
    ("equipa", "equipa.html", "Equipa", "Team"),
    ("inscricao", "pre-inscricao.html", "Pré-inscrição", "Pre-enrol"),
    ("contactos", "contactos.html", "Contactos", "Contact"),
]

def lang_switch(c, page_file):
    """Botões PT/EN. Nas páginas de clube levam à página equivalente na outra língua."""
    tgt = {l: _rel(c.out, out_for(l, c.club, page_file)) for l in ('pt', 'en')}
    return (f'<div class="lang" role="group" aria-label="Idioma" data-en-aria="Language">'
            f'<button type="button" data-lang="pt" data-href="{tgt["pt"]}" aria-pressed="{"false" if c.en else "true"}">PT</button>'
            f'<button type="button" data-lang="en" data-href="{tgt["en"]}" aria-pressed="{"true" if c.en else "false"}">EN</button></div>')

def brand(c):
    K = c.K
    return (f'<a class="brand" href="index.html" aria-label="EVOXFIT Fitness Health Club {K["cidade"]}" data-en-aria="EVOXFIT Fitness Health Club {K["cidade_en"]}, home">'
            f'<img src="{c.asset("img/logo-evoxfit-128.png")}" width="40" height="40" alt=""><span class="sub">{K["cidade"].upper()}</span></a>')

def header(c, active, page_file):
    K = c.K
    links = '\n'.join(f'<a href="{href}"{" aria-current=\"page\"" if key == active else ""} data-en="{en}">{pt}</a>' for key, href, pt, en in NAV)
    mlinks = '\n'.join(f'<a href="{href}"{" aria-current=\"page\"" if key == active else ""}><span data-en="{en}">{pt}</span>{ICON["arrow"]}</a>' for key, href, pt, en in NAV)
    o = CLUBS[c.other()]
    sw = f'../{c.other()}/{page_file}'
    mlinks += f'\n<a href="{sw}"><span data-en="Switch to {o["cidade_en"]}">Ver {o["cidade"]}</span>{ICON["swap"]}</a>'
    gate = '../index.html' if not c.en else '../index.html'
    return f'''<a class="skip" href="#conteudo" data-en="Skip to content">Saltar para o conteúdo</a>
<header class="hdr">
  <div class="hdr-pill">
    {brand(c)}
    <nav class="hdr-nav" aria-label="Principal" data-en-aria="Main">
{links}
    </nav>
    <div class="hdr-r">
      <a class="club-sw" href="{sw}" aria-label="Mudar para {o['cidade']}" data-en-aria="Switch to {o['cidade_en']}">{ICON['swap']}<span data-en="{o['cidade_en']}">{o['cidade']}</span></a>
      {lang_switch(c, page_file)}
      <a class="btn btn--y btn--sm hdr-cta" href="marcar.html"><span data-en="Book a visit">Marcar visita</span></a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-movel" aria-label="Menu" data-en-aria="Menu">{ICON['menu']}</button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="menu-movel" role="dialog" aria-label="Menu" data-en-aria="Menu">
  <div class="sheet-menu">
    <div class="top">
      {brand(c)}
      <button class="close-btn" type="button" aria-label="Fechar" data-en-aria="Close">{ICON['close']}</button>
    </div>
    <nav aria-label="Menu" data-en-aria="Menu">
{mlinks}
    </nav>
    <div class="bottom">
      {lang_switch(c, page_file)}
      <a class="btn btn--y" href="marcar.html"><span data-en="Book a visit">Marcar visita</span></a>
    </div>
  </div>
</div>'''

def final_cta(c):
    return f'''<section class="sheet sheet--y final-cta" aria-labelledby="final-titulo">
  <div class="wrap">
    <p class="eyebrow" data-en="First step">Primeiro passo</p>
    <h2 id="final-titulo" class="rv" data-en="Join {c.K['cidade_en']}. <span class='y'>We got this.</span>">Entre no EVOXFIT {c.K['cidade']}. <span class="y">We got this.</span></h2>
    <p class="lead rv" data-en="Leave your details with no payment. The reception gets back to you.">Deixe os seus dados, sem pagamento. A receção entra em contacto.</p>
    <div class="actions rv" style="--d:.1s">
      <a class="btn btn--ink btn--big" href="pre-inscricao.html"><span data-en="Pre-enrol">Fazer pré-inscrição</span>{ICON['arrow']}</a>
      <a class="btn btn--ghost btn--big" href="marcar.html">{ICON['cal']}<span data-en="Book a visit">Marcar visita</span></a>
    </div>
  </div>
</section>'''

def portfolio_link(cls='uno-link'):
    url = MARCA.get('portefolio_url') or ''
    if url: return f'<a class="{cls}" href="{url}" target="_blank" rel="noopener" data-en="UNO Studio portfolio">Portefólio UNO Studio</a>'
    return f'<a class="{cls}" href="#uno" data-en="UNO Studio portfolio">Portefólio UNO Studio</a>'

def footer(c, active, page_file, extra_scripts):
    K = c.K
    PORT_URL = MARCA.get('portefolio_url') or '#uno'
    PORT_EXT = ' target="_blank" rel="noopener"' if MARCA.get('portefolio_url') else ''
    pages = '\n'.join(f'<li><a href="{href}" data-en="{en}">{pt}</a></li>' for key, href, pt, en in NAV)
    pages += f'\n<li><a href="faq.html" data-en="FAQ">Perguntas frequentes</a></li>'
    pages += f'\n<li><a href="marcar.html" data-en="Book a visit">Marcar visita</a></li>'
    dock = '' if active in ('inscricao', 'marcar') else (f'<div class="dock" aria-label="Ações rápidas" data-en-aria="Quick actions"><a class="btn btn--ghost call" href="tel:{K["telefone_e164"]}" aria-label="Ligar" data-en-aria="Call">{ICON["phone"]}</a>'
                                           f'<a class="btn btn--y" href="pre-inscricao.html"><span data-en="Pre-enrol">Fazer pré-inscrição</span>{ICON["arrow"]}</a></div>')
    morada = f'<p class="small">{morada_txt(K)}</p>' if K['morada'] else '<p class="small" data-en="Address to be confirmed.">Morada a confirmar.</p>'
    ig = f'<li><a href="{K["instagram"]}" target="_blank" rel="noopener">Instagram</a></li>' if K['instagram'] else ''
    pt_msg, en_msg = wa_msg(K, 'pt'), wa_msg(K, 'en')
    wa = f'<li><a href="https://wa.me/{K["whatsapp"]}?text={pt_msg.replace(" ", "%20")}" data-wa="{esc(pt_msg)}" data-wa-en="{esc(en_msg)}" target="_blank" rel="noopener">WhatsApp</a></li>'
    soon = (f'<li><span class="soon-li">{bi("Trabalha connosco", "Careers", "span")} · {bi("em breve", "soon", "span")}</span></li>'
            f'<li><span class="soon-li">{bi("Dicas e artigos", "Tips and articles", "span")} · {bi("em breve", "soon", "span")}</span></li>')
    o = CLUBS[c.other()]
    return f'''<footer class="site-footer">
  <div class="wrap">
    <div class="footer-top">
      <div class="foot-brand">
        {brand(c)}
        <p>WE GOT THIS</p>
        <p class="sign">Excellence Without Borders</p>
        {morada}
      </div>
      <div><h3 data-en="Pages">Páginas</h3><ul>{pages}</ul></div>
      <div><h3 data-en="Contact">Contactos</h3><ul>
        <li><a href="tel:{K['telefone_e164']}" data-en="Call {K['telefone']}">Ligar {K['telefone']}</a></li>
        {wa}
        {ig}
        <li><a href="{K['google_ficha']}" target="_blank" rel="noopener" data-en="Google Maps">Google Maps</a></li>
        <li><a href="../{c.other()}/{page_file}" data-en="Switch to {o['cidade_en']}">Ver {o['cidade']}</a></li>
      </ul></div>
      <div><h3 data-en="More">Mais</h3><ul>
        {soon}
        <li><a href="{c.P}area-da-equipa.html" data-en="Team area (demo)">Área da equipa (demo)</a></li>
        <li><a href="{c.P}relatorio.html" data-en="Results report (demo)">Relatório de resultados (demo)</a></li>
      </ul></div>
    </div>
    <div class="uno-band" id="uno">
      <span class="uno-big" aria-hidden="true">UNO.</span>
      <div><p class="uno-by"><span data-en="Website created by">Website criado pela</span> <b>UNO Studio</b></p><p class="small" data-en="Digital marketing studio. Strategy, content, image and websites.">Estúdio de marketing digital. Estratégia, conteúdo, imagem e websites.</p></div>
      <a class="btn btn--uno btn--sm" href="{PORT_URL}"{PORT_EXT} data-en="See our portfolio">Ver o nosso portefólio</a>
    </div>
    <div class="footer-bottom">
      <span>© <span data-year>2026</span> EVOXFIT Fitness Health Club · <span data-en="Demo: 3D scenes and images are illustrative; items marked “example” are not real data.">Demo: cenas 3D e imagens ilustrativas; o que tem a etiqueta «exemplo» não é real.</span></span>
      <span class="fb-r"><button class="calm-btn" type="button" data-calm aria-pressed="false">{ICON['calm']}<span data-calm-label data-en="Less motion">Menos movimento</span></button>{portfolio_link()}</span>
    </div>
  </div>
</footer>
{dock}
{config_js(c)}
<script src="{c.asset('js/main.js')}"></script>
<script src="{c.asset('js/anim.js')}" defer></script>
{extra_scripts}'''

# ---------------------------------------------------------------- imagens ilustrativas (nunca pessoas identificáveis)
def gallery_html(c):
    imgs = [("ev-fachada.jpg", "Fachada do ginásio, em ilustração", "Gym façade, illustrated"),
            ("ev-entrada.jpg", "Entrada, em ilustração", "Entrance, illustrated"),
            ("ev-equipamento.jpg", "Zona de máquinas, em ilustração", "Machine area, illustrated"),
            ("ev-ambiente.jpg", "Ambiente da sala, em ilustração", "Room atmosphere, illustrated"),
            ("ev-espaco.jpg", "Sala de treino, em ilustração", "Training floor, illustrated"),
            ("ev-exterior.jpg", "Exterior à noite, em ilustração", "Exterior at night, illustrated")]
    from PIL import Image
    btns = []
    for f, pt, en in imgs:
        rel = c.img(f)
        with Image.open(os.path.join(OUT, 'assets', 'img', rel.split('/img/')[1])) as im: w, h = im.size
        btns.append(f'<button type="button" data-full="{rel}" style="--ar:{w}/{h}" aria-label="Ver imagem" data-en-aria="View image"><img src="{rel}" alt="{pt}" data-en-alt="{en}" width="{w}" height="{h}" loading="lazy" decoding="async"></button>')
    lb = (f'<div class="lightbox" role="dialog" aria-modal="true" aria-label="Imagem" data-en-aria="Image"><img alt=""><button class="lb-close" type="button" aria-label="Fechar" data-en-aria="Close">{ICON["close"]}</button>'
          f'<button class="lb-prev" type="button" aria-label="Anterior" data-en-aria="Previous">{ICON["left"]}</button><button class="lb-next" type="button" aria-label="Seguinte" data-en-aria="Next">{ICON["right"]}</button></div>')
    return f'''<section class="sheet sheet--2 photos" aria-labelledby="fotos-titulo">
  <div class="wrap head">
    <div>
      <p class="eyebrow" data-en="Gallery">Galeria</p>
      <h2 id="fotos-titulo" data-en="The EVOXFIT <span class='y'>world.</span>">O mundo <span class="y">EVOXFIT.</span></h2>
      <p class="small" style="margin-top:14px" data-en="Illustrations (no real photos yet). Photos of members only with written authorisation.">Ilustrações (ainda sem fotografias reais). Fotografias de sócios só com autorização escrita.</p>
    </div>
    <div class="strip-ctl">
      <button type="button" data-strip-prev aria-label="Anterior" data-en-aria="Previous">{ICON['left']}</button>
      <button type="button" data-strip-next aria-label="Seguinte" data-en-aria="Next">{ICON['right']}</button>
    </div>
  </div>
  <div class="strip" data-strip data-photos>
{chr(10).join(btns)}
  </div>
</section>
{lb}'''

# ---------------------------------------------------------------- escrita
def js_tags(c, names):
    return '\n'.join(f'<script src="{c.asset("js/" + n + ".js")}" defer></script>' for n in names)

def write(outpath, content):
    full = os.path.join(OUT, outpath)
    os.makedirs(os.path.dirname(full) or OUT, exist_ok=True)
    open(full, 'w', encoding='utf-8').write(content)
    return outpath

def render_club_page(c, fn):
    meta, body = fn(c)
    meta.setdefault('body', 'page-inner')
    page_file = os.path.basename(c.out)
    scripts = js_tags(c, meta.get('js', []))
    cta = final_cta(c) if meta.get('cta', True) else ''
    page = (head(c, meta) + f'\n<body class="{meta["body"]} page-{meta["nav"]}">\n' + header(c, meta['nav'], page_file)
            + '\n<main id="conteudo">\n' + body + '\n</main>\n' + cta + '\n' + footer(c, meta['nav'], page_file, scripts) + '\n</body>\n</html>\n')
    return page

def build():
    import pages as PG
    # limpar o que o build anterior gerou
    for d in ('maia', 'aveiro', 'en'):
        shutil.rmtree(os.path.join(OUT, d), ignore_errors=True)
    for f in glob.glob(os.path.join(OUT, '*.html')): os.remove(f)
    n = 0
    for lang in ('pt', 'en'):
        for club in CLUBS:
            for file, fn in PG.CLUB_PAGES.items():
                c = Ctx(lang, club, out_for(lang, club, file))
                write(c.out, render_club_page(c, fn)); n += 1
        c = Ctx(lang, None, out_for(lang, None, 'index.html'))
        write(c.out, PG.gate(c)); n += 1
    for file, fn in PG.GLOBAL_PAGES.items():
        c = Ctx('pt', None, file)
        write(file, fn(c, head, config_js, js_tags)); n += 1
    print('ok', n, 'páginas')

if __name__ == '__main__':
    import build as _b
    _b.build()
