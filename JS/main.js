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

// document.addEventListener('DOMContentLoaded', function() {
//     // Configuração para todas as fileiras
//     const rows = [
//         'scrollProdutos1',
//         'scrollProdutos2',
//         'scrollProdutos3',
//         'scrollProdutos4',
//         'scrollProdutos5'
//     ];

//     rows.forEach(rowId => {
//         const container = document.getElementById(rowId);
//         if (!container) return;

//         // 1. Duplica os itens para criar o efeito infinito
//         const items = container.querySelectorAll('.box');
//         if (items.length < 6) { // Mínimo recomendado
//             console.warn(`Adicione mais itens na fileira ${rowId} para melhor efeito`);
//         }

//         // Clona os itens 3x para criar buffer suficiente
//         const originalContent = container.innerHTML;
//         container.innerHTML = originalContent + originalContent + originalContent;

//         // 2. Configura o scroll
//         let isScrolling = false;
//         const scrollAmount = items[0]?.offsetWidth * 4 || 220 * 4; // Fallback 220px

//         // 3. Função de scroll suave
//         function smoothScroll(target, behavior = 'smooth') {
//             isScrolling = true;
//             container.style.scrollBehavior = behavior;
//             container.scrollLeft = target;
            
//             setTimeout(() => {
//                 isScrolling = false;
//                 container.style.scrollBehavior = 'smooth';
//             }, 500);
//         }

//         // 4. Controles dos botões
//         document.querySelectorAll(`[data-target="${rowId}"]`).forEach(btn => {
//             btn.addEventListener('click', function() {
//                 if (isScrolling) return;
                
//                 const direction = this.classList.contains('left-btn') ? -1 : 1;
//                 const newPos = container.scrollLeft + (scrollAmount * direction);

//                 // Verifica limites
//                 if (newPos <= 0) {
//                     smoothScroll(container.scrollWidth / 3, 'auto');
//                 } else if (newPos >= container.scrollWidth - container.offsetWidth) {
//                     smoothScroll(container.scrollWidth / 3, 'auto');
//                 } else {
//                     smoothScroll(newPos);
//                 }
//             });
//         });

//         // 5. Posicionamento inicial
//         setTimeout(() => {
//             container.scrollLeft = items.length * items[0]?.offsetWidth || 660;
//         }, 100);
//     });
// });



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
        const scrollAmount = items[0]?.offsetWidth * 4 || 250 * 4; // Fallback 220px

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
            container.scrollLeft = items.length * items[0]?.offsetWidth || 600;
        }, 100);

        // 6. Drag-to-scroll (apenas até 1024px) com suporte a clique
        (function enableDrag() {
            const mq = window.matchMedia("(max-width: 1024px)");
            let isDown = false;
            let startX = 0;
            let startY = 0;
            let scrollLeftStart = 0;
            let isDragging = false;
            let isVerticalScroll = false;
            const DRAG_THRESHOLD = 5;
            const VERTICAL_THRESHOLD = 10;
            let startTime = 0;
            let lastMoveTime = 0;
            let velocityX = 0;
            let lastX = 0;
            let animationFrame = null;
            let dragPerformed = false;
            
            // NOVO: Flag para controlar se clique deve ser bloqueado
            let blockNextClick = false;

            // FATOR DE VELOCIDADE
            const SPEED_FACTOR = window.innerWidth <= 768 ? 0.8 : 1.8;
            const INERTIA_FACTOR = 15;

            // Configurar cursor para arrasto
            container.style.cursor = 'grab';

            // Função para scroll com inércia
            const applyInertia = () => {
                if (Math.abs(velocityX) < 0.8) return;
                
                const friction = 0.92;
                const minVelocity = 0.8;
                
                const inertiaScroll = () => {
                    if (Math.abs(velocityX) < minVelocity) return;
                    
                    container.scrollLeft -= velocityX;
                    velocityX *= friction;
                    
                    animationFrame = requestAnimationFrame(inertiaScroll);
                };
                
                animationFrame = requestAnimationFrame(inertiaScroll);
            };

            const handleDragStart = (clientX, clientY) => {
                if (animationFrame) {
                    cancelAnimationFrame(animationFrame);
                    animationFrame = null;
                }
                
                isDown = true;
                startX = clientX;
                startY = clientY;
                lastX = clientX;
                scrollLeftStart = container.scrollLeft;
                startTime = Date.now();
                lastMoveTime = Date.now();
                velocityX = 0;
                isDragging = false;
                isVerticalScroll = false;
                dragPerformed = false;
                blockNextClick = false; // Reseta flag
                
                container.style.cursor = 'grabbing';
                container.classList.add('dragging');
                container.style.touchAction = 'pan-y';
            };

            const handleDragMove = (clientX, clientY) => {
                if (!isDown) return;
                
                const currentTime = Date.now();
                const dx = clientX - lastX;
                const dy = clientY - startY;
                const dt = currentTime - lastMoveTime;
                
                // Detecção de scroll vertical
                if (!isDragging && !isVerticalScroll && Math.abs(dy) > VERTICAL_THRESHOLD) {
                    isVerticalScroll = true;
                    isDown = false;
                    container.style.cursor = 'grab';
                    container.classList.remove('dragging');
                    container.style.touchAction = '';
                    return;
                }
                
                // Calcula velocidade
                if (dt > 0 && !isVerticalScroll) {
                    const instantVelocity = (dx / dt) * INERTIA_FACTOR;
                    velocityX = velocityX * 0.7 + instantVelocity * 0.3;
                    
                    const maxVelocity = window.innerWidth <= 768 ? 40 : 30;
                    velocityX = Math.max(Math.min(velocityX, maxVelocity), -maxVelocity);
                }
                
                lastX = clientX;
                lastMoveTime = currentTime;
                
                // Verifica se é arrasto horizontal
                if (!isDragging && !isVerticalScroll && Math.abs(clientX - startX) > DRAG_THRESHOLD) {
                    isDragging = true;
                    dragPerformed = true;
                    container.style.touchAction = 'none';
                }
                
                // Aplica scroll horizontal
                if (isDragging) {
                    const totalDx = clientX - startX;
                    container.scrollLeft = scrollLeftStart - totalDx * SPEED_FACTOR;
                }
            };

            const handleDragEnd = (clientX, clientY) => {
                if (!isDown) return;
                
                const dx = clientX - startX;
                const dy = clientY - startY;
                const elapsedTime = Date.now() - startTime;
                
                // Verifica se foi um clique válido (NÃO arrastou)
                const wasClick = !dragPerformed && !isVerticalScroll && 
                                Math.abs(dx) < DRAG_THRESHOLD && 
                                Math.abs(dy) < VERTICAL_THRESHOLD && 
                                elapsedTime < 300;
                
                // Se foi um clique, permite que aconteça naturalmente
                // Se NÃO foi um clique (arrastou), bloqueia o próximo clique
                if (!wasClick) {
                    blockNextClick = true; // Marca para bloquear o próximo clique
                }
                
                isDown = false;
                container.style.cursor = 'grab';
                container.classList.remove('dragging');
                container.style.touchAction = '';
                
                // Aplica inércia se arrastou
                if (isDragging && Math.abs(velocityX) > 2) {
                    applyInertia();
                }
                
                isDragging = false;
                isVerticalScroll = false;
            };

            // NOVO: Bloqueio agressivo de cliques
            const blockClick = (e) => {
                if (blockNextClick) {
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation(); // Bloqueia todos os outros listeners
                    blockNextClick = false; // Reseta após bloquear
                }
            };

            // NOVO: Bloqueio no nível do documento para garantir
            const documentBlockClick = (e) => {
                if (blockNextClick) {
                    e.preventDefault();
                    e.stopPropagation();
                    e.stopImmediatePropagation();
                }
            };

            // EVENTOS TOUCH (mobile)
            container.addEventListener('touchstart', (e) => {
                if (!mq.matches) return;
                const touch = e.touches[0];
                handleDragStart(touch.clientX, touch.clientY);
            }, { passive: true });

            container.addEventListener('touchmove', (e) => {
                if (!mq.matches || !isDown) return;
                
                const touch = e.touches[0];
                
                if (isVerticalScroll) {
                    isDown = false;
                    container.classList.remove('dragging');
                    return;
                }
                
                if (isDragging) {
                    e.preventDefault();
                }
                
                handleDragMove(touch.clientX, touch.clientY);
            }, { passive: false });

            container.addEventListener('touchend', (e) => {
                if (!mq.matches || !isDown) return;
                const touch = e.changedTouches[0];
                handleDragEnd(touch.clientX, touch.clientY);
                
                // NOVO: Adiciona bloqueio temporário para mobile
                setTimeout(() => {
                    blockNextClick = false;
                }, 100);
            }, { passive: true });

            container.addEventListener('touchcancel', (e) => {
                if (!mq.matches || !isDown) return;
                isDown = false;
                container.style.cursor = 'grab';
                container.classList.remove('dragging');
                container.style.touchAction = '';
                isVerticalScroll = false;
                dragPerformed = false;
                blockNextClick = false;
            }, { passive: true });

            // EVENTOS MOUSE (PC)
            container.addEventListener('mousedown', (e) => {
                if (!mq.matches || e.button !== 0) return;
                handleDragStart(e.clientX, e.clientY);
                e.preventDefault();
            });

            document.addEventListener('mousemove', (e) => {
                if (!mq.matches || !isDown) return;
                
                if (isVerticalScroll) {
                    isDown = false;
                    container.classList.remove('dragging');
                    return;
                }
                
                handleDragMove(e.clientX, e.clientY);
                e.preventDefault();
            });

            document.addEventListener('mouseup', (e) => {
                if (!mq.matches || !isDown) return;
                handleDragEnd(e.clientX, e.clientY);
            });

            container.addEventListener('mouseleave', () => {
                if (isDown) {
                    isDown = false;
                    container.style.cursor = 'grab';
                    container.classList.remove('dragging');
                    container.style.touchAction = '';
                    isVerticalScroll = false;
                    dragPerformed = false;
                    blockNextClick = false;
                }
            });

            // NOVO: Bloqueio de cliques em múltiplos níveis
            container.addEventListener('click', blockClick, true); // Fase de captura
            container.addEventListener('click', blockClick, false); // Fase de bubbling
            
            // NOVO: Bloqueio no documento para pegar cliques que escapam
            document.addEventListener('click', documentBlockClick, true);
            
            // NOVO: Remove o bloqueio após um tempo
            setInterval(() => {
                blockNextClick = false;
            }, 500);

            // Reage a mudanças no tamanho da tela
            mq.addEventListener('change', (e) => {
                if (!e.matches && isDown) {
                    isDown = false;
                    container.style.cursor = 'grab';
                    container.classList.remove('dragging');
                    container.style.touchAction = '';
                    isVerticalScroll = false;
                    dragPerformed = false;
                    blockNextClick = false;
                }
            });

        })();

        // 7. Garantir que links funcionem corretamente
        container.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', (e) => {
                // Se estivermos arrastando, previne o clique
                if (container.classList.contains('dragging')) {
                    e.preventDefault();
                    e.stopPropagation();
                }
            });
        });

    });

    // Previne arraste padrão das imagens
    document.querySelectorAll('.img-container img').forEach(img => {
        img.addEventListener('dragstart', e => e.preventDefault());
    });

    // Remove a parte duplicada do código que estava causando conflito
    // (o código anterior de touchstart/touchend)
});