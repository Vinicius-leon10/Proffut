"""Baixa da Wikipédia (e do Wikidata) a imagem (o símbolo) de cada campeonato do jogo.

    python tools/ligas/baixar.py tools/ligas/competicoes.json <pasta de saída>

Roda no GitHub (workflow elencos.yml, fase "ligas"): a rede do ambiente de desenvolvimento não alcança a Wikipédia.
Só usa a biblioteca padrão do Python. Para cada campeonato de competicoes.json (de tools/ligas/lista.ts):

  1. abre cada página candidata ("en:Premier League", "pt:Campeonato Paulista de Futebol de 2026") e pega a imagem do
     quadro do alto (logo, image, imagem...);
  2. pelo Wikidata, sobe da página da temporada para a da liga ("temporada de", P3450) e tenta o logotipo (P154) e as
     páginas da liga em inglês, português e espanhol.

Guarda até 3 imagens diferentes por campeonato (imagens/<chave>__1.png...), em 256 px de largura (o SVG vira PNG pela
própria Wikipédia), e achadas.json com a origem de cada uma. Quem confere e escolhe é a pessoa, na prancha: aqui só se
junta o material.
"""

import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "times"))
from wikipedia import AGENTE, api, pedir, texto_da_pagina  # noqa: E402

LARGURA = 256
MAXIMO = 3
CAMPOS = re.compile(r"^\s*\|\s*(logo|logo_image|current_logo|image|imagem|logotipo|logo_imagem|emblema|img|imagen)\s*=\s*(.*)$",
                    re.I | re.M)
EXTENSAO = re.compile(r"\.(svg|png|jpe?g|gif|webp)$", re.I)
PREFIXO = re.compile(r"^(file|image|ficheiro|arquivo|imagem|archivo|imagen)\s*:\s*", re.I)


def imagem_do_quadro(wikitext):
    """Nome do arquivo da imagem do quadro do alto da página (o primeiro campo de imagem do começo do texto)."""
    for m in CAMPOS.finditer(wikitext[:12000]):
        valor = re.sub(r"<!--.*?-->", "", m.group(2)).strip()
        valor = valor.lstrip("[").split("|")[0].split("]]")[0].strip()
        valor = PREFIXO.sub("", valor).strip()
        if EXTENSAO.search(valor):
            return valor.replace("_", " ")
    return None


def item_do_wikidata(lang, titulo):
    r = api(lang, action="query", prop="pageprops", ppprop="wikibase_item", titles=titulo, redirects="1")
    for p in (r or {}).get("query", {}).get("pages", []):
        return p.get("pageprops", {}).get("wikibase_item")
    return None


def entidade(qid):
    r = pedir("https://www.wikidata.org/w/api.php?" + urllib.parse.urlencode(
        {"action": "wbgetentities", "ids": qid, "props": "claims|sitelinks", "format": "json"}))
    time.sleep(0.3)
    return (r or {}).get("entities", {}).get(qid, {})


def valores(ent, prop):
    saida = []
    for c in ent.get("claims", {}).get(prop, []):
        v = c.get("mainsnak", {}).get("datavalue", {}).get("value")
        if isinstance(v, dict) and "id" in v:
            saida.append(v["id"])
        elif isinstance(v, str):
            saida.append(v)
    return saida


def info_do_arquivo(lang, arquivo):
    r = api(lang, action="query", titles=f"File:{arquivo}", prop="imageinfo", iiprop="url|mime|size",
            iiurlwidth=str(LARGURA))
    for p in (r or {}).get("query", {}).get("pages", []):
        info = (p.get("imageinfo") or [None])[0]
        if info:
            return info
    return None


def baixar_bytes(url):
    for tentativa in range(5):
        try:
            pedido = urllib.request.Request(url, headers={"User-Agent": AGENTE})
            with urllib.request.urlopen(pedido, timeout=60) as resposta:
                return resposta.read()
        except Exception as erro:  # noqa: BLE001
            if tentativa == 4:
                print(f"  não baixou {url[:100]} ({erro})", flush=True)
                return None
            time.sleep(2 * (tentativa + 1))
    return None


def candidatos_da_liga(qid, vistos):
    """Da página da temporada para a da liga, pelo Wikidata: (língua, título) das páginas da liga e o logotipo do Commons."""
    paginas, logos = [], []
    ent = entidade(qid)
    for alvo in [qid] + valores(ent, "P3450"):
        if alvo in vistos:
            continue
        vistos.add(alvo)
        e = ent if alvo == qid else entidade(alvo)
        logos += [("commons", f) for f in valores(e, "P154")]
        if alvo != qid:
            for lang in ("en", "pt", "es"):
                t = e.get("sitelinks", {}).get(f"{lang}wiki", {}).get("title")
                if t:
                    paginas.append((lang, t))
    return paginas, logos


def main():
    lista = json.load(open(sys.argv[1], encoding="utf-8"))
    saida = sys.argv[2]
    pasta = os.path.join(saida, "imagens")
    os.makedirs(pasta, exist_ok=True)
    achadas = []
    for comp in lista:
        chave, achou, arquivos = comp["chave"], [], set()
        fila = [tuple(c.split(":", 1)) for c in comp["candidatos"]]
        vistos_paginas, vistos_qids = set(), set()
        while fila and len(achou) < MAXIMO:
            lang, titulo = fila.pop(0)
            if lang == "commons":
                origem, arquivo = ("commons", titulo), titulo
                lang_api = "en"
            else:
                if (lang, titulo) in vistos_paginas:
                    continue
                vistos_paginas.add((lang, titulo))
                final, texto = texto_da_pagina(lang, titulo)
                if not texto:
                    continue
                vistos_paginas.add((lang, final))
                arquivo, origem, lang_api = imagem_do_quadro(texto), (lang, final), lang
                qid = item_do_wikidata(lang, final)
                if qid:
                    paginas, logos = candidatos_da_liga(qid, vistos_qids)
                    fila += [p for p in paginas if p not in vistos_paginas] + logos
            if not arquivo or arquivo in arquivos:
                continue
            arquivos.add(arquivo)
            info = info_do_arquivo(lang_api, arquivo)
            if not info:
                continue
            url = info.get("thumburl") or info.get("url")
            dados = baixar_bytes(url) if url else None
            if not dados:
                continue
            ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower() or ".png"
            nome = f"{chave}__{len(achou) + 1}{ext}"
            with open(os.path.join(pasta, nome), "wb") as f:
                f.write(dados)
            achou.append({"arquivo": nome, "imagem": arquivo, "pagina": f"{origem[0]}:{origem[1]}",
                          "url": info.get("descriptionurl"), "largura": info.get("thumbwidth") or info.get("width")})
        achadas.append({"chave": chave, "nome": comp["nome"], "imagens": achou})
        print(f"{chave} ({comp['nome']}): {len(achou)} imagem(ns) " +
              ", ".join(a["imagem"] for a in achou), flush=True)
    with open(os.path.join(saida, "achadas.json"), "w", encoding="utf-8") as f:
        json.dump(achadas, f, ensure_ascii=False, indent=1)
    com = sum(1 for a in achadas if a["imagens"])
    print(f"\n{com} de {len(achadas)} campeonatos com imagem. Sem imagem: " +
          ", ".join(a["chave"] for a in achadas if not a["imagens"]))


if __name__ == "__main__":
    main()
