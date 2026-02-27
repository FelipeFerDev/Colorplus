import os
import json
from bs4 import BeautifulSoup

def extrair_produtos_html(caminho_html, categoria, img_prefixo, start_id=1):
    produtos = []
    with open(caminho_html, "r", encoding="utf-8") as file:
        soup = BeautifulSoup(file, "html.parser")

        for a_tag in soup.find_all("a"):
            box = a_tag.find("div", class_="box")
            if not box:
                continue

            codigo = box.find("div", class_="cod")
            descricao = box.find("p", class_="description")
            img_tag = box.find("img")

            # pega só o nome do arquivo da imagem (basename)
            img_name = ""
            if img_tag and img_tag.get("src"):
                img_name = os.path.basename(img_tag["src"])  # ex: AG-0058.jpg

            produto = {
                "id": codigo.get_text(strip=True) if codigo else "",
                "nome": descricao.get_text(strip=True) if descricao else "",
                "codigo": codigo.get_text(strip=True) if codigo else "",
                "imagem": os.path.join(img_prefixo, img_name).replace("\\", "/"),  # caminho absoluto final
                "categoria": categoria,
                "url": a_tag.get("href", "")
            }

            produtos.append(produto)
            start_id += 1

    return produtos


def criar_json(pasta_html, categoria, img_prefixo, id_inicial=1, arquivo_saida="produtos.json"):
    todos_produtos = []

    if os.path.exists(arquivo_saida):
        with open(arquivo_saida, "r", encoding="utf-8") as f:
            try:
                todos_produtos = json.load(f)
            except:
                todos_produtos = []

    current_id = id_inicial

    for arquivo in os.listdir(pasta_html):
        if arquivo.endswith(".html"):
            caminho = os.path.join(pasta_html, arquivo)
            produtos = extrair_produtos_html(caminho, categoria, img_prefixo, start_id=current_id)
            todos_produtos.extend(produtos)
            current_id += len(produtos)

    with open(arquivo_saida, "w", encoding="utf-8") as f:
        json.dump(todos_produtos, f, indent=4, ensure_ascii=False)

    print(f"✅ {len(todos_produtos)} produtos salvos em {arquivo_saida}")


# -------------------------
# COMO USAR
# -------------------------
# Defina a pasta, categoria, prefixo da imagem e ID inicial

pasta = r"C:\Users\black\Documents\Projetos\Felipe\Sites\ColorPlus\Pages\products\8 - Kits\8 - KIT FEMININO"  # <- onde estão os HTMLs
categoria = "kit feminino/feminino/kits/de"
img_prefixo = "/Pages/products/8 - Kits/8 - KIT FEMININO/img/products"
id_inicial = 57   # <- você escolhe: agendas começam no 1, canetas podem começar no 25

criar_json(pasta, categoria, img_prefixo, id_inicial, "produtos.json")  