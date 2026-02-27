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