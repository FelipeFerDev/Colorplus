// pesquisa.js - Versão para múltiplos arquivos JSON
document.addEventListener("DOMContentLoaded", () => {
  (async function init() {
    const params = new URLSearchParams(window.location.search);
    const termoRaw = params.get("query") || params.get("q") || params.get("busca") || "";
    const termo = (termoRaw || "").trim();
    const container = document.getElementById("resultado-pesquisa");

    if (!container) {
      console.error("[pesquisa] container #resultado-pesquisa não encontrado.");
      return;
    }

    if (!termo) {
      container.innerHTML = "<p>Digite algo para pesquisar.</p>";
      return;
    }

    // ---------------- util: normalizar texto (minusculas, sem acentos)
    function normalizar(texto) {
      return (texto || "")
        .toString()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
    }

    // ---------------- util: distancia de Levenshtein
    function levenshtein(a = "", b = "") {
      a = a.toString();
      b = b.toString();
      const m = a.length, n = b.length;
      if (m === 0) return n;
      if (n === 0) return m;
      const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
      for (let i = 0; i <= m; i++) dp[i][0] = i;
      for (let j = 0; j <= n; j++) dp[0][j] = j;
      for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        }
      }
      return dp[m][n];
    }

    // ---------------- util: parse codigo
    function parseCodigo(code = "") {
      const c = (code || "").toString().trim().toUpperCase();
      const m = c.match(/^([A-Z]+)-?(\d+)([A-Z]*)$/);
      if (!m) return { prefix: "", numStr: null, num: null, suffix: "", stem: "", raw: c };
      const prefix = m[1];
      const numStr = m[2];
      const num = parseInt(m[2], 10);
      const suffix = m[3] || "";
      const stem = `${prefix}-${numStr}`;
      return { prefix, numStr, num, suffix, stem, raw: c };
    }

    // ---------------- monta URL do produto
    function montarUrl(prod) {
      if (prod.url && prod.url.length) return prod.url;
      const nome = encodeURIComponent(prod.nome || "");
      const codigo = encodeURIComponent(prod.codigo || "");
      const img = encodeURIComponent(prod.imagem || "");
      const especial = encodeURIComponent(prod.especial || "");
      const descricao = encodeURIComponent(prod.descricao || "");
      return `/Pages/budget/Orc/orc.html?nome=${nome}&titulo=nome&codigo=${codigo}&img=${img}&especial=${especial}&descricao=${descricao}`;
    }

    // ---------------- render
    function renderLista(lista) {
      container.innerHTML = "";
      if (!Array.isArray(lista) || lista.length === 0) {
        container.innerHTML = "<p>Nenhum produto encontrado.</p>";
        return;
      }
      container.style.display = "flex";
      container.style.flexWrap = "wrap";
      // container.style.gap = "60px";

      const frag = document.createDocumentFragment();
      lista.forEach(p => {
        const a = document.createElement("a");
        a.href = montarUrl(p);
        a.innerHTML = `
          <div class="box" id="${p.id || ""}">
            <div class="cod">${p.codigo || ""}</div>
            <div class="img-container">
              <img src="${p.imagem || ''}" alt="${p.nome || ''}">
            </div>
            <p class="description">${p.nome || ""}</p>
            <p class="orc">ORÇAMENTO</p>
          </div>
        `;
        frag.appendChild(a);
      });
      container.appendChild(frag);
    }

    // ---------------- carregar vários arquivos JSON
    async function carregarProdutos() {
      const arquivos = [
        "JSON/1 - Papelaria e Escritorio.json",
        "JSON/2 - Dometicos.json",
        "JSON/3 - Eletronicos.json",
        "JSON/4 - Ecologicos.json",
        "JSON/5 - Higiene.json",
        "JSON/6 - Cozinha.json",
        "JSON/7 - Kids E Escola.json",
        "JSON/8 - Kits.json"
      ];
      let todos = [];
      for (const arq of arquivos) {
        try {
          const resp = await fetch(arq, { cache: "no-store" });
          if (!resp.ok) throw new Error("status " + resp.status);
          const dados = await resp.json();
          if (Array.isArray(dados)) {
            todos = todos.concat(dados);
          }
        } catch (err) {
          console.warn("[pesquisa] falha ao carregar", arq, err);
          continue;
        }
      }
      return todos;
    }

    // ---------------- lógica de busca principal
    let produtosRaw;
    try {
      produtosRaw = await carregarProdutos();
    } catch (err) {
      console.error("[pesquisa] erro carregar produtos:", err);
      container.innerHTML = "<p>Erro ao carregar produtos (veja console).</p>";
      return;
    }

    // prepara campos normalizados
    const produtos = produtosRaw.map(p => {
      return {
        ...p,
        _nome: normalizar(p.nome || ""),
        _codigo: normalizar(p.codigo || ""),
        _categoria: normalizar(p.categoria || ""),
        _descricao: normalizar(p.descricao || ""),
        _parseCodigo: parseCodigo(p.codigo || "")
      };
    });

    const qNorm = normalizar(termo);

    // detectar se é provável código (tem letra e número)
    const isCodeLike = /[a-zA-Z]/.test(termo) && /\d/.test(termo);

    if (isCodeLike) {
      // busca por código exato (normalizado)
      const exacts = produtos.filter(p => p._codigo === qNorm);
      if (exacts.length > 0) {
        // escolhe o primeiro exato como alvo
        const alvo = exacts[0];
        const alvoInfo = parseCodigo(alvo.codigo || alvo._codigo || "");

        // pool sem os exatos
        const pool = produtos.filter(p => !exacts.includes(p));

        // 1) procurar mesmo stem (prefixo + numeroStr)
        const sameStem = pool
          .map(p => ({ p, info: p._parseCodigo }))
          .filter(x => x.info.stem && x.info.stem === alvoInfo.stem);

        let closest = null;

        if (sameStem.length > 0) {
          sameStem.sort((a, b) => {
            const da = levenshtein(alvoInfo.suffix || "", a.info.suffix || "");
            const db = levenshtein(alvoInfo.suffix || "", b.info.suffix || "");
            if (da !== db) return da - db;
            if ((a.info.suffix || "").length !== (b.info.suffix || "").length) {
              return (a.info.suffix || "").length - (b.info.suffix || "").length;
            }
            return (a.p.codigo || "").localeCompare(b.p.codigo || "");
          });
          closest = sameStem[0].p;
        } else {
          // 2) procurar mesmo prefixo e menor diferença numérica (se números existem)
          const samePrefix = pool
            .map(p => ({ p, info: p._parseCodigo }))
            .filter(x => x.info.prefix && x.info.prefix === alvoInfo.prefix && x.info.num != null && alvoInfo.num != null);

          if (samePrefix.length > 0) {
            samePrefix.sort((a, b) => Math.abs((a.info.num || 0) - (alvoInfo.num || 0)) - Math.abs((b.info.num || 0) - (alvoInfo.num || 0)));
            closest = samePrefix[0].p;
          } else {
            // 3) fallback: menor distancia Levenshtein no codigo completo
            const poolDist = pool.map(p => ({ p, d: levenshtein(p._codigo || "", qNorm) }));
            poolDist.sort((a, b) => a.d - b.d);
            closest = poolDist[0] ? poolDist[0].p : null;
          }
        }

        const resultado = [...exacts];
        if (closest) resultado.push(closest);
        renderLista(limitarResultados(resultado));
        return;
      }
      // se não há exato, tenta buscar códigos que contenham o termo (partial)
      const partialCodeMatches = produtos.filter(p => p._codigo.includes(qNorm));
      if (partialCodeMatches.length > 0) {
        // ordena por proximidade numérica se possível (usa parseCodigo)
        partialCodeMatches.sort((a, b) => {
          const ai = a._parseCodigo, bi = b._parseCodigo;
          if (ai.prefix === bi.prefix && ai.num != null && bi.num != null) {
            return Math.abs((ai.num || 0) - (parseCodigo(termo).num || 0)) - Math.abs((bi.num || 0) - (parseCodigo(termo).num || 0));
          }
          return levenshtein(a._codigo, qNorm) - levenshtein(b._codigo, qNorm);
        });
        renderLista(limitarResultados(partialCodeMatches.slice(0, 20)));
        return;
      }
      // se nenhum match por código, segue para busca textual normal abaixo
    }

    // BUSCA GERAL (por múltiplas palavras: ALL terms must match)
    const termos = qNorm.split(/\s+/).filter(Boolean); // palavras
    if (termos.length === 0) {
      renderLista([]);
      return;
    }

    // filtra: cada termo deve aparecer em nome OU categoria OU descricao
    let encontrados = produtos.filter(p =>
      termos.every(t => p._nome.includes(t) || p._categoria.includes(t) || p._descricao.includes(t))
    );

    if (encontrados.length === 0) {
      renderLista([]);
      return;
    }

    // calcula relevância (nome>categoria>descricao) e ordena
    encontrados = encontrados.map(p => {
      let score = 0;
      termos.forEach(t => {
        if (p._nome.includes(t)) score += 3;
        if (p._categoria.includes(t)) score += 2;
        if (p._descricao.includes(t)) score += 1;
      });
      return { p, score };
    })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(x => x.p);

    renderLista(limitarResultados(encontrados));
  })();
});

// ====== OPCIONAL: limitar número de produtos exibidos ======
const LIMITE_PRODUTOS = 50;

function limitarResultados(lista) {
  if (LIMITE_PRODUTOS && lista.length > LIMITE_PRODUTOS) {
    return lista.slice(0, LIMITE_PRODUTOS);
  }
  return lista;
}
