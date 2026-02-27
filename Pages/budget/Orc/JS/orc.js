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





// MAIN

// OBTER PARÂMETROS DA URL
const params = new URLSearchParams(window.location.search);
const img = params.get("img");
const nome = params.get("nome");
const codigo = params.get("codigo");
const especial = params.get("especial");
const descricao = params.get("descricao");



// PREENCHER OS DADOS
document.getElementById("productImg").src = img;
document.getElementById("productNome").innerText = nome;
document.getElementById("productCodigo").innerText = codigo;
document.getElementById("precoEspecial").innerText = especial;
document.getElementById("productDescricao").innerText = descricao;
document.getElementById("titulo").innerText = nome;



// IMAGENS
const urlParams = new URLSearchParams(window.location.search);
const imgParam = urlParams.get("img");
const imgArray = imgParam ? imgParam.split("|") : [];

const imgElement = document.getElementById("productImg");
const thumbnailsContainer = document.getElementById("thumbnails");

let imgIndex = 0;

// Atualiza imagem principal
function updateImage() {
  if (imgArray.length > 0) {
    imgElement.src = decodeURIComponent(imgArray[imgIndex]);
    highlightThumbnail(imgIndex);
  }
}

// Criar miniaturas
function createThumbnails() {
  thumbnailsContainer.innerHTML = ""; // limpa antes
  imgArray.forEach((img, index) => {
    const thumb = document.createElement("img");
    thumb.src = decodeURIComponent(img);
    thumb.classList.add("thumbnail");
    thumb.addEventListener("click", () => {
      imgIndex = index;
      updateImage();
    });
    thumbnailsContainer.appendChild(thumb);
  });
}

// Destacar a miniatura ativa
function highlightThumbnail(index) {
  const thumbs = thumbnailsContainer.querySelectorAll(".thumbnail");
  thumbs.forEach((t, i) => {
    t.classList.toggle("active", i === index);
  });
}

// Inicializa
if (imgArray.length > 0) {
  createThumbnails();
  updateImage(); // já mostra a primeira imagem como padrão
}



// ENVIA AO CARRINHO
document.addEventListener('DOMContentLoaded', () => {
  console.log('[orc] script carregado');

  // tenta ler parâmetros (se existirem) ou fallback para elementos da página
  const params = new URLSearchParams(window.location.search);
  const nomeParam = params.get('nome') ? (params.get('nome')) : (document.getElementById('productNome')?.innerText || '');
  const codigoParam = params.get('codigo') ? (params.get('codigo')) : (document.getElementById('productCodigo')?.innerText || '');
  const descricaoParam = params.get('descricao') ? (params.get('descricao')) : (document.getElementById('productDescricao')?.innerText || '');
  const especialParam = params.get('especial') ? (params.get('especial')) : (document.getElementById('precoEspecial')?.innerText || '');
  const imgParamRaw = params.get('img') || '';
  const imgArrayFromUrl = imgParamRaw ? imgParamRaw.split('|').map(s => (s)) : [];
  const fallbackImg = document.getElementById('productImg')?.src || '';

  console.log('[orc] nome,codigo,imgs:', nomeParam, codigoParam, imgArrayFromUrl);

  // elementos
  const btnOrcar = document.getElementById('btnOrcar');
  const input1 = document.getElementById('input1');
  const input2 = document.getElementById('input2');
  const productImgEl = document.getElementById('productImg');

  if (!btnOrcar) {
    console.error('[orc] botão btnOrcar não encontrado (id="btnOrcar")');
    return;
  }
  if (!input1 || !input2) {
    console.error('[orc] inputs quantidade não encontrados');
  }

  // protege contra inserir "-" ou "e"
  function sanitizeNumberInput(el) {
    if (!el) return;
    el.addEventListener('keypress', (ev) => {
      if (ev.key === '-' || ev.key.toLowerCase() === 'e') ev.preventDefault();
    });
    el.addEventListener('input', () => {
      if (el.value === '') return;
      let n = Number(el.value);
      if (Number.isNaN(n) || n < 0) el.value = 0;
      updateBtnState();
    });
  }
  sanitizeNumberInput(input1);
  sanitizeNumberInput(input2);

  function updateBtnState() {
    const q1 = Number(input1?.value) || 0;
    const q2 = Number(input2?.value) || 0;
    btnOrcar.disabled = !(q1 > 0 || q2 > 0);
  }
  // estado inicial
  updateBtnState();

  // clique no botão: monta objeto, salva no localStorage e redireciona
  btnOrcar.addEventListener('click', (e) => {
    e.preventDefault();
    console.log('[orc] btnOrcar clicado');

    const q1 = Number(input1?.value) || 0;
    const q2 = Number(input2?.value) || 0;
    if (!(q1 > 0 || q2 > 0)) {
      alert('Informe pelo menos uma quantidade maior que zero.');
      return;
    }

    const imagens = imgArrayFromUrl.length ? imgArrayFromUrl : (fallbackImg ? [fallbackImg] : []);
    const mainImage = productImgEl?.src || imagens[0] || '';

    const item = {
      id: `${codigoParam || 'semcodigo'}_${Date.now()}`,
      nome: nomeParam || document.getElementById('productNome')?.innerText || '',
      codigo: codigoParam || document.getElementById('productCodigo')?.innerText || '',
      descricao: descricaoParam || document.getElementById('productDescricao')?.innerText || '',
      especial: especialParam || document.getElementById('precoEspecial')?.innerText || '',
      imagens: imagens,
      imagem: mainImage,
      quantidades: [q1, q2].filter(n => n > 0),
      addedAt: new Date().toISOString()
    };

    try {
      const chave = 'orcamento'; // chave usada para o carrinho
      const atual = JSON.parse(localStorage.getItem(chave) || '[]');
      atual.push(item);
      localStorage.setItem(chave, JSON.stringify(atual));
      console.log('[orc] item salvo no localStorage:', item);
      // Vai para a página do carrinho
      window.location.href = '/Pages/budget/Carrinho/orcamento.html';
    } catch (err) {
      console.error('[orc] erro ao salvar no localStorage:', err);
      alert('Não foi possível salvar o produto no orçamento (ver console).');
    }
  });

  // expose helper to console for debugging
  window.__orc_debug = {
    nomeParam, codigoParam, descricaoParam, especialParam, imgArrayFromUrl, fallbackImg
  };
});



// IMAGENS
// const urlParams = new URLSearchParams(window.location.search);
// const imgParam = urlParams.get("img");
// const imgArray = imgParam ? imgParam.split("|") : [];

// const imgElement = document.getElementById("productImg");
// const prevBtn = document.getElementById("prevBtn");
// const nextBtn = document.getElementById("nextBtn");

// let imgIndex = 0;

// function updateImage() {
//   if (imgArray.length > 0) {
//     imgElement.src = decodeURIComponent(imgArray[imgIndex]);
//   }
// }


// // Oculta os botões se houver apenas uma imagem
// if (imgArray.length <= 1) {
//   prevBtn.style.display = "none";
//   nextBtn.style.display = "none";
// }

// // Eventos dos botões
// prevBtn.addEventListener("click", () => {
//   imgIndex = (imgIndex - 1 + imgArray.length) % imgArray.length;
//   updateImage();
// });

// nextBtn.addEventListener("click", () => {
//   imgIndex = (imgIndex + 1) % imgArray.length;
//   updateImage();
// });

// updateImage();



// GRAVAÇÃO
// const gravaParam = urlParams.get("grava");

// const gravaSection = document.getElementById("gravaSection");
// const gravaSelect = document.getElementById("gravaSelect");

// if (gravaParam) {
//   const opcoes = gravaParam.split("|");

// if (opcoes.length > 0) {
//   gravaSection.style.display = "flex";

//   // Adiciona a opção padrão
//   const defaultOption = document.createElement("option");
//   defaultOption.textContent = "Selecione a Gravação";
//   defaultOption.disabled = true;
//   defaultOption.selected = true;
//   gravaSelect.appendChild(defaultOption);

//   // Adiciona as opções reais
//   opcoes.forEach(opcao => {
//     const opt = document.createElement("option");
//     opt.value = opcao;
//     opt.textContent = opcao;
//     gravaSelect.appendChild(opt);
//   });
// }}

// // Imagem de seta do select
// const selectWrapper = document.querySelector(".select-wrapper");

// gravaSelect.addEventListener("change", () => {
//   if (gravaSelect.selectedIndex > 0) {
//     selectWrapper.classList.add("selected");
//   } else {
//     selectWrapper.classList.remove("selected");
//   }
// });



// INPUTS
// const btn = document.getElementById("btnOrcar");

// // Botão futuramente adicionará o produto ao orçamento
// btn.addEventListener("click", () => {
//     alert("Produto adicionado ao orçamento (futuramente irá para outra página).");
//     // Aqui você pode salvar em localStorage ou enviar via backend depois
// });

// [input1, input2].forEach(input => {
//   input.addEventListener("keypress", function(e) {
//     if (e.key === "-" || e.key === "e") {
//       e.preventDefault();
//     }
//   });
// });

// const inputs = [document.getElementById("quantidade1"), document.getElementById("quantidade2")];

// inputs.forEach(input => {
//   input.addEventListener("input", () => {
//     if (input.value < 0) {
//       input.value = 0;
//     }
//   });
// });

