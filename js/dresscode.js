function ensureDresscodeContainer() {
    let section = document.getElementById('dresscode-section');
    if (section) return section;

    const tasksGrid = document.getElementById('tasks-grid');
    if (!tasksGrid || !tasksGrid.parentElement) return null;

    section = document.createElement('div');
    section.id = 'dresscode-section';
    section.className = 'mt-8 space-y-4';
    tasksGrid.parentElement.insertBefore(section, tasksGrid.nextSibling);
    return section;
}

function openDresscodeLightbox(src, title) {
    let modal = document.getElementById('dresscode-lightbox-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'dresscode-lightbox-modal';
        modal.className = 'media-lightbox';
        modal.innerHTML = `
            <div class="gta-card max-w-3xl w-full rounded-lg border border-vzp-orange/50 p-4 sm:p-5 space-y-3 bg-[#101010]">
                <div class="flex items-center justify-between gap-4">
                    <h4 id="dresscode-modal-title" class="text-sm sm:text-base font-bold text-white uppercase"></h4>
                    <button
                        type="button"
                        id="dresscode-modal-close"
                        class="px-3 py-1.5 rounded bg-[#1d1d1d] hover:bg-[#2a2a2a] text-xs font-mono text-white border border-[#333333] cursor-pointer"
                    >
                        Закрыть
                    </button>
                </div>
                <div class="w-full max-h-[78vh] rounded overflow-hidden border border-[#242424] bg-[#0b0b0b] flex items-center justify-center p-3">
                    <img id="dresscode-modal-img" src="" alt="" class="max-h-[72vh] w-auto object-contain" />
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target.id === 'dresscode-modal-close') {
                modal.classList.remove('is-open');
            }
        });
    }

    document.getElementById('dresscode-modal-title').textContent = title || '';
    const imgEl = document.getElementById('dresscode-modal-img');
    imgEl.src = src || '';
    imgEl.alt = title || '';

    modal.classList.add('is-open');
}

function renderDresscodeSection(data) {
    const container = ensureDresscodeContainer();
    if (!container) return;

    const dcData = data.dresscode || DEFAULT_DRESSCODE_DATA;
    const variants = dcData.variants || DEFAULT_DRESSCODE_DATA.variants;
    const activeVariant = variants[state.dresscodeGender] || variants.male;
    const itemsList = Array.isArray(activeVariant.items) ? activeVariant.items : [];
    const imgSrc = activeVariant.image || DEFAULT_DRESSCODE_IMAGES[state.dresscodeGender] || DEFAULT_DRESSCODE_IMAGES.male;
    const labelText = activeVariant.label || 'Комплект формы';

    container.innerHTML = `
        <div class="gta-card p-6 rounded-lg bracket-box bracket-box-inner space-y-5">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#222222] pb-4">
                <div>
                    <div class="text-[11px] font-mono text-vzp-orange font-bold uppercase tracking-wider mb-1">
                        <i class="fa-solid fa-shirt mr-1.5"></i> ВИЗУАЛИЗАЦИЯ ЭКИПИРОВКИ
                    </div>
                    <h3 class="text-lg font-black text-white uppercase tracking-tight">
                        ${escapeHtml(dcData.heading || DEFAULT_DRESSCODE_DATA.heading)}
                    </h3>
                    <p class="text-xs text-vzp-textSecondary font-mono mt-0.5">
                        ${escapeHtml(dcData.subtitle || DEFAULT_DRESSCODE_DATA.subtitle)}
                    </p>
                </div>

                <div class="flex items-center gap-2 flex-wrap">
                    <button
                        type="button"
                        data-dc-gender="male"
                        class="px-3 py-1.5 rounded text-xs font-mono uppercase transition cursor-pointer border ${
                            state.dresscodeGender === 'male'
                                ? 'bg-vzp-orange text-black font-bold border-vzp-orange'
                                : 'bg-[#121212] text-slate-300 border-[#2a2a2a] hover:border-vzp-orange/50'
                        }"
                    >
                        Мужской
                    </button>
                    <button
                        type="button"
                        data-dc-gender="female"
                        class="px-3 py-1.5 rounded text-xs font-mono uppercase transition cursor-pointer border ${
                            state.dresscodeGender === 'female'
                                ? 'bg-vzp-orange text-black font-bold border-vzp-orange'
                                : 'bg-[#121212] text-slate-300 border-[#2a2a2a] hover:border-vzp-orange/50'
                        }"
                    >
                        Женский
                    </button>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div class="lg:col-span-5">
                    <div
                        id="dresscode-image-box"
                        class="relative h-[380px] rounded-lg border border-[#242424] bg-[#0b0b0b] overflow-hidden flex items-center justify-center p-3 cursor-pointer group"
                    >
                        <img
                            src="${escapeHtml(imgSrc)}"
                            alt="${escapeHtml(labelText)}"
                            loading="lazy"
                            class="max-h-full w-full object-contain transition duration-300 group-hover:scale-[1.02]"
                            onerror="this.classList.add('hidden'); this.nextElementSibling.classList.remove('hidden');"
                        />
                        <div class="hidden text-center space-y-1.5 p-4">
                            <div class="text-xs font-mono font-bold text-vzp-orange uppercase">Изображение не найдено</div>
                            <div class="text-[11px] font-mono text-vzp-textMuted">${escapeHtml(imgSrc)}</div>
                        </div>
                        <div class="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[10px] font-mono text-vzp-textMuted">
                            <span>КЛИК ДЛЯ ПРОСМОТРА</span>
                            <span class="text-vzp-orange truncate">${escapeHtml(labelText)}</span>
                        </div>
                    </div>
                </div>

                <div class="lg:col-span-7 space-y-4">
                    <div class="p-4 rounded-lg bg-[#111111] border border-[#222222] space-y-2">
                        <div class="text-xs font-mono font-bold text-vzp-orange uppercase">
                            ${escapeHtml(labelText)}
                        </div>
                        <p class="text-xs text-slate-300 font-sans leading-relaxed">
                            ${escapeHtml(activeVariant.summary || '')}
                        </p>
                    </div>

                    <div class="space-y-2">
                        <div class="text-[11px] font-mono uppercase text-vzp-textMuted font-bold">
                            Состав комплекта на примере
                        </div>
                        <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            ${itemsList.map((entry) => `
                                <li class="p-3 rounded bg-[#0d0d0d] border border-[#222222] text-xs text-slate-200 font-sans flex items-start gap-2">
                                    <span class="text-vzp-orange font-mono font-bold mt-0.5">&bull;</span>
                                    <span>${escapeHtml(entry)}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    `;

    container.querySelectorAll('[data-dc-gender]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const nextGender = btn.getAttribute('data-dc-gender');
            if (nextGender && nextGender !== state.dresscodeGender) {
                state.dresscodeGender = nextGender;
                renderDresscodeSection(data);
            }
        });
    });

    const imgBox = document.getElementById('dresscode-image-box');
    if (imgBox) {
        imgBox.addEventListener('click', () => {
            openDresscodeLightbox(imgSrc, labelText);
        });
    }
}