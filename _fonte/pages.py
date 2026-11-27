"""Conteúdo das páginas (demo v2). Cada função recebe um Ctx e devolve (meta, corpo HTML)."""
import json, urllib.parse
from build import (S, CLUBS, MARCA, ICON, esc, bi, hours_html, rec_line, rec_core, rec_tag, ex_tag, nota_num, wa_msg, wa_link,
                   morada_txt, gallery_html, NAV, brand, portfolio_link, lang_switch, out_for, _rel, DAYS_PT)

ZONAS, PLANOS = S['zonas'], S['planos']
TBC_PT, TBC_EN = '[a confirmar]', '[to be confirmed]'

def H(pt, en, tag='span', cls='', attrs=''):
    c = f' class="{cls}"' if cls else ''
    return f'<{tag}{c} {attrs} data-en="{esc(en)}">{pt}</{tag}>'

def Y(pt_a, pt_b, en_a, en_b):
    """Título com a segunda parte a amarelo."""
    return (f'{pt_a} <span class="y">{pt_b}</span>', f'{en_a} <span class=\'y\'>{en_b}</span>')

def phero(c, img, crumb, h1, lead, tags=''):
    h1pt, h1en = h1
    return f'''<section class="phero">
  <div class="phero-bg" aria-hidden="true"><img src="{c.img(img)}" alt="" width="1920" height="1080" fetchpriority="high"></div>
  <div class="wrap">
    <nav class="crumb" aria-label="Localização" data-en-aria="Breadcrumb"><a href="index.html" data-en="Home">Início</a><span>/</span><span data-en="{esc(crumb[1])}">{crumb[0]}</span></nav>
    <h1 data-en="{esc(h1en)}">{h1pt}</h1>
    <p class="lead" data-en="{esc(lead[1])}">{lead[0]}</p>
    {('<div class="tags">' + tags + '</div>') if tags else ''}
  </div>
</section>'''

def tt(c, pt, en):  # título "EVOXFIT Cidade | …"
    return pt.replace('{c}', c.K['cidade']), en.replace('{c}', c.K['cidade_en'])

def meta(c, key, nav, title, desc, js=(), cta=True, body='page-inner', ldjson=False, file=None):
    (tp, te), (dp, de) = title, desc
    f = file or (key + '.html')
    return {"title": tp.replace('{c}', c.K['cidade']), "title_en": te.replace('{c}', c.K['cidade_en']),
            "desc": dp.replace('{c}', c.K['cidade']), "desc_en": de.replace('{c}', c.K['cidade_en']),
            "nav": nav, "js": list(js), "cta": cta, "body": body, "ldjson": ldjson,
            "alt_pt": out_for('pt', c.club, f), "alt_en": out_for('en', c.club, f)}

def tbc(cls='price-tbc'):
    return f'<span class="{cls}">{H("desde", "from")} <b>{H(TBC_PT, TBC_EN)}</b> €</span>'

# ---------------------------------------------------------------- blocos reutilizáveis
def map_html(c, min_h=''):
    K = c.K
    style = f' style="min-height:{min_h}"' if min_h else ''
    if K['google_mapa_embed']:
        return f'''<div class="real-map"{style}>
        <iframe title="Mapa do EVOXFIT {K['cidade']} no Google Maps" data-en-title="EVOXFIT {K['cidade_en']} on Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="{K['google_mapa_embed']}"></iframe>
        <div class="pin" aria-hidden="true"><b>EVOXFIT</b><i></i></div>
        <button type="button" class="map-lock" data-en="Tap to explore the map">Toque para explorar o mapa</button>
      </div>'''
    return f'''<div class="real-map map-ph"{style}>
        <div class="map-ph-in">{ICON['pin']}<b>EVOXFIT {K['cidade']}</b>
        <p data-en="The exact address of the {K['cidade_en']} club is still to be confirmed. The map button opens a Google Maps search.">A morada exata do clube de {K['cidade']} ainda está por confirmar. O botão do mapa abre uma pesquisa no Google Maps.</p>
        <a class="btn btn--y btn--sm" href="{K['google_ficha']}" target="_blank" rel="noopener"><span data-en="Open in Google Maps">Abrir no Google Maps</span>{ICON['up']}</a></div>
      </div>'''

def map_buttons(c):
    K = c.K
    return (f'<a class="btn btn--y" href="{K["google_rota"]}" target="_blank" rel="noopener"><span data-en="Get directions">Como chegar</span>{ICON["arrow"]}</a>'
            f'<a class="btn" href="{K["google_ficha"]}" target="_blank" rel="noopener"><span data-en="Open in Google Maps">Abrir no Google Maps</span></a>')

def book_html(mode):
    go = ('<a class="btn btn--y btn--big" data-go href="marcar.html"><span data-go-text data-en="Continue to booking">Continuar a marcação</span>' + ICON['arrow'] + '</a>') if mode == 'link' else ''
    return f'''<div class="book" data-book data-mode="{mode}">
  <div class="book-step"><span class="book-k" data-en="1 · Choose the day">1 · Escolha o dia</span><div class="book-days" data-days role="radiogroup" aria-label="Dia" data-en-aria="Day"></div></div>
  <div class="book-step"><span class="book-k" data-en="2 · Choose the time (reception hours)">2 · Escolha a hora (horário da receção)</span><div class="book-slots" data-slots role="radiogroup" aria-label="Hora" data-en-aria="Time"></div></div>
  <div class="book-bar" aria-hidden="true"><div class="bar-track"><i data-bar></i></div><div class="bar-scale"><span>00h</span><span>06h</span><span>12h</span><span>18h</span><span>24h</span></div></div>
  <p class="book-note" data-note aria-live="polite"></p>
  {go}
</div>'''

def faq_items(c):
    K = c.K
    r = rec_line(K)
    par_pt = 'Sim, há estacionamento exterior junto ao ginásio.' if K['estacionamento'] == 'sim' else 'A confirmar com o clube.'
    par_en = 'Yes, there is outdoor parking next to the gym.' if K['estacionamento'] == 'sim' else 'To be confirmed with the club.'
    par_tag = '' if K['estacionamento'] == 'sim' else ' ' + ex_tag('a confirmar', 'to be confirmed')
    rt = (' ' + rec_tag(K)) if K['rececao'].get('exemplo') else ''
    return [
        ("Qual é a idade mínima?", "What is the minimum age?",
         "A partir dos 14 anos, com autorização dos pais ou do encarregado de educação.", "From 14 years old, with a parent or guardian's authorisation."),
        ("O ginásio está mesmo aberto 24 horas?", "Is the gym really open 24 hours?",
         f"Sim, todos os dias. A receção tem horário próprio ({r}); fora desse horário, o acesso é autónomo.{rt}",
         f"Yes, every day. The reception has its own hours ({r}); outside them, access is self-service.{rt}"),
        ("Como entro fora do horário da receção?", "How do I get in outside reception hours?",
         "Com o QR code na app, com um cartão ou com uma pulseira.", "With the QR code in the app, a card or a wristband."),
        ("Há fidelização? E se quiser cancelar ou congelar?", "Is there a commitment period? What if I want to cancel or freeze?",
         f"Há planos com e sem fidelização. As regras de fidelização, cancelamento e congelamento ainda estão por confirmar. {ex_tag('a confirmar', 'to be confirmed')}",
         f"There are plans with and without commitment. The rules on commitment, cancellation and freezing are still to be confirmed. {ex_tag('a confirmar', 'to be confirmed')}"),
        ("Há estacionamento?", "Is there parking?", par_pt + par_tag, par_en + par_tag),
        ("As aulas de grupo estão incluídas?", "Are group classes included?",
         f"Depende do plano, a confirmar. Também pode comprar aulas avulsas. {ex_tag('a confirmar', 'to be confirmed')}",
         f"It depends on the plan, to be confirmed. You can also buy single classes. {ex_tag('a confirmar', 'to be confirmed')}"),
        ("Os menores podem inscrever-se?", "Can minors join?",
         "Sim, dos 14 aos 17 anos, com autorização escrita dos pais. A pré-inscrição tem um campo para essa autorização.",
         "Yes, from 14 to 17, with written parental authorisation. The pre-enrolment form has a field for it."),
        ("Posso experimentar antes de me inscrever?", "Can I try it before joining?",
         "Pode marcar uma visita ou o primeiro treino, dentro do horário da receção. As condições do primeiro treino são confirmadas pela receção.",
         "You can book a visit or a first workout within reception hours. The terms of the first workout are confirmed by the reception."),
        ("Como se paga?", "How do I pay?",
         "Nesta fase, a pré-inscrição não tem pagamento: a receção entra em contacto e trata dos valores consigo. Em breve: inscrição e pagamento online.",
         "At this stage, pre-enrolment has no payment: the reception gets in touch and handles the price with you. Coming soon: online enrolment and payment."),
    ]

def faq_html(c, limit=None):
    items = faq_items(c)[:limit]
    return '<div class="faq">' + ''.join(
        f'<details class="rv"><summary data-en="{esc(qe)}">{qp}</summary><p data-en="{esc(ae)}">{ap}</p></details>' for qp, qe, ap, ae in items) + '</div>'

def info_list(c):
    K = c.K
    li = []
    if K['morada']:
        li.append(f'<li>{ICON["pin"]}<div><b data-en="Address">Morada</b><a href="{K["google_rota"]}" target="_blank" rel="noopener">{K["morada"]}<br>{K["codigo_postal"]}</a></div></li>')
    else:
        li.append(f'<li>{ICON["pin"]}<div><b data-en="Address">Morada</b><span data-en="To be confirmed">A confirmar</span> {ex_tag("a confirmar", "to be confirmed")}</div></li>')
    tel_note = (' ' + ex_tag('número a confirmar', 'number to be confirmed')) if K['tel_exemplo'] else ''
    li.append(f'<li>{ICON["phone"]}<div><b data-en="Phone">Telefone</b><a href="tel:{K["telefone_e164"]}">{K["telefone"]}</a>{tel_note}</div></li>')
    par = bi('Estacionamento exterior junto ao ginásio', 'Outdoor parking next to the gym') if K['estacionamento'] == 'sim' else (bi('A confirmar', 'To be confirmed') + ' ' + ex_tag('a confirmar', 'to be confirmed'))
    li.append(f'<li>{ICON["parking"]}<div><b data-en="Parking">Estacionamento</b>{par}</div></li>')
    if K['instagram']:
        li.append(f'<li>{ICON["ig"]}<div><b>Instagram</b><a href="{K["instagram"]}" target="_blank" rel="noopener">{K["instagram_handle"]}</a></div></li>')
    return '<ul class="info">' + ''.join(li) + '</ul>'

def rating_block(c):
    K = c.K
    if not K['nota']:
        return f'''<div class="rev-ph rv"><span class="chip chip--note">{H('a recolher', 'to be collected')}</span>
        <p data-en="The Google rating and number of reviews for {K['cidade_en']} appear here once confirmed. We do not highlight individual reviews without confirming they come from real members.">A nota e o número de avaliações do Google de {K['cidade']} aparecem aqui quando estiverem confirmados. Não destacamos avaliações individuais sem confirmar que são de sócios reais.</p></div>'''
    d = K['distribuicao']; tot = max(1, sum(d.values()))
    rows = ''.join(f'<div><span>{s}★</span><span class="b"><i style="--w:{d[s] / tot:.3f}"></i></span><span>{d[s]}</span></div>' for s in ('5', '4', '3', '2', '1'))
    return f'''<div class="rev-top">
      <div class="score rv"><span>{K['nota']}</span><small>/5</small></div>
      <div class="rv" style="--d:.1s">
        <div class="stars" aria-hidden="true">{ICON['star'] * 5}</div>
        <p class="small" data-en="{K['n_avaliacoes']} Google reviews, {K['avaliacoes_data']}. Reviews are not verified by Google.">{K['n_avaliacoes']} avaliações no Google, {K['avaliacoes_data']}. As avaliações não são verificadas pelo Google.</p>
        <div class="dist" aria-label="Distribuição das avaliações" data-en-aria="Rating distribution">{rows}</div>
      </div>
    </div>
    <a class="link" href="{K['google_ficha']}" target="_blank" rel="noopener" data-en="See all reviews on Google">Consultar todas as avaliações no Google</a>'''

# ---------------------------------------------------------------- INÍCIO
def home(c):
    K = c.K
    cid, cide = K['cidade'], K['cidade_en']
    exemplo = K['rececao'].get('exemplo')
    maia = bool(K['nota'])
    zlegend = '<ul class="disc-legend">' + ''.join(
        f'<li class="lg {["", "lg--livre", "lg--cardio", "lg--funcional"][i]}"><i></i><span data-en="{esc(z["en"])}">{z["pt"]}</span><b>0{i + 1}</b></li>' for i, z in enumerate(ZONAS)) + '</ul>'
    if maia:
        step4 = f'''<li class="disc-cap vs-step" data-core="{K['nota']}" data-core-l="no Google" data-core-l-en="on Google">
          <span class="num">04 / 05</span>
          <h2 data-en="Rated by <span class='y'>those who train.</span>">Avaliado por <span class="y">quem treina.</span></h2>
          <p data-en="Average rating on Google, {K['n_avaliacoes']} reviews.">Nota média no Google, {K['n_avaliacoes']} avaliações.</p>
        </li>'''
        tab4 = ('Avaliações', 'Reviews')
    else:
        step4 = '''<li class="disc-cap vs-step" data-core="14+" data-core-l="anos, idade mínima" data-core-l-en="years, minimum age">
          <span class="num">04 / 05</span>
          <h2 data-en="For <span class='y'>all ages.</span>">Para <span class="y">todas as idades.</span></h2>
          <p data-en="From 14 years old, with parental authorisation. Community and closeness.">A partir dos 14 anos, com autorização dos pais. Comunidade e proximidade.</p>
        </li>'''
        tab4 = ('Idades', 'Ages')
    rl = 'receção · exemplo' if exemplo else 'receção'
    rle = 'reception · sample' if exemplo else 'reception'
    disc = f'''<section class="disc" data-disc data-vs data-intro="0.1" data-club="{cid}" data-gl-src="{c.asset('js/gym3d.bundle.js')}" aria-label="EVOXFIT {cid}" data-en-aria="EVOXFIT {cide}">
  <div class="disc-stick">
   <div class="disc-card">
    <div class="disc-grid">
      <div class="disc-text">
        <div class="disc-intro" data-core="{cid}" data-core-l="EVOXFIT · 24 h" data-core-l-en="EVOXFIT · 24 h">
          <p class="eyebrow" data-en="Fitness Health Club · {cide}">Fitness Health Club · {cid}</p>
          <h1 data-en="WE GOT <span class='y'>THIS.</span>">WE GOT <span class="y">THIS.</span></h1>
          <p class="disc-sign">Excellence Without Borders</p>
          <div class="disc-actions">
            <a class="btn btn--y btn--big" href="pre-inscricao.html"><span data-en="Pre-enrol">Fazer pré-inscrição</span>{ICON['arrow']}</a>
            <button class="btn btn--line btn--big" type="button" data-disc-go="1"><span data-en="Discover">Descobrir</span>{ICON['down']}</button>
          </div>
        </div>
        <ol class="disc-caps">
        <li class="disc-cap vs-step" data-core="24H" data-core-l="acesso diário" data-core-l-en="daily access">
          <span class="num">01 / 05</span>
          <h2 data-en="Open 24 hours. <span class='y'>Every day.</span>">Aberto 24 horas. <span class="y">Todos os dias.</span></h2>
          <p data-en="Walk in at any hour: QR code in the app, card or wristband.">Entre a qualquer hora: QR code na app, cartão ou pulseira.</p>
        </li>
        <li class="disc-cap vs-step" data-core="4" data-core-l="espaços" data-core-l-en="spaces">
          <span class="num">02 / 05</span>
          <h2 data-en="American equipment. <span class='y'>Four spaces.</span>">Equipamento americano. <span class="y">Quatro espaços.</span></h2>
          <p data-en="The spaces we film for the tour.">Os espaços que mostramos na visita.</p>
          {zlegend}
        </li>
        <li class="disc-cap vs-step" data-core="{rec_core(K)}" data-core-l="{rl}" data-core-l-en="{rle}">
          <span class="num">03 / 05</span>
          <h2 data-en="Reception with <span class='y'>set hours.</span>">Receção com <span class="y">horário definido.</span></h2>
          <p data-en="Visits and first workouts are booked in this period.">As visitas e o primeiro treino marcam-se neste período.</p>
          <p class="disc-meta">{rec_line(K)}</p>
          {('<p>' + rec_tag(K) + '</p>') if exemplo else ''}
        </li>
        {step4}
        <li class="disc-cap vs-step" data-core="0 €" data-core-l="pré-inscrição" data-core-l-en="pre-enrolment">
          <span class="num">05 / 05</span>
          <h2 data-en="Pre-enrol. <span class='y'>No payment.</span>">Pré-inscreva-se. <span class="y">Sem pagamento.</span></h2>
          <p data-en="Leave your details and the reception gets in touch.">Deixe os seus dados e a receção entra em contacto.</p>
          <div class="disc-more"><a class="btn btn--y" href="pre-inscricao.html"><span data-en="Pre-enrol">Fazer pré-inscrição</span>{ICON['arrow']}</a><a class="btn btn--line" href="marcar.html"><span data-en="Book a visit">Marcar visita</span>{ICON['cal']}</a></div>
        </li>
        </ol>
      </div>

      <div class="disc-viz">
        <div class="disc-frame">
          <img class="disc-poster" src="{c.img('ev-fachada.jpg')}" alt="Fachada do EVOXFIT {cid}, em ilustração" data-en-alt="EVOXFIT {cide} façade, illustrated" width="1920" height="1080">
          <div class="disc-gl" data-gl aria-hidden="true"></div>
          <div class="disc-tags"><span class="disc-tag"><i></i><span data-en="Virtual tour · illustration">Visita virtual · ilustração</span></span>
          <button class="disc-tag disc-calm" type="button" data-calm aria-pressed="false">{ICON['calm']}<span data-calm-label data-en="Less motion">Menos movimento</span></button></div>
          <div class="disc-hud">
            <svg class="hud-g" viewBox="-60 -60 120 120" aria-hidden="true">
              <g class="ring rA"><circle class="trk" r="50"/><circle class="arc arcA" r="50" pathLength="100" transform="rotate(-90)"/><circle class="arc arcR" r="50" pathLength="24" transform="rotate(-90)"/></g>
              <g class="ring rB"><circle class="trk" r="39"/><circle class="arc arcB b0" r="39" pathLength="100" transform="rotate(-90)"/><circle class="arc arcB b1" r="39" pathLength="100" transform="rotate(-90)"/><circle class="arc arcB b2" r="39" pathLength="100" transform="rotate(-90)"/><circle class="arc arcB b3" r="39" pathLength="100" transform="rotate(-90)"/></g>
              <g class="ring rC"><circle class="trk" r="28"/><circle class="arc arcC" r="28" pathLength="100" transform="rotate(-90)"/></g>
            </svg>
            <div class="disc-core" aria-live="polite"><b>{cid}</b><span>EVOXFIT · 24 h</span></div>
          </div>
        </div>
      </div>
    </div>

    <p class="disc-hint" aria-hidden="true"><span data-en="Scroll">Deslize</span><i></i></p>
    <nav class="disc-tabs" aria-label="Secções" data-en-aria="Sections">
      <button type="button" data-disc-go="1" data-en="24 h">24 h</button>
      <button type="button" data-disc-go="2" data-en="Spaces">Espaços</button>
      <button type="button" data-disc-go="3" data-en="Reception">Receção</button>
      <button type="button" data-disc-go="4" data-en="{tab4[1]}">{tab4[0]}</button>
      <button type="button" data-disc-go="5" data-en="Start">Começar</button>
    </nav>
   </div>
   <a class="disc-peek" href="#essencial" data-disc-skip aria-label="Saltar a animação e ir para o resto do site" data-en-aria="Skip the animation and go to the rest of the site">
     <span class="pk-k" data-en="The rest of the site">O resto do site</span>
     <span class="pk-t" data-en="Plans, classes, pre-enrolment and location">Planos, aulas, pré-inscrição e localização</span>
     <span class="pk-a" aria-hidden="true">{ICON['down']}</span>
   </a>
  </div>
</section>'''
    loc = (f'<span data-en="{K["regiao_en"]}">{K["regiao_pt"]}</span><small>{K["morada"]}</small>' if K['morada']
           else f'<span data-en="{K["regiao_en"]}">{K["regiao_pt"]}</span><small data-en="Address to be confirmed">Morada a confirmar</small>')
    facts = f'''<section class="sheet sheet--2 sheet--tight" id="essencial" aria-label="Informação essencial" data-en-aria="Key information">
  <div class="wrap">
    <div class="facts">
      <a class="fact rv" href="contactos.html#onde"><span class="ic">{ICON['pin']}</span><div><b data-en="Location">Localização</b>{loc}</div></a>
      <a class="fact rv" style="--d:.06s" href="contactos.html#horario"><span class="ic">{ICON['clock']}</span><div><b data-en="Hours">Horário</b><span data-en="Open 24 hours">Aberto 24 horas</span><small data-rec-today>Receção</small></div></a>
      <a class="fact rv" style="--d:.12s" href="planos.html"><span class="ic">{ICON['dumbbell']}</span><div><b data-en="Plans">Planos</b><span data-en="Eight ways to train">Oito formas de treinar</span><small data-en="Prices by WhatsApp">Preços por WhatsApp</small></div></a>
      <a class="fact rv" style="--d:.18s" href="aulas.html"><span class="ic">{ICON['users']}</span><div><b data-en="Classes">Aulas</b><span data-en="Group classes">Aulas de grupo</span><small data-en="See the timetable">Ver o horário</small></div></a>
    </div>
  </div>
</section>'''
    steps = f'''<section class="sheet" aria-labelledby="como-titulo">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow" data-en="How it works">Como funciona</p>
      <h2 id="como-titulo" class="rv" data-en="From the site <span class='y'>to the gym.</span>">Do site <span class="y">ao ginásio.</span></h2></div>
      <p class="lead rv" data-en="Three steps. The reception receives every request on WhatsApp, by email and in a spreadsheet.">Três passos. A receção recebe cada pedido no WhatsApp, por email e numa folha de cálculo.</p>
    </div>
    <ol class="how">
      <li class="rv"><span class="how-n">1</span><h3 data-en="Pre-enrol">Pré-inscrição</h3><p data-en="Two minutes, no payment.">Dois minutos, sem pagamento.</p></li>
      <li class="rv" style="--d:.08s"><span class="how-n">2</span><h3 data-en="The reception gets in touch">A receção entra em contacto</h3><p data-en="By WhatsApp, email or phone, at the time you prefer.">Por WhatsApp, email ou telefone, à hora que preferir.</p></li>
      <li class="rv" style="--d:.16s"><span class="how-n">3</span><h3 data-en="Visit or first workout">Visita ou primeiro treino</h3><p data-en="Booked within the reception hours.">Marcado dentro do horário da receção.</p></li>
    </ol>
    <div class="btn-row" style="margin-top:34px"><a class="btn btn--ink" href="pre-inscricao.html"><span data-en="Pre-enrol">Fazer pré-inscrição</span>{ICON['arrow']}</a><a class="btn" href="marcar.html">{ICON['cal']}<span data-en="Book a visit">Marcar visita</span></a></div>
  </div>
</section>'''
    planos = f'''<section class="sheet sheet--dark" aria-labelledby="pl-titulo">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow" data-en="Plans">Planos</p>
      <h2 id="pl-titulo" class="rv" data-en="Choose how <span class='y'>you train.</span>">Escolha como <span class="y">treina.</span></h2></div>
      <div class="rv" style="display:grid;gap:12px;justify-items:start"><p class="lead" data-en="Eight plans. Prices are confirmed by WhatsApp with the reception.">Oito planos. Os preços são confirmados por WhatsApp com a receção.</p>{ex_tag('preços a confirmar', 'prices to be confirmed')}</div>
    </div>
    <ul class="plan-mini">{''.join(f'<li class="rv" style="--d:{i * .05:.2f}s"><a href="planos.html#{p["id"]}"><span>{i + 1:02d}</span><b data-en="{esc(p["en"])}">{p["pt"]}</b>{ICON["up"]}</a></li>' for i, p in enumerate(PLANOS))}</ul>
    <div class="btn-row" style="margin-top:30px"><a class="btn btn--y" href="planos.html"><span data-en="See the plans">Ver os planos</span>{ICON['arrow']}</a></div>
  </div>
</section>'''
    aulas = f'''<section class="sheet" aria-labelledby="au-titulo">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow" data-en="Group classes">Aulas de grupo</p>
      <h2 id="au-titulo" class="rv" data-en="The week <span class='y'>at a glance.</span>">A semana <span class="y">num relance.</span></h2></div>
      <p class="lead rv" data-en="The team updates this timetable by itself, with no help from us.">A equipa atualiza este horário sozinha, sem precisar de nós.</p>
    </div>
    <div data-aulas="{c.club}" data-compact></div>
    <div class="btn-row" style="margin-top:28px"><a class="btn btn--ink" href="aulas.html"><span data-en="Full timetable">Horário completo</span>{ICON['arrow']}</a></div>
  </div>
</section>'''
    reviews = f'''<section class="sheet sheet--dark" id="avaliacoes" aria-labelledby="av-titulo">
  <div class="wrap">
    <p class="eyebrow" data-en="Google reviews">Avaliações no Google</p>
    <h2 id="av-titulo" class="sr-only" data-en="Google rating">Nota no Google</h2>
    {rating_block(c)}
  </div>
</section>'''
    onde = f'''<section class="sheet sheet--2" id="onde" aria-labelledby="onde-titulo">
  <div class="wrap">
    <div class="where">
      <div>
        <p class="eyebrow" data-en="Find us">Onde estamos</p>
        <h2 id="onde-titulo" class="rv" data-en="Visit us <span class='y'>in {cide}.</span>">Visite-nos <span class="y">em {cid}.</span></h2>
        {info_list(c)}
        <div class="btn-row">{map_buttons(c)}</div>
      </div>
      {map_html(c)}
    </div>
    <div class="hours-wrap" style="margin-top:clamp(24px,3vw,40px)">{hours_html(K)}</div>
    <p style="margin-top:16px">{rec_tag(K)}</p>
  </div>
</section>'''
    body = disc + '\n' + facts + '\n' + steps + '\n' + planos + '\n' + aulas + '\n' + reviews + '\n' + gallery_html(c) + '\n' + onde
    m = meta(c, 'index', 'inicio',
             ("EVOXFIT {c} | Ginásio aberto 24 horas", "EVOXFIT {c} | 24-hour gym"),
             ("Ginásio EVOXFIT {c}, aberto 24 horas, todos os dias. Planos, aulas de grupo, pré-inscrição sem pagamento e visita marcada nas horas da receção.",
              "EVOXFIT {c} gym, open 24 hours, every day. Plans, group classes, pre-enrolment with no payment and visits booked within reception hours."),
             js=['disco', 'aulas', 'agendar'], body='page-home', ldjson=True)
    return m, body

# ---------------------------------------------------------------- PLANOS
def planos(c):
    K = c.K
    cards = []
    for i, p in enumerate(PLANOS):
        pt = f"Olá! Gostaria de saber o preço do plano «{p['pt']}» no EVOXFIT {K['cidade']}."
        en = f"Hello! I would like to know the price of the “{p['en']}” plan at EVOXFIT {K['cidade_en']}."
        wa = wa_link(K, pt, en, 'btn btn--y', f'{ICON["wa"]}<span data-en="Ask the price on WhatsApp">Pedir preço no WhatsApp</span>')
        cards.append(f'''<article class="plan rv" id="{p['id']}" style="--d:{(i % 4) * .06:.2f}s">
  <span class="plan-n">0{i + 1}</span>
  <h3 data-en="{esc(p['en'])}">{p['pt']}</h3>
  <p data-en="{esc(p['d_en'])}">{p['d_pt']}</p>
  {tbc()}
  <div class="plan-act">{wa}<a class="btn btn--line" href="pre-inscricao.html?plano={p['id']}"><span data-en="Pre-enrol">Pré-inscrição</span></a></div>
</article>''')
    body = phero(c, 'ev-treino.jpg', ('Planos', 'Plans'), Y('Os nossos', 'planos.', 'Our', 'plans.'),
                 ('Oito formas de treinar no EVOXFIT ' + K['cidade'] + '. Peça o preço por WhatsApp ou deixe a pré-inscrição, sem pagamento.',
                  'Eight ways to train at EVOXFIT ' + K['cidade_en'] + '. Ask the price on WhatsApp or leave your pre-enrolment, with no payment.'),
                 ex_tag('preços ainda por confirmar', 'prices still to be confirmed')) + f'''
<section class="sheet" aria-labelledby="pl-titulo">
  <div class="wrap">
    <h2 id="pl-titulo" class="sr-only" data-en="Plans">Planos</h2>
    <div class="plans">{''.join(cards)}</div>
    <div class="plans-note">
      <p class="small" data-en="Every price shows “from [to be confirmed] €” until the club sends its price list. Nothing here is a real price.">Todos os preços aparecem como «desde [a confirmar] €» até o clube enviar a tabela de preços. Nada aqui é um preço real.</p>
      <p class="soon-note">{ICON['bolt']}<span data-en="Coming soon: online enrolment and payment (MB WAY, Multibanco, card)">Em breve: inscrição e pagamento online (MB WAY, Multibanco, cartão)</span></p>
    </div>
  </div>
</section>'''
    return meta(c, 'planos', 'planos', ("Planos e preços | EVOXFIT {c}", "Plans and prices | EVOXFIT {c}"),
                ("Planos do EVOXFIT {c}: entrada diária, pack semanal, mensal com ou sem fidelização, aulas avulsas, personal trainer, família e empresas.",
                 "EVOXFIT {c} plans: day pass, weekly pack, monthly with or without commitment, single classes, personal trainer, family and company agreements.")), body

# ---------------------------------------------------------------- AULAS
def aulas(c):
    K = c.K
    body = phero(c, 'ev-ambiente.jpg', ('Aulas', 'Classes'), Y('Aulas de', 'grupo.', 'Group', 'classes.'),
                 ('O horário muda muito, por isso é a equipa de ' + K['cidade'] + ' que o atualiza, no próprio site.',
                  'The timetable changes a lot, so the ' + K['cidade_en'] + ' team updates it themselves, on the site.')) + f'''
<section class="sheet" aria-labelledby="au-titulo">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow" data-en="Timetable">Horário</p>
      <h2 id="au-titulo" class="rv" data-en="The <span class='y'>week.</span>">A <span class="y">semana.</span></h2></div>
      <p class="lead rv" data-en="Today is highlighted. Pick a day to see only that day.">O dia de hoje está destacado. Escolha um dia para ver só esse dia.</p>
    </div>
    <div data-aulas="{c.club}" data-filters></div>
    <p class="small" style="margin-top:22px" data-en="Team members edit the timetable in the team area and the site changes straight away.">A equipa edita o horário na área da equipa e o site muda logo.</p>
    <div class="btn-row" style="margin-top:18px"><a class="btn btn--ink" href="{c.P}area-da-equipa.html?clube={c.club}">{ICON['edit']}<span data-en="Team area (demo)">Área da equipa (demo)</span></a><a class="btn" href="marcar.html">{ICON['cal']}<span data-en="Book a visit">Marcar visita</span></a></div>
  </div>
</section>'''
    return meta(c, 'aulas', 'aulas', ("Aulas de grupo | EVOXFIT {c}", "Group classes | EVOXFIT {c}"),
                ("Horário das aulas de grupo do EVOXFIT {c}, atualizado pela própria equipa.", "EVOXFIT {c} group class timetable, updated by the team itself."), js=['aulas']), body

# ---------------------------------------------------------------- EQUIPA
def equipa(c):
    K = c.K
    roles = [("Receção", "Reception", "desk"), ("Personal trainer", "Personal trainer", "dumbbell"), ("Personal trainer", "Personal trainer", "dumbbell"), ("Gestão", "Management", "user")]
    cards = ''.join(f'''<article class="team-card rv" style="--d:{i * .08:.2f}s"><span class="avatar" aria-hidden="true">{ICON[ic]}</span>
      <h3 data-en="{en}">{pt}</h3><p data-en="Name, photo and specialty to be added.">Nome, fotografia e especialidade a acrescentar.</p>{ex_tag('exemplo', 'sample')}</article>''' for i, (pt, en, ic) in enumerate(roles))
    body = phero(c, 'ev-equipa.jpg', ('Equipa', 'Team'), Y('A', 'equipa.', 'The', 'team.'),
                 ('Receção e personal trainers do EVOXFIT ' + K['cidade'] + ', com nome, fotografia e especialidade.', 'Reception and personal trainers at EVOXFIT ' + K['cidade_en'] + ', with name, photo and specialty.')) + f'''
<section class="sheet" aria-labelledby="eq-titulo">
  <div class="wrap">
    <div class="sec-head">
      <div><p class="eyebrow" data-en="Who is here">Quem encontra</p>
      <h2 id="eq-titulo" class="rv" data-en="People who <span class='y'>welcome you.</span>">Pessoas que o <span class="y">recebem.</span></h2></div>
      <p class="lead rv" data-en="Each card will show a name, a photo and a specialty. Photos only with the person's authorisation, so these are placeholders.">Cada cartão mostrará nome, fotografia e especialidade. As fotografias só entram com autorização de cada pessoa, por isso estes cartões são provisórios.</p>
    </div>
    <div class="team-grid">{cards}</div>
  </div>
</section>'''
    return meta(c, 'equipa', 'equipa', ("A equipa | EVOXFIT {c}", "The team | EVOXFIT {c}"),
                ("Conheça a receção e os personal trainers do EVOXFIT {c}.", "Meet the reception and personal trainers at EVOXFIT {c}.")), body

# ---------------------------------------------------------------- FAQ
def faq(c):
    K = c.K
    body = phero(c, 'ev-entrada.jpg', ('Perguntas frequentes', 'FAQ'), Y('Perguntas', 'frequentes.', 'Frequently asked', 'questions.'),
                 ('Idade mínima, acesso 24 horas, fidelização, estacionamento e aulas.', 'Minimum age, 24-hour access, commitment, parking and classes.')) + f'''
<section class="sheet" aria-labelledby="faq-titulo">
  <div class="wrap">
    <h2 id="faq-titulo" class="sr-only" data-en="Questions and answers">Perguntas e respostas</h2>
    {faq_html(c)}
    <div class="btn-row" style="margin-top:34px"><a class="btn btn--ink" href="pre-inscricao.html"><span data-en="Pre-enrol">Fazer pré-inscrição</span>{ICON['arrow']}</a>
    {wa_link(K, wa_msg(K, 'pt'), wa_msg(K, 'en'), 'btn', f'{ICON["wa"]}<span>WhatsApp</span>')}</div>
  </div>
</section>'''
    m = meta(c, 'faq', 'contactos', ("Perguntas frequentes | EVOXFIT {c}", "FAQ | EVOXFIT {c}"),
             ("Perguntas frequentes sobre o EVOXFIT {c}: idade mínima, acesso 24 horas, fidelização, estacionamento e pagamentos.",
              "Frequently asked questions about EVOXFIT {c}: minimum age, 24-hour access, commitment, parking and payments."), file='faq.html')
    return m, body

# ---------------------------------------------------------------- CONTACTOS
def contactos(c):
    K = c.K
    pt, en = wa_msg(K, 'pt'), wa_msg(K, 'en')
    plus = f'<li>{ICON["pin"]}<div><b>Plus Code</b><span>{K["plus_code"]}</span></div></li>' if K['plus_code'] else ''
    tel_note = (' ' + ex_tag('número a confirmar', 'number to be confirmed')) if K['tel_exemplo'] else ''
    body = phero(c, 'ev-fachada.jpg', ('Contactos', 'Contact'), Y('Fale', 'connosco.', 'Get in', 'touch.'),
                 ('Dúvidas ou marcação de visita? Ligue, envie mensagem ou faça a pré-inscrição.', 'Questions or want to book a visit? Call, message us or pre-enrol.')) + f'''
<section class="sheet" aria-label="Contactos" data-en-aria="Contact details">
  <div class="wrap contact-grid">
    <div>
      <p class="eyebrow" data-en="Phone">Telefone</p>
      <a class="big-phone" href="tel:{K['telefone_e164']}">{K['telefone']}</a>{tel_note}
      <div class="btn-row" style="margin:20px 0 34px">
        <a class="btn btn--y" href="tel:{K['telefone_e164']}">{ICON['phone']}<span data-en="Call now">Ligar agora</span></a>
        {wa_link(K, pt, en, 'btn', f'{ICON["wa"]}<span>WhatsApp</span>')}
      </div>
      {info_list(c)}
    </div>
    <div id="horario">
      <p class="eyebrow" data-en="Opening hours">Horário</p>
      <div class="hours-wrap" style="grid-template-columns:1fr">{hours_html(K)}</div>
      <p style="margin-top:16px">{rec_tag(K)}</p>
      <p class="small" style="margin-top:12px" data-en="Visits and first workouts are booked within the reception hours. On public holidays, please call to confirm.">As visitas e os primeiros treinos são marcados dentro do horário da receção. Em feriados, contacte-nos para confirmar.</p>
      <div class="btn-row" style="margin-top:20px"><a class="btn btn--y" href="marcar.html"><span data-en="Book a visit">Marcar visita</span>{ICON['arrow']}</a><a class="btn" href="faq.html"><span data-en="FAQ">Perguntas frequentes</span></a></div>
    </div>
  </div>
</section>
<section class="sheet sheet--tight" id="onde" aria-label="Mapa" data-en-aria="Map">
  <div class="wrap">
    {map_html(c, 'min(70vh,560px)')}
    <div class="btn-row" style="margin-top:20px">{map_buttons(c)}</div>
  </div>
</section>'''
    return meta(c, 'contactos', 'contactos', ("Contactos e como chegar | EVOXFIT {c}", "Contact and directions | EVOXFIT {c}"),
                ("Contactos, horário e mapa do EVOXFIT {c}. Ginásio aberto 24 horas, todos os dias.", "Contact details, hours and map for EVOXFIT {c}. Gym open 24 hours, every day."), ldjson=True), body

# ---------------------------------------------------------------- PRÉ-INSCRIÇÃO
def pre_inscricao(c):
    K = c.K
    clubs = ''.join(f'<label><input type="radio" name="clube" value="{k}"{" checked" if k == c.club else ""}><span>{v["cidade"]}</span></label>' for k, v in CLUBS.items())
    opts = '<option value="" data-en="Not sure yet">Ainda não sei</option>' + ''.join(f'<option value="{p["id"]}" data-en="{esc(p["en"])}">{p["pt"]}</option>' for p in PLANOS)
    horas = [("manha", "Manhã", "Morning"), ("tarde", "Tarde", "Afternoon"), ("fim-tarde", "Fim da tarde", "Early evening"), ("qualquer", "Qualquer hora", "Any time")]
    hpick = ''.join(f'<label><input type="radio" name="hora" value="{v}"{" checked" if v == "qualquer" else ""}><span data-en="{e}">{p}</span></label>' for v, p, e in horas)
    body = phero(c, 'ev-hero.jpg', ('Pré-inscrição', 'Pre-enrolment'), Y('Pré-inscrição', 'sem pagamento.', 'Pre-enrol,', 'no payment.'),
                 ('Deixe os seus dados e a receção de ' + K['cidade'] + ' entra em contacto. Demora cerca de dois minutos.', 'Leave your details and the ' + K['cidade_en'] + ' reception will get in touch. It takes about two minutes.'),
                 ex_tag('demo: o envio é simulado', 'demo: submission is simulated')) + f'''
<section class="sheet" aria-labelledby="form-titulo">
  <div class="wrap invite-grid">
    <form class="form-card" id="pre-form" novalidate>
      <h2 id="form-titulo" class="sr-only" data-en="Pre-enrolment form">Formulário de pré-inscrição</h2>
      <fieldset class="field"><legend data-en="Club">Clube</legend><div class="pick" data-pick="clube">{clubs}</div></fieldset>
      <div class="field"><label for="plano" data-en="Plan of interest">Plano de interesse</label><select class="input" id="plano" name="plano">{opts}</select></div>
      <div class="field" id="f-nome"><label for="nome" data-en="Name">Nome</label><input class="input" id="nome" name="nome" type="text" autocomplete="name" placeholder="Nome e apelido" data-en-ph="First and last name" required><p class="err" data-en="Please enter your name.">Indique o seu nome.</p></div>
      <div class="two">
        <div class="field" id="f-tel"><label for="tel" data-en="Mobile or WhatsApp">Telemóvel ou WhatsApp</label><input class="input" id="tel" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="9XX XXX XXX" required><p class="err" data-en="Enter a valid Portuguese mobile number (9 digits).">Indique um telemóvel português válido (9 dígitos).</p></div>
        <div class="field" id="f-email"><label for="email" data-en="Email">Email</label><input class="input" id="email" name="email" type="email" autocomplete="email" placeholder="nome@exemplo.pt" required><p class="err" data-en="Enter a valid email.">Indique um email válido.</p></div>
      </div>
      <fieldset class="field"><legend data-en="Best time to contact you">Melhor hora para contacto</legend><div class="pick" data-pick="hora">{hpick}</div></fieldset>
      <fieldset class="field"><legend data-en="Are you under 18?">É menor de 18 anos?</legend>
        <div class="pick" data-pick="menor"><label><input type="radio" name="menor" value="nao" checked><span data-en="No">Não</span></label><label><input type="radio" name="menor" value="sim"><span data-en="Yes">Sim</span></label></div>
        <p class="small" data-en="The minimum age is 14, with the authorisation of a parent or guardian.">A idade mínima é 14 anos, com autorização dos pais ou do encarregado de educação.</p>
      </fieldset>
      <div class="minor" data-minor hidden>
        <div class="field" id="f-pai"><label for="pai" data-en="Parent or guardian: name">Encarregado de educação: nome</label><input class="input" id="pai" name="pai" type="text" autocomplete="off" placeholder="Nome e apelido" data-en-ph="First and last name"><p class="err" data-en="Enter the parent or guardian's name.">Indique o nome do encarregado de educação.</p></div>
        <label class="check" id="f-auth"><input type="checkbox" name="auth"><span data-en="The parent or guardian authorises this pre-enrolment.">O encarregado de educação autoriza esta pré-inscrição.</span></label>
        <p class="err err--block" data-err-auth data-en="Parental authorisation is required for under-18s.">A autorização dos pais é obrigatória para menores.</p>
      </div>
      <label class="check" id="f-rgpd"><input type="checkbox" name="rgpd" required><span data-en="I agree that EVOXFIT uses these details to contact me about this pre-enrolment. I can withdraw consent at any time.">Autorizo o EVOXFIT a usar estes dados para me contactar sobre esta pré-inscrição. Posso retirar o consentimento a qualquer momento.</span></label>
      <p class="err err--block" data-err-rgpd data-en="Consent is required to send the pre-enrolment.">O consentimento é obrigatório para enviar a pré-inscrição.</p>
      <div class="form-actions">
        <button class="btn btn--y btn--big" type="submit"><span data-en="Send pre-enrolment">Enviar pré-inscrição</span>{ICON['arrow']}</button>
        <a class="btn btn--big" href="marcar.html">{ICON['cal']}<span data-en="I prefer to book a visit">Prefiro marcar uma visita</span></a>
      </div>
      <p class="small" data-en="Demo: nothing is sent or stored. In the live site the request goes to the club's WhatsApp, email and spreadsheet.">Demo: nada é enviado nem guardado. No site final, o pedido segue para o WhatsApp, o email e a folha do clube.</p>
    </form>

    <aside>
      <p class="eyebrow" data-en="What happens next">O que acontece a seguir</p>
      <ol class="side-steps">
        <li><div><h3 data-en="The reception is notified">A receção é avisada</h3><p data-en="At once, on WhatsApp, by email and in a spreadsheet.">Logo a seguir, no WhatsApp, por email e numa folha de cálculo.</p></div></li>
        <li><div><h3 data-en="They contact you">Contactam-no</h3><p data-en="At the time you chose.">À hora que escolheu.</p></div></li>
        <li><div><h3 data-en="Visit or first workout">Visita ou primeiro treino</h3><p data-en="Booked within reception hours.">Marcado dentro do horário da receção.</p></div></li>
      </ol>
      <div class="side-card"><h3 data-en="No payment now">Sem pagamento agora</h3>
        <p class="small" data-en="Prices and terms are agreed with the reception.">Os preços e as condições são tratados com a receção.</p>
        <p class="soon-note">{ICON['bolt']}<span data-en="Coming soon: online enrolment and payment">Em breve: inscrição e pagamento online</span></p></div>
    </aside>
  </div>

  <div class="wrap" data-result hidden>
    <div class="result-head"><span class="ok">{ICON['check']}</span><div><p class="eyebrow" data-en="Pre-enrolment received (simulation)">Pré-inscrição recebida (simulação)</p>
      <h2 data-en="This is what <span class='y'>the reception receives.</span>">Isto é o que <span class="y">a receção recebe.</span></h2></div></div>
    <div class="result-grid">
      <article class="rcard rv"><header>{ICON['wa']}<b>WhatsApp</b><small data-en="Club WhatsApp">WhatsApp do clube</small></header><div class="bubble" data-r-wa></div></article>
      <article class="rcard rv" style="--d:.08s"><header>{ICON['mail']}<b>Email</b><small data-en="To the club inbox">Para a caixa do clube</small></header><div class="mailv" data-r-mail></div></article>
      <article class="rcard rcard--wide rv" style="--d:.16s"><header>{ICON['sheet']}<b data-en="Spreadsheet">Folha de cálculo</b><small>Google Sheets</small></header><div class="sheetv" data-r-sheet></div></article>
    </div>
    <div class="btn-row" style="margin-top:26px"><button class="btn btn--y" type="button" data-again><span data-en="Fill in another">Preencher outra</span></button><a class="btn" href="index.html"><span data-en="Back to home">Voltar ao início</span></a></div>
  </div>
</section>
<div class="toast" role="status" aria-live="polite" data-toast></div>'''
    return meta(c, 'pre-inscricao', 'inscricao', ("Pré-inscrição | EVOXFIT {c}", "Pre-enrolment | EVOXFIT {c}"),
                ("Faça a pré-inscrição no EVOXFIT {c}, sem pagamento. A receção entra em contacto à hora que preferir.", "Pre-enrol at EVOXFIT {c} with no payment. The reception gets in touch at the time you prefer."),
                js=['preinscricao'], cta=False), body

# ---------------------------------------------------------------- MARCAR VISITA / PRIMEIRO TREINO
def marcar(c):
    K = c.K
    body = phero(c, 'ev-treino-m.jpg' if False else 'ev-treino.jpg', ('Marcar visita', 'Book a visit'), Y('Marque a sua', 'visita.', 'Book your', 'visit.'),
                 ('Escolha um dia e uma hora dentro do horário da receção de ' + K['cidade'] + '. Confirmamos por mensagem.', 'Choose a day and a time within the ' + K['cidade_en'] + ' reception hours. We confirm by message.'),
                 rec_tag(K)) + f'''
<section class="sheet" aria-labelledby="form-titulo">
  <div class="wrap invite-grid">
    <form class="form-card" id="treino-form" novalidate>
      <h2 id="form-titulo" class="sr-only" data-en="Booking form">Formulário de marcação</h2>
      <fieldset class="field"><legend data-en="What would you like?">O que pretende?</legend>
        <div class="pick" data-pick="tipo"><label><input type="radio" name="tipo" value="visita" checked><span data-en="A visit to the gym">Visita ao ginásio</span></label><label><input type="radio" name="tipo" value="treino"><span data-en="A first workout">Primeiro treino</span></label></div>
      </fieldset>
      {book_html('form')}
      <div class="field" id="f-nome"><label for="nome" data-en="Your name">O seu nome</label><input class="input" id="nome" name="nome" type="text" autocomplete="given-name" placeholder="Ex.: Rafael" data-en-ph="E.g. Rafael" required><p class="err" data-en="Please enter your name so we know who to expect.">Indique o seu nome para sabermos quem esperar.</p></div>
      <div class="field"><label for="tel" data-en="Phone (optional)">Telemóvel (opcional)</label><input class="input" id="tel" name="tel" type="tel" inputmode="tel" autocomplete="tel" placeholder="9XX XXX XXX"></div>
      <span class="preview-title" data-en="Message to be sent">Mensagem a enviar</span>
      <pre class="preview" data-preview aria-live="polite"></pre>
      <div class="form-actions">
        <button class="btn btn--y btn--big" type="submit">{ICON['wa']}<span data-en="Send on WhatsApp">Enviar por WhatsApp</span></button>
        <a class="btn btn--big" href="pre-inscricao.html"><span data-en="I prefer to pre-enrol">Prefiro pré-inscrever-me</span></a>
      </div>
      <p class="small" data-en="Your details are included only in the WhatsApp message you choose to send. Nothing is stored on this site.">Os seus dados são incluídos apenas na mensagem de WhatsApp que decidir enviar. Este site não armazena qualquer informação.</p>
    </form>
    <aside>
      <p class="eyebrow" data-en="How it works">Como funciona</p>
      <ol class="side-steps">
        <li><div><h3 data-en="Selection">Seleção</h3><p data-en="Day and time within the reception hours.">Dia e hora dentro do horário da receção.</p></div></li>
        <li><div><h3 data-en="Confirmation">Confirmação</h3><p data-en="The team replies by message.">A equipa responde por mensagem.</p></div></li>
        <li><div><h3 data-en="Visit">Visita</h3><p data-en="Come to the gym and see the facilities.">Venha ao ginásio e conheça as instalações.</p></div></li>
      </ol>
      <div class="side-card"><h3 data-en="Where">Onde</h3>
        {('<p><a class="link" href="' + K['google_rota'] + '" target="_blank" rel="noopener">' + morada_txt(K) + '</a></p>') if K['morada'] else '<p class="small" data-en="Address to be confirmed.">Morada a confirmar.</p>'}</div>
      <div class="side-card"><h3 data-en="Reception hours">Horário da receção</h3><p class="disc-meta2">{rec_line(K)}</p></div>
    </aside>
  </div>
</section>
<div class="toast" role="status" aria-live="polite" data-toast></div>'''
    return meta(c, 'marcar', 'inicio', ("Marcar visita ou primeiro treino | EVOXFIT {c}", "Book a visit or first workout | EVOXFIT {c}"),
                ("Marque uma visita ou o primeiro treino no EVOXFIT {c}, dentro do horário da receção. Pedido enviado por WhatsApp.",
                 "Book a visit or a first workout at EVOXFIT {c} within reception hours. Request sent on WhatsApp."), js=['agendar', 'treino'], cta=False), body

CLUB_PAGES = {'index.html': home, 'planos.html': planos, 'aulas.html': aulas, 'equipa.html': equipa, 'faq.html': faq,
              'pre-inscricao.html': pre_inscricao, 'marcar.html': marcar, 'contactos.html': contactos}

# ---------------------------------------------------------------- ENTRADA (escolha do clube)
def gate(c):
    from build import head, config_js
    sw = {l: _rel(c.out, out_for(l, None, 'index.html')) for l in ('pt', 'en')}
    langsw = (f'<div class="lang" role="group" aria-label="Idioma" data-en-aria="Language"><button type="button" data-lang="pt" data-href="{sw["pt"]}" aria-pressed="{"false" if c.en else "true"}">PT</button>'
              f'<button type="button" data-lang="en" data-href="{sw["en"]}" aria-pressed="{"true" if c.en else "false"}">EN</button></div>')
    m = {"title": "EVOXFIT Fitness Health Club | Escolha o seu clube", "title_en": "EVOXFIT Fitness Health Club | Choose your club",
         "desc": "EVOXFIT Fitness Health Club: Maia e Aveiro. Ginásios abertos 24 horas, todos os dias. Escolha o seu clube.",
         "desc_en": "EVOXFIT Fitness Health Club: Maia and Aveiro. Gyms open 24 hours, every day. Choose your club.",
         "alt_pt": out_for('pt', None, 'index.html'), "alt_en": out_for('en', None, 'index.html')}
    M, A = CLUBS['maia'], CLUBS['aveiro']
    page = head(c, m) + f'''
<body class="page-gate">
<main class="gate" id="conteudo">
  <header class="gate-head">
    <img src="{c.asset('img/logo-evoxfit-128.png')}" width="46" height="46" alt="">
    <span class="gname">EVOXFIT Fitness Health Club<small>AVEIRO · MAIA</small></span>
    {langsw}
  </header>
  <div class="gate-intro">
    <h1 data-en="Choose <span class='y'>your club.</span>">Escolha o <span class="y">seu clube.</span></h1>
    <p data-en="Two clubs, open 24 hours, every day.">Dois clubes, abertos 24 horas, todos os dias.</p>
  </div>
  <div class="gate-split">
    <a class="gate-card gate-card--maia" href="aveiro/index.html" aria-label="EVOXFIT Aveiro, entrar" data-en-aria="EVOXFIT Aveiro, enter">
      <div class="bg" aria-hidden="true"><img src="{c.asset('img/ev-exterior-aveiro.jpg')}" alt="" width="1920" height="1080"></div>
      <div class="gc-top"><span class="gc-idx" data-en="Club 01">Clube 01</span><span class="gc-state"><i></i><span data-en="Open 24 h">Aberto 24 h</span></span></div>
      <div class="gc-mid">
        <h2 class="gc-name">Aveiro</h2>
        <p class="gc-where">{ICON['pin']}<span data-en="Aveiro">Aveiro</span></p>
        <div class="gc-facts"><span data-en="Open 24 hours">24 horas</span><span data-en="Refurbishment complete">Remodelação concluída</span></div>
      </div>
      <div class="gc-go"><span data-en="Enter">Entrar</span><span class="circ">{ICON['arrow']}</span></div>
    </a>
    <a class="gate-card gate-card--maia" href="maia/index.html" aria-label="EVOXFIT Maia, entrar" data-en-aria="EVOXFIT Maia, enter">
      <div class="bg" aria-hidden="true"><img src="{c.asset('img/ev-fachada.jpg')}" alt="" width="1920" height="1080"></div>
      <div class="gc-top"><span class="gc-idx" data-en="Club 02">Clube 02</span><span class="gc-state"><i></i><span data-en="Open 24 h">Aberto 24 h</span></span></div>
      <div class="gc-mid">
        <h2 class="gc-name">Maia</h2>
        <p class="gc-where">{ICON['pin']}<span data-en="Maia, Greater Porto">Maia, Grande Porto</span></p>
        <div class="gc-facts"><span data-en="Open 24 hours">24 horas</span><span data-en="{M['nota']} on Google">{M['nota']} no Google</span></div>
      </div>
      <div class="gc-go"><span data-en="Enter">Entrar</span><span class="circ">{ICON['arrow']}</span></div>
    </a>
  </div>
  <p class="gate-foot"><span>WE GOT THIS · Excellence Without Borders</span>{portfolio_link()}</p>
</main>
{config_js(c)}
<script src="{c.asset('js/main.js')}"></script>
</body>
</html>
'''
    return page.replace('<html lang="pt-PT" class="no-js"', '<html lang="pt-PT" class="no-js" data-lang="pt"') if not c.en else page

# ---------------------------------------------------------------- páginas globais (demo)
def demo_header(c, here):
    links = (f'<a href="maia/index.html" data-en="Maia site">Site Maia</a><a href="aveiro/index.html" data-en="Aveiro site">Site Aveiro</a>'
             f'<a href="area-da-equipa.html"{" aria-current=\"page\"" if here == "area" else ""} data-en="Team area">Área da equipa</a>'
             f'<a href="relatorio.html"{" aria-current=\"page\"" if here == "rel" else ""} data-en="Report">Relatório</a>')
    return f'''<a class="skip" href="#conteudo" data-en="Skip to content">Saltar para o conteúdo</a>
<header class="hdr solid"><div class="hdr-pill">
  <a class="brand" href="index.html" aria-label="EVOXFIT, início" data-en-aria="EVOXFIT, home"><img src="assets/img/logo-evoxfit-128.png" width="40" height="40" alt=""><span class="sub">DEMO</span></a>
  <nav class="hdr-nav demo-nav" aria-label="Demo" style="display:flex">{links}</nav>
  <div class="hdr-r"><div class="lang" role="group" aria-label="Idioma" data-en-aria="Language"><button type="button" data-lang="pt" aria-pressed="true">PT</button><button type="button" data-lang="en" aria-pressed="false">EN</button></div></div>
</div></header>'''

def demo_footer():
    return f'''<footer class="demo-foot"><div class="wrap"><span>EVOXFIT × <b>UNO Studio</b> · <span data-en="Demo v2. Everything marked “example” is not real data.">Demo v2. Tudo o que tem a etiqueta «exemplo» não é real.</span></span>{portfolio_link()}</div></footer>'''

def area_equipa(c, head, config_js, js_tags):
    m = {"title": "Área da equipa (demo) | EVOXFIT", "title_en": "Team area (demo) | EVOXFIT", "desc": "Demo: a equipa edita o horário das aulas e o site muda logo.", "desc_en": "Demo: the team edits the class timetable and the site changes at once.", "noindex": True, "fixlang": False}
    clubs = ''.join(f'<label><input type="radio" name="clube" value="{k}"{" checked" if k == "maia" else ""}><span>{v["cidade"]}</span></label>' for k, v in CLUBS.items())
    return head(c, m) + f'''
<body class="page-area">
{demo_header(c, 'area')}
<main id="conteudo" class="area">
  <section class="sheet sheet--dark area-hero">
    <div class="wrap">
      <p class="eyebrow" data-en="Team area · demo">Área da equipa · demo</p>
      <h1 data-en="Update the timetable <span class='y'>yourself.</span>">Atualize o horário <span class="y">sozinhos.</span></h1>
      <p class="lead" data-en="Change a class, press “Publish” and the public page changes at once. No call to the agency.">Mude uma aula, carregue em «Publicar» e a página pública muda logo. Sem telefonar à agência.</p>
      <p>{ex_tag('demo: guarda neste browser, sem servidor', 'demo: saved in this browser, no server')}</p>
    </div>
  </section>
  <section class="sheet" aria-label="Editor">
    <div class="wrap area-grid">
      <div class="form-card area-ed" data-editor>
        <fieldset class="field"><legend data-en="Club">Clube</legend><div class="pick" data-pick="clube">{clubs}</div></fieldset>
        <div class="ed-head"><span data-en="Day">Dia</span><span data-en="Time">Hora</span><span data-en="Class">Aula</span><span></span></div>
        <div class="ed-rows" data-rows></div>
        <div class="ed-act">
          <button class="btn btn--line" type="button" data-add>{ICON['cal']}<span data-en="Add class">Adicionar aula</span></button>
          <button class="btn btn--y" type="button" data-publish><span data-en="Publish">Publicar</span>{ICON['arrow']}</button>
          <button class="btn btn--line" type="button" data-reset><span data-en="Restore example">Repor exemplo</span></button>
        </div>
        <p class="small" data-status aria-live="polite"></p>
      </div>
      <div class="area-pv">
        <div class="pv-bar"><span data-en="What visitors see">O que os visitantes veem</span><a class="link" href="maia/aulas.html" target="_blank" rel="noopener" data-open data-en="Open the public page">Abrir a página pública</a></div>
        <iframe class="pv-frame" title="Página pública das aulas" data-en-title="Public classes page" src="maia/aulas.html?embed=1" loading="lazy"></iframe>
      </div>
    </div>
  </section>
</main>
{demo_footer()}
<div class="toast" role="status" aria-live="polite" data-toast></div>
{config_js(c)}
<script src="assets/js/main.js"></script>
<script src="assets/js/aulas.js" defer></script>
<script src="assets/js/equipa-area.js" defer></script>
</body>
</html>
'''

def relatorio(c, head, config_js, js_tags):
    m = {"title": "Relatório mensal (exemplo) | EVOXFIT", "title_en": "Monthly report (example) | EVOXFIT", "desc": "Demo: o relatório mensal de resultados que o clube recebe. Números de exemplo.", "desc_en": "Demo: the monthly results report the club receives. Example numbers.", "noindex": True}
    return head(c, m) + f'''
<body class="page-rel">
{demo_header(c, 'rel')}
<main id="conteudo" class="rel">
  <section class="sheet sheet--dark area-hero">
    <div class="wrap">
      <p class="eyebrow" data-en="Monthly report · example screen">Relatório mensal · ecrã de exemplo</p>
      <h1 data-en="What you receive <span class='y'>every month.</span>">O que recebe <span class="y">todos os meses.</span></h1>
      <p class="lead" data-en="Visits, WhatsApp clicks and pre-enrolments, by club and by source.">Visitas, cliques no WhatsApp e pré-inscrições, por clube e por origem.</p>
      <p class="exbanner">{ICON['bolt']}<span data-en="EXAMPLE: every number on this page is invented to show the format. None of it is real data.">EXEMPLO: todos os números desta página são inventados, só para mostrar o formato. Nenhum é real.</span></p>
    </div>
  </section>
  <section class="sheet" aria-label="Relatório">
    <div class="wrap">
      <div class="rel-filters">
        <fieldset class="field"><legend data-en="Club">Clube</legend><div class="pick" data-pick="clube">
          <label><input type="radio" name="rc" value="todos" checked><span data-en="Both">Ambos</span></label><label><input type="radio" name="rc" value="maia"><span>Maia</span></label><label><input type="radio" name="rc" value="aveiro"><span>Aveiro</span></label></div></fieldset>
      </div>
      <div class="kpis" data-kpis></div>
      <div class="rel-grid">
        <article class="rel-card" data-src><h3 data-en="Pre-enrolments by source">Pré-inscrições por origem</h3><div data-src-chart></div></article>
        <article class="rel-card" data-funnel><h3 data-en="From visit to pre-enrolment">Da visita à pré-inscrição</h3><div data-funnel-chart></div></article>
        <article class="rel-card rel-wide" data-trend><h3 data-en="Pre-enrolments, last six months">Pré-inscrições, últimos seis meses</h3><div data-trend-chart></div></article>
        <article class="rel-card rel-wide"><h3 data-en="By club">Por clube</h3><div data-table></div></article>
      </div>
      <p class="small" style="margin-top:22px" data-en="Sources: Instagram ad (tagged links), QR code in the gym, Google (profile and search), direct. The final report is sent by email every month.">Origens: anúncio do Instagram (links com etiqueta), QR code no ginásio, Google (perfil e pesquisa) e acesso direto. O relatório final chega por email todos os meses.</p>
    </div>
  </section>
</main>
{demo_footer()}
{config_js(c)}
<script src="assets/js/main.js"></script>
<script src="assets/js/relatorio.js" defer></script>
</body>
</html>
'''

def notfound(c, head, config_js, js_tags):
    m = {"title": "Página não encontrada | EVOXFIT", "title_en": "Page not found | EVOXFIT", "desc": "Página não encontrada.", "desc_en": "Page not found.", "noindex": True}
    c.P = '/'
    pg = head(c, m)
    return pg.replace('href="/assets', 'href="/assets') + f'''
<body class="page-inner"><main class="nf"><div class="soon-card"><p class="eyebrow">404</p><h1 data-en="Page not found.">Página não encontrada.</h1>
<div class="actions"><a class="btn btn--y btn--big" href="/index.html"><span data-en="Choose a club">Escolher um clube</span></a></div></div></main>
{config_js(c)}<script src="/assets/js/main.js"></script></body></html>
'''

GLOBAL_PAGES = {'area-da-equipa.html': area_equipa, 'relatorio.html': relatorio, '404.html': notfound}
