# EVOXFIT — demo v2 (Maia e Aveiro)

Site estático feito pela UNO Studio. Sem dependências para correr.

## Ver no computador
    python3 -m http.server 8123
    # abrir http://localhost:8123/

Endereços: `/` (escolha do clube), `/maia/`, `/aveiro/`, `/en/maia/`, `/en/aveiro/`, `/area-da-equipa.html`, `/relatorio.html`.

## Editar e gerar
Os dados estão em `_fonte/site.json`, as páginas em `_fonte/pages.py` e o gerador em `_fonte/build.py`.

    python3 _fonte/build.py      # regenera as 37 páginas

Para alterar a cena 3D: editar `_fonte/render/gym3d.js` e correr `sh _fonte/bundle.sh`.

## Dados reais e exemplo
Ver `_demo/REAL-vs-EXEMPLO.md`. Guião da reunião em `_demo/GUIAO-15min.md`, capturas em `_demo/capturas/`.
Para ativar canonical e hreflang, preencher `marca.base_url` em `site.json` e voltar a gerar.

## Publicar
Pasta raiz do repositório, sem passo de build. Publicar num endereço novo (a demo v1 mantém-se).

## Notas
- O horário das aulas editado na área da equipa fica no browser (localStorage); é uma simulação.
- O envio de formulários é simulado.
