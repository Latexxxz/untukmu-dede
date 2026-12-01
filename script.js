document.addEventListener('DOMContentLoaded', () => {
    const bgMusic = document.getElementById('bg-music');
    const musicHint = document.getElementById('music-hint');
    const startBtn = document.getElementById('start-btn');
    const screen1 = document.getElementById('screen-1');
    const screen2 = document.getElementById('screen-2');
    const cloudContainer = document.getElementById('cloud-container');

    const cakeTapArea = document.getElementById('cake-tap-area');
    const cakeSvg = document.getElementById('cake-svg');
    const instructionText = document.getElementById('instruction-text');
    const birthdayMessage = document.getElementById('birthday-message');
    const editorialCards = document.getElementById('editorial-cards');

    let musicStarted = false;
    let isTransitioning = false;
    let onScreen2 = false;
    let tapCount = 0;
    const maxTaps = 5;

    // 1. Putar lagu saat pengguna mengetuk di mana saja pertama kali
    function playAudioOnFirstTap() {
        if (!musicStarted) {
            bgMusic.play().then(() => {
                musicStarted = true;
                if (musicHint) musicHint.textContent = "🎵 Musik diputar";
            }).catch(() => {});
        }
    }

    document.body.addEventListener('click', playAudioOnFirstTap);
    document.body.addEventListener('touchstart', playAudioOnFirstTap, { passive: true });

    // 2. Klik tombol tengah -> Awan dari kanan & kiri menutup layar -> Pindah ke layar pinky
    startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        playAudioOnFirstTap();

        if (isTransitioning) return;
        isTransitioning = true;

        cloudContainer.classList.add('cover');

        setTimeout(() => {
            screen1.style.display = 'none';
            document.body.classList.add('pink-mode');
            screen2.classList.add('active');

            setTimeout(() => {
                cloudContainer.classList.remove('cover');
                onScreen2 = true;
            }, 300);
        }, 1250);
    });

    // 3. Ketuk di mana saja pada layar ke-2 -> Kue bergoyang 1x -> 5x ketuk meledak
    cakeTapArea.addEventListener('click', () => {
        if (!onScreen2 || tapCount >= maxTaps) return;

        tapCount++;

        cakeSvg.classList.remove('wobble-anim');
        void cakeSvg.getBoundingClientRect();

        if (tapCount < maxTaps) {
            cakeSvg.classList.add('wobble-anim');
            const sisa = maxTaps - tapCount;
            instructionText.textContent = `diketuk yaa maniss (${sisa}x lagi!)`;
        } else {
            // Ketukan ke-5: Meledak dan munculkan ucapan ke-17 + kartu bertingkat
            instructionText.style.display = 'none';
            cakeSvg.classList.add('explode-anim');
            createExplosionParticles();

            setTimeout(() => {
                cakeSvg.style.display = 'none';
                birthdayMessage.classList.remove('hidden');
                editorialCards.classList.remove('hidden-section');
                initScrollReveal();
            }, 420);
        }
    });

    // Partikel Ledakan
    function createExplosionParticles() {
        const colors = ['#ff5c8a', '#ffbe0b', '#e85a4f', '#8338ec', '#ff85a2'];
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;

        for (let i = 0; i < 48; i++) {
            const particle = document.createElement('div');
            particle.classList.add('confetti');
            particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            particle.style.left = centerX + 'px';
            particle.style.top = centerY + 'px';
            document.body.appendChild(particle);

            const angle = Math.random() * Math.PI * 2;
            const velocity = 80 + Math.random() * 190;
            const destX = Math.cos(angle) * velocity;
            const destY = Math.sin(angle) * velocity;

            particle.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${destX}px, ${destY}px) scale(0.3)`, opacity: 0 }
            ], {
                duration: 850 + Math.random() * 400,
                easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
                fill: 'forwards'
            });

            setTimeout(() => particle.remove(), 1300);
        }
    }

    // Animasi Scroll Reveal ala Video untuk Kartu di Bawah
    function initScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal');
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.getAttribute('data-delay') || 0;
                    setTimeout(() => {
                        entry.target.classList.add('visible');
                    }, Number(delay));
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealElements.forEach(el => observer.observe(el));
    }
});