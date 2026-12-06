function syncHeaderOffset() {
    const header = document.querySelector('header');
    const mainEl = document.getElementById('main-content') || document.querySelector('main');
    if (!header || !mainEl) return;

    const headerHeight = Math.ceil(header.getBoundingClientRect().height);
    const neededPadding = headerHeight + 24;
    mainEl.style.paddingTop = `${neededPadding}px`;

    document.querySelectorAll('.tab-content').forEach((sec) => {
        sec.style.scrollMarginTop = `${headerHeight + 16}px`;
    });
}

function animateTabIn(section) {
    if (!section) return;
    section.classList.remove('tab-animate-in');
    void section.offsetWidth;
    section.classList.add('tab-animate-in');
}

function animateActiveNavBtn(btn) {
    if (!btn) return;
    btn.classList.remove('nav-animate-in');
    void btn.offsetWidth;
    btn.classList.add('nav-animate-in');
}

function init3dGridJetsBackground() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = document.getElementById('bg-grid-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let scrollOffset = 0;
    let lastTime = performance.now();
    let rafId = null;

    const JETS_COUNT = 5;
    const jets = [];

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createJet(randomX = false) {
        const depth = 0.25 + Math.random() * 0.75;
        const fromLeft = Math.random() > 0.25;
        const speed = (240 + Math.random() * 340) * (0.55 + depth * 0.85);
        const horizonY = height * 0.34;
        const y = horizonY + 24 + Math.pow(Math.random(), 1.25) * (height - horizonY - 40);

        return {
            x: randomX ? Math.random() * width : (fromLeft ? -120 : width + 120),
            y,
            dir: fromLeft ? 1 : -1,
            speed,
            depth,
            trail: []
        };
    }

    function initJets() {
        jets.length = 0;
        for (let i = 0; i < JETS_COUNT; i++) {
            jets.push(createJet(true));
        }
    }

    function drawPerspectiveGrid(dt) {
        scrollOffset = (scrollOffset + dt * 42) % 64;

        const horizonY = height * 0.34;
        const vanishX = width * 0.5;

        const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
        skyGrad.addColorStop(0, 'rgba(10, 10, 10, 0.92)');
        skyGrad.addColorStop(1, 'rgba(255, 106, 0, 0.04)');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, horizonY + 40);

        ctx.save();
        ctx.lineWidth = 1;

        const cols = 22;
        const spreadBottom = width * 1.35;
        const spreadTop = width * 0.16;

        for (let i = -cols; i <= cols; i++) {
            const t = i / cols;
            const xTop = vanishX + t * spreadTop;
            const xBot = vanishX + t * spreadBottom;
            const alpha = Math.max(0.03, 0.16 * (1 - Math.abs(t) * 0.65));

            ctx.strokeStyle = `rgba(255, 106, 0, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(xTop, horizonY);
            ctx.lineTo(xBot, height + 20);
            ctx.stroke();
        }

        const rows = 18;
        const phase = scrollOffset / 64;

        for (let r = 0; r < rows; r++) {
            const norm = (r + phase) / rows;
            const p = Math.pow(norm, 2.1);
            const y = horizonY + p * (height - horizonY + 20);
            if (y < horizonY || y > height + 20) continue;

            const halfSpan = (spreadTop * 0.5) + p * ((spreadBottom - spreadTop) * 0.5);
            const alpha = Math.min(0.22, 0.03 + p * 0.17);

            ctx.strokeStyle = `rgba(212, 212, 216, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(vanishX - halfSpan, y);
            ctx.lineTo(vanishX + halfSpan, y);
            ctx.stroke();
        }

        const vignette = ctx.createRadialGradient(
            vanishX,
            height * 0.55,
            Math.min(width, height) * 0.15,
            vanishX,
            height * 0.55,
            Math.max(width, height) * 0.78
        );
        vignette.addColorStop(0, 'rgba(10, 10, 10, 0)');
        vignette.addColorStop(1, 'rgba(10, 10, 10, 0.75)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, width, height);

        ctx.restore();
    }

    function drawJet(jet, dt) {
        jet.x += jet.dir * jet.speed * dt;

        const perspectiveScale = 0.45 + ((jet.y - height * 0.34) / Math.max(1, height * 0.66)) * 0.85;
        const scale = Math.max(0.35, Math.min(1.35, perspectiveScale * (0.75 + jet.depth * 0.35)));

        jet.trail.push({ x: jet.x, y: jet.y });
        if (jet.trail.length > 10) {
            jet.trail.shift();
        }

        if (jet.trail.length > 1) {
            ctx.save();
            for (let i = 1; i < jet.trail.length; i++) {
                const prev = jet.trail[i - 1];
                const curr = jet.trail[i];
                const ratio = i / jet.trail.length;
                ctx.strokeStyle = `rgba(255, 106, 0, ${(ratio * 0.28 * scale).toFixed(3)})`;
                ctx.lineWidth = Math.max(1, ratio * 3.5 * scale);
                ctx.beginPath();
                ctx.moveTo(prev.x, prev.y);
                ctx.lineTo(curr.x, curr.y);
                ctx.stroke();
            }
            ctx.restore();
        }

        ctx.save();
        ctx.translate(jet.x, jet.y);
        ctx.scale(jet.dir * scale, scale);

        ctx.fillStyle = 'rgba(244, 244, 245, 0.85)';
        ctx.strokeStyle = 'rgba(255, 106, 0, 0.7)';
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(4, -4);
        ctx.lineTo(-10, -15);
        ctx.lineTo(-14, -13);
        ctx.lineTo(-9, -4);
        ctx.lineTo(-19, -9);
        ctx.lineTo(-17, 0);
        ctx.lineTo(-19, 9);
        ctx.lineTo(-9, 4);
        ctx.lineTo(-14, 13);
        ctx.lineTo(-10, 15);
        ctx.lineTo(4, 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 140, 56, 0.95)';
        ctx.beginPath();
        ctx.arc(-19, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        if ((jet.dir === 1 && jet.x > width + 160) || (jet.dir === -1 && jet.x < -160)) {
            const replacement = createJet(false);
            jet.x = replacement.x;
            jet.y = replacement.y;
            jet.dir = replacement.dir;
            jet.speed = replacement.speed;
            jet.depth = replacement.depth;
            jet.trail = [];
        }
    }

    function frame(now) {
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        ctx.clearRect(0, 0, width, height);
        drawPerspectiveGrid(dt);

        for (let i = 0; i < jets.length; i++) {
            drawJet(jets[i], dt);
        }

        rafId = requestAnimationFrame(frame);
    }

    resize();
    initJets();
    window.addEventListener('resize', resize);

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = null;
        } else if (!rafId) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(frame);
        }
    });

    rafId = requestAnimationFrame(frame);
}