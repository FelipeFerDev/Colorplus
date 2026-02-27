//HEADER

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