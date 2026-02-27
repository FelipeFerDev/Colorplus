// GLOBAL





// HEADER

// PESQUISA
let imgContainer = document.getElementById("imagemContainer");

document.getElementById("clickDiv").addEventListener("click", function(event) {
    event.stopPropagation(); 
    imgContainer.classList.add("lupaativo");
});

document.addEventListener("click", function() {
    imgContainer.classList.remove("lupaativo");
});

// Search
document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("clickDiv");
  const btn = document.getElementById("imagemContainer");
  if (!input || !btn) return;

  function pesquisar() {
    const termo = (input.value || "").trim();
    if (!termo) return;
    // ajuste o caminho se sua search.html estiver em outro lugar
    const url = "/Search/resultado.html?query=" + encodeURIComponent(termo);
    window.location.href = url;
  }

  btn.addEventListener("click", (e) => { e.preventDefault(); pesquisar(); });
  input.addEventListener("keypress", (e) => { if (e.key === "Enter") pesquisar(); });
});





// INFO
search = document.querySelector(".info");
search.onclick = function() {
    info1 = document.querySelector(".nav-info");
    info2 = document.querySelector(".info");
    info1.classList.toggle("ativa")
    info2.classList.toggle("ativa")
}

// Seta
let rotacionado = false;

document.getElementById("clickArea").addEventListener("click", function() {
    let img = document.getElementById("minhaImagem");
    
    if (rotacionado) {
        img.style.transform = "rotate(0deg)"; 
    } else {
        img.style.transform = "rotate(90deg)";
    }

    rotacionado = !rotacionado; 
});





//MAIN

//PRODUTO
const KEY = 'orcamento';
const botoes = document.querySelector('.btn');

    function ler() {
      try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
      catch { return []; }
    }

    function salvar(arr) { localStorage.setItem(KEY, JSON.stringify(arr)); }

    function render() {
      const container = document.getElementById('lista');
      const arr = ler();
      if (!arr.length) {
      container.innerHTML = '<p class="vazio">Seu orçamento está vazio</p>';
      botoes.style.display = 'none'; // esconde botões
      return;
    }


      container.innerHTML = '';
      arr.forEach((it, idx) => {
        const el = document.createElement('div');
        el.className = 'item';
        el.innerHTML = `
          <img src="${it.imagem || (it.imagens && it.imagens[0]) || ''}" alt="${(it.nome||'')}">
          <div class="meta">
            <div class="nome"><strong>${it.nome || ''}</strong></div>
            <div class="codigo">Código: ${it.codigo || ''}</div>
            ${it.especial ? `<div class="especial">Preço especial acima de: ${it.especial}</div>` : ''}
            ${it.quantidades?.length ? `<div class="quantidades">Quantidades: ${it.quantidades.join(' / ')}</div>` : ''}
            <div class="descricao" style="margin-top:6px;color:#555">${it.descricao || ''}</div>
          </div>
          <div class="acoes">
            <button class="remover" data-idx="${idx}">Remover</button>
          </div>
        `;
        container.appendChild(el);
      });

      // eventos remover
      container.querySelectorAll('.remover').forEach(btn => {
        btn.addEventListener('click', (e) => {
          const i = Number(btn.getAttribute('data-idx'));
          const arr = ler();
          arr.splice(i,1);
          salvar(arr);
          render();
        });
      });
    }

    document.getElementById('limpar').addEventListener('click', () => {
        localStorage.removeItem(KEY);
        render();
    });

    document.getElementById('finalizar').addEventListener('click', () => {
      // aqui você pode construir um resumo e enviar por e-mail/whatsapp
      // alert('Função finalizar ainda não implementada.');

      // 1) Capturar dados do formulário
      const cliente = {
        email: document.getElementById("email").value,
        nome: document.getElementById("nome").value,
        empresa: document.getElementById("empresa").value,
        ddd: document.getElementById("ddd").value,
        fixo: document.getElementById("fixo").value,
        ramal: document.getElementById("ramal").value,
        celular: document.getElementById("celular").value,
        cep: document.getElementById("cep").value,
        endereco: document.getElementById("endereco").value,
        cidade: document.getElementById("cidade").value,
        bairro: document.getElementById("bairro").value,
        uf: document.getElementById("uf").value,
        indicacao: document.getElementById("indicacao").value
      };

      // Validação simples
      if (!cliente.email || !cliente.nome || !cliente.empresa || !cliente.celular || !cliente.cep) {
        alert("Por favor, preencha email, nome, empresa, celular e cep.");
        return;
      }

      // 2) Recuperar itens do carrinho do LocalStorage
      const produtos = JSON.parse(localStorage.getItem('orcamento')) || [];

      if (produtos.length === 0) {
        alert("Seu carrinho está vazio!");
        return;
      }

      // 3) Enviar para a função do arquivo sendBudget.js
      sendBudgetToCRM(cliente, produtos);
    });

    // render inicial
    render();