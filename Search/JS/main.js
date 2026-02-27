// BARRA LATERAL
const sidebar = document.querySelector('.navbar'); 
const closeButton = document.getElementById('close-btn');
const openButton = document.getElementById('all');
const overlay = document.querySelector('.overlay');

function getSidebarWidth() {
    return sidebar.getBoundingClientRect().width;
}

function openSidebar() {
    sidebar.style.left = '0';
    closeButton.style.display = 'block';

    const sidebarWidth = getSidebarWidth();

    setTimeout(() => {
        closeButton.style.transform = 'translateX(20px)';
        closeButton.style.left = `${sidebarWidth}px`;
        closeButton.style.opacity = '1';
    }, 10);

    overlay.style.display = 'block';
    setTimeout(() => {
        overlay.style.opacity = '1';
    }, 10);
}

function closeSidebar() {
    sidebar.style.left = `-${getSidebarWidth()}px`;
    closeButton.style.left = '-20px';
    closeButton.style.transform = 'translateX(0)';
    closeButton.style.opacity = '0';

    setTimeout(() => {
        closeButton.style.display = 'none';
    }, 300);

    overlay.style.opacity = '0';
    setTimeout(() => {
        overlay.style.display = 'none';
    }, 300);
}

openButton.addEventListener('click', openSidebar);
closeButton.addEventListener('click', closeSidebar);
overlay.addEventListener('click', closeSidebar);



// CARROSSEL
let currentIndex = 0;
  const slides = document.querySelectorAll(".slider");
  const totalSlides = slides.length;

  setInterval(() => {
    currentIndex = (currentIndex + 1) % totalSlides;
    const offset = currentIndex * 100;
    document.querySelector(".container-images").style.transform = `translateX(-${offset}%)`;
  }, 5000); // troca a cada 5 segundos


  
// CARROSSEL HORIZONTAL

// const container = document.getElementById("scrollProdutos");

document.addEventListener('DOMContentLoaded', function() {
    // Configuração para todas as fileiras
    const rows = [
        'scrollProdutos1',
        'scrollProdutos2',
        'scrollProdutos3',
        'scrollProdutos4',
        'scrollProdutos5'
    ];

    rows.forEach(rowId => {
        const container = document.getElementById(rowId);
        if (!container) return;

        // 1. Duplica os itens para criar o efeito infinito
        const items = container.querySelectorAll('.box');
        if (items.length < 6) { // Mínimo recomendado
            console.warn(`Adicione mais itens na fileira ${rowId} para melhor efeito`);
        }

        // Clona os itens 3x para criar buffer suficiente
        const originalContent = container.innerHTML;
        container.innerHTML = originalContent + originalContent + originalContent;

        // 2. Configura o scroll
        let isScrolling = false;
        const scrollAmount = items[0]?.offsetWidth * 4 || 220 * 4; // Fallback 220px

        // 3. Função de scroll suave
        function smoothScroll(target, behavior = 'smooth') {
            isScrolling = true;
            container.style.scrollBehavior = behavior;
            container.scrollLeft = target;
            
            setTimeout(() => {
                isScrolling = false;
                container.style.scrollBehavior = 'smooth';
            }, 500);
        }

        // 4. Controles dos botões
        document.querySelectorAll(`[data-target="${rowId}"]`).forEach(btn => {
            btn.addEventListener('click', function() {
                if (isScrolling) return;
                
                const direction = this.classList.contains('left-btn') ? -1 : 1;
                const newPos = container.scrollLeft + (scrollAmount * direction);

                // Verifica limites
                if (newPos <= 0) {
                    smoothScroll(container.scrollWidth / 3, 'auto');
                } else if (newPos >= container.scrollWidth - container.offsetWidth) {
                    smoothScroll(container.scrollWidth / 3, 'auto');
                } else {
                    smoothScroll(newPos);
                }
            });
        });

        // 5. Posicionamento inicial
        setTimeout(() => {
            container.scrollLeft = items.length * items[0]?.offsetWidth || 660;
        }, 100);
    });
});

// Melhorar a experiência mobile
document.querySelectorAll('.scroll-products').forEach(container => {
  let startX;
  container.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
  }, { passive: true });
  
  container.addEventListener('touchend', (e) => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { // Limite de 50px para considerar como swipe
      container.scrollBy({ left: diff > 0 ? 300 : -300, behavior: 'smooth' });
    }
  }, { passive: true });
});