function ensureRoutesNavigationAndSection() {
    if (!document.getElementById('nav-routes')) {
        const navStatute = document.getElementById('nav-statute');
        const navFleet = document.getElementById('nav-fleet');
        const anchor = navStatute || navFleet;

        const btn = document.createElement('button');
        btn.id = 'nav-routes';
        btn.type = 'button';
        btn.textContent = 'Маршруты';
        btn.className = 'nav-btn px-3 py-2 text-vzp-textMuted hover:text-white border-b-2 border-transparent transition cursor-pointer';
        btn.addEventListener('click', () => switchTab('routes'));

        if (anchor && anchor.parentElement) {
            anchor.parentElement.insertBefore(btn, anchor);
        }
    }

    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu && !mobileMenu.querySelector('[data-mobile-tab="routes"]')) {
        const mBtn = document.createElement('button');
        mBtn.type = 'button';
        mBtn.setAttribute('data-mobile-tab', 'routes');
        mBtn.textContent = 'Маршруты';
        mBtn.className = 'block w-full text-left py-2 text-vzp-textMuted hover:text-white';
        mBtn.addEventListener('click', () => switchTab('routes'));
        mobileMenu.appendChild(mBtn);
    }

    if (!document.getElementById('tab-routes')) {
        const mainEl = document.getElementById('main-content') || document.querySelector('main') || document.body;

        const section = document.createElement('section');
        section.id = 'tab-routes';
        section.className = 'tab-content hidden space-y-6';
        section.innerHTML = `
            <div class="border-b border-[#222222] pb-4 space-y-1">
                <h2 id="routes-title" class="text-xl font-black text-white uppercase tracking-tight"></h2>
                <p id="routes-subtitle" class="text-xs text-vzp-textMuted font-mono"></p>
            </div>
            <div id="routes-body"></div>
        `;
        mainEl.appendChild(section);
    }
}

function openRouteLightbox(route) {
    let modal = document.getElementById('route-lightbox-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'route-lightbox-modal';
        modal.className = 'media-lightbox';
        modal.innerHTML = `
            <div class="gta-card max-w-6xl w-full rounded-lg border border-vzp-orange/50 p-4 sm:p-5 space-y-3 bg-[#101010]">
                <div class="flex items-center justify-between gap-4">
                    <div>
                        <div id="route-modal-code" class="text-xs font-mono font-bold text-vzp-orange uppercase"></div>
                        <h4 id="route-modal-title" class="text-sm sm:text-base font-bold text-white"></h4>
                    </div>
                    <button
                        type="button"
                        id="route-modal-close"
                        class="px-3 py-1.5 rounded bg-[#1d1d1d] hover:bg-[#2a2a2a] text-xs font-mono text-white border border-[#333333] cursor-pointer"
                    >
                        Закрыть
                    </button>
                </div>
                <div class="w-full aspect-video rounded overflow-hidden border border-[#242424] bg-[#080808]">
                    <img id="route-modal-img" src="" alt="" class="w-full h-full object-contain" />
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.id === 'route-modal-close') {
                modal.classList.remove('is-open');
            }
        });
    }

    document.getElementById('route-modal-code').textContent = route.code || '';
    document.getElementById('route-modal-title').textContent = route.title || '';
    const imgEl = document.getElementById('route-modal-img');
    imgEl.src = route.image || '';
    imgEl.alt = `${route.code || ''} — ${route.title || ''}`;

    modal.classList.add('is-open');
}

function renderRoutes(data) {
    ensureRoutesNavigationAndSection();

    const source = data && (Array.isArray(data.routes) || Array.isArray(data.tenCodes))
        ? data
        : DEFAULT_ROUTES_DATA;

    document.getElementById('routes-title').textContent = source.title || DEFAULT_ROUTES_DATA.title;
    document.getElementById('routes-subtitle').textContent = source.subtitle || DEFAULT_ROUTES_DATA.subtitle;

    const bodyEl = document.getElementById('routes-body');
    const routesList = Array.isArray(source.routes) ? source.routes : DEFAULT_ROUTES_DATA.routes;
    const tenCodes = Array.isArray(source.tenCodes) ? source.tenCodes : DEFAULT_ROUTES_DATA.tenCodes;
    const exampleText = source.example || DEFAULT_ROUTES_DATA.example;

    const routesCardsHtml = routesList.map((route, idx) => {
        const imgSrc = escapeHtml(route.image || '');
        const codeText = escapeHtml(route.code || '');
        const titleText = escapeHtml(route.title || '');
        const badgeText = escapeHtml(route.badge || '');
        const descText = escapeHtml(route.description || '');

        return `
            <article class="gta-card rounded-lg bracket-box bracket-box-inner overflow-hidden flex flex-col justify-between bg-[#121212]">
                <div class="p-4 sm:p-5 space-y-3">
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                        <div class="text-xs sm:text-sm font-mono text-white bg-[#0b0b0b] border border-[#262626] px-3 py-2 rounded w-full">
                            <span class="text-vzp-orange font-bold">${codeText}</span>
                            <span class="text-vzp-textMuted mx-1.5">&ndash;</span>
                            <span>${titleText}</span>
                        </div>
                    </div>

                    <div
                        class="relative w-full aspect-video rounded-lg overflow-hidden border border-[#242424] bg-[#090909] group cursor-pointer"
                        data-route-index="${idx}"
                    >
                        <img
                            src="${imgSrc}"
                            alt="${codeText} — ${titleText}"
                            loading="lazy"
                            class="w-full h-full object-cover transition duration-300 group-hover:scale-[1.015]"
                            onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
                        />
                        <div class="hidden absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0c0c0c] space-y-2">
                            <div class="text-xs font-mono font-bold text-vzp-orange uppercase">${codeText} (1920x1080)</div>
                            <div class="text-xs font-mono text-slate-300">${titleText}</div>
                            <div class="text-[11px] font-mono text-vzp-textMuted">Файл изображения: <span class="text-white">${imgSrc || 'не указан'}</span></div>
                        </div>
                        ${badgeText ? `
                            <div class="pointer-events-none absolute bottom-3 right-3 px-3 py-1.5 rounded bg-[#111318]/90 border border-vzp-orange/50 text-xs font-mono font-bold text-white flex items-center gap-2">
                                <i class="fa-solid fa-location-dot text-vzp-orange"></i>
                                <span>${badgeText}</span>
                            </div>
                        ` : ''}
                    </div>

                    ${descText ? `<p class="text-xs text-slate-300 font-sans leading-relaxed">${descText}</p>` : ''}
                </div>
            </article>
        `;
    }).join('');

    const tenCodesHtml = tenCodes.length ? `
        <div class="gta-card p-5 sm:p-6 rounded-lg bracket-box bracket-box-inner space-y-4">
            <h3 class="text-base sm:text-lg font-black text-white uppercase tracking-tight">
                Тен-коды для пилотов USAF
            </h3>
            <div class="rounded-lg bg-[#0a0c12] border border-[#202430] p-4 font-mono text-xs sm:text-sm space-y-1.5">
                ${tenCodes.map((tc) => `
                    <div class="flex flex-wrap gap-2">
                        <span class="text-vzp-orange font-bold">${escapeHtml(tc.code || '')}</span>
                        <span class="text-vzp-textMuted">-</span>
                        <span class="text-slate-200">${escapeHtml(tc.meaning || '')}</span>
                    </div>
                `).join('')}
            </div>
            ${exampleText ? `
                <div class="space-y-2">
                    <div class="text-sm font-bold text-white">Пример:</div>
                    <div class="rounded-lg bg-[#0a0c12] border border-[#202430] px-4 py-3 font-mono text-xs sm:text-sm text-slate-200">
                        ${escapeHtml(exampleText)}
                    </div>
                </div>
            ` : ''}
        </div>
    ` : '';

    bodyEl.innerHTML = `
        <div class="space-y-6">
            <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
                ${routesCardsHtml}
            </div>
            ${tenCodesHtml}
        </div>
    `;

    bodyEl.querySelectorAll('[data-route-index]').forEach((box) => {
        box.addEventListener('click', () => {
            const index = Number(box.getAttribute('data-route-index'));
            const item = routesList[index];
            if (item) openRouteLightbox(item);
        });
    });
}