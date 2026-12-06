let inspectedAircraftId = null;
let fleetEscBound = false;

function getAircraftUniqueId(item, index = 0) {
    return String(item.id ?? `${item.spot || 'unit'}-${item.name || 'aircraft'}-${index}`);
}

function getAircraftImageSrc(item) {
    return item.image || item.photo || item.img || '';
}

function findAircraftByMarkerNum(num, aircraft = []) {
    const targetNum = String(num || '').trim();
    if (!targetNum) return null;

    const index = aircraft.findIndex((item) => {
        const spotStr = String(item.spot || '');
        const codeStr = String(item.code || '');
        const numStr = String(item.number || item.num || '');
        return (
            numStr === targetNum ||
            codeStr === targetNum ||
            new RegExp(`(?:№|#)?\\s*${targetNum}\\b`, 'i').test(spotStr)
        );
    });

    if (index === -1) return null;
    return { item: aircraft[index], index };
}

function closeAircraftFullscreen(data) {
    inspectedAircraftId = null;
    renderFleet(data);
}

function openAircraftFullscreen(entry, data) {
    if (!entry || !entry.item) return;
    inspectedAircraftId = getAircraftUniqueId(entry.item, entry.index);
    renderFleet(data);
}

function renderFleetFullscreenView(item, data) {
    const imgSrc = getAircraftImageSrc(item);
    const categoryText = [item.type, item.sector].filter(Boolean).join(' • ');
    const tagText = item.tag ? `[${escapeHtml(item.tag)}]` : '';

    return `
        <div id="fleet-fullscreen-modal" class="fixed inset-0 z-50 bg-[#070707]/95 backdrop-blur-sm overflow-y-auto p-4 sm:p-8 flex items-center justify-center">
            <div class="w-full max-w-5xl bg-[#0e0e0e] border border-[#262626] rounded-lg bracket-box bracket-box-inner p-6 sm:p-8 space-y-6">
                <div class="flex items-center justify-between gap-4 border-b border-[#202020] pb-4">
                    <div class="text-xs font-mono uppercase tracking-wider text-vzp-orange font-bold">
                        <i class="fa-solid fa-jet-fighter mr-2"></i>Карточка техники
                    </div>
                    <button
                        type="button"
                        id="close-fleet-fullscreen"
                        class="inline-flex items-center gap-2 px-3.5 py-2 rounded text-xs font-mono uppercase bg-[#181818] hover:bg-vzp-orange text-slate-200 hover:text-black border border-[#2e2e2e] hover:border-vzp-orange font-bold transition cursor-pointer"
                    >
                        <i class="fa-solid fa-arrow-left"></i>
                        <span>На карту (Esc)</span>
                    </button>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div class="lg:col-span-6 rounded-lg overflow-hidden border border-[#242424] bg-[#080808] aspect-video flex items-center justify-center">
                        ${
                            imgSrc
                                ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.name || '')}" class="w-full h-full object-cover" />`
                                : `
                                    <div class="p-6 text-center space-y-2 font-mono">
                                        <i class="fa-solid fa-image text-2xl text-vzp-textMuted"></i>
                                        <div class="text-xs text-vzp-textMuted">Изображение не задано в JSON (поле <span class="text-white">image</span>)</div>
                                    </div>
                                `
                        }
                    </div>

                    <div class="lg:col-span-6 bg-[#111111] border border-[#222222] rounded-lg p-6 flex flex-col justify-between space-y-6">
                        <div class="space-y-3">
                            <div class="flex items-center justify-between gap-3">
                                <span class="text-xs font-mono uppercase tracking-wider text-vzp-textMuted">
                                    ${escapeHtml(categoryText)}
                                </span>
                                ${
                                    tagText
                                        ? `<span class="text-xs font-mono font-bold px-2.5 py-1 rounded bg-[#1d140d] text-vzp-orange border border-vzp-orange/40">${tagText}</span>`
                                        : ''
                                }
                            </div>
                            <h2 class="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                                ${escapeHtml(item.name || '')}
                            </h2>
                            ${
                                item.description
                                    ? `<p class="text-xs text-slate-300 leading-relaxed font-sans">${escapeHtml(item.description)}</p>`
                                    : ''
                            }
                        </div>

                        <div class="pt-4 border-t border-[#222222] font-mono text-xs sm:text-sm space-y-3">
                            <div class="flex items-center justify-between gap-4">
                                <span class="text-vzp-textMuted">Авиаместо:</span>
                                <span class="text-white font-bold">${escapeHtml(item.spot || '—')}</span>
                            </div>
                            <div class="flex items-center justify-between gap-4">
                                <span class="text-vzp-textMuted">Вместимость:</span>
                                <span class="text-white font-bold">${escapeHtml(item.capacity ?? '—')}</span>
                            </div>
                            ${
                                item.role
                                    ? `
                                        <div class="flex items-center justify-between gap-4">
                                            <span class="text-vzp-textMuted">Назначение:</span>
                                            <span class="text-white font-bold">${escapeHtml(item.role)}</span>
                                        </div>
                                    `
                                    : ''
                            }
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderStaticAirfieldSvg(mapData = {}) {
    const roadTitle = escapeHtml(mapData.road || 'РУЛЁЖНАЯ / ПОДЪЕЗДНАЯ ПОЛОСА');
    const noteText = escapeHtml(mapData.note || '');

    return `
        <div class="space-y-3">
            <div class="w-full overflow-x-auto rounded-lg border border-[#242424] bg-[#0b0b0b] p-3">
                <svg id="airfield-svg" viewBox="0 0 1120 460" class="w-full min-w-[780px] h-auto select-none font-mono" role="img" aria-label="Схема аэродрома и стоянок">
                    <path class="road-fill" d="
                        M 24 440
                        L 24 52
                        Q 24 20 56 20
                        L 896 20
                        Q 928 20 928 52
                        L 928 440
                        L 884 440
                        L 884 308
                        L 68 308
                        L 68 440
                        Z
                        M 68 64
                        L 68 264
                        L 884 264
                        L 884 64
                        Z
                    " />

                    <path class="road-fill" d="M 446 440 Q 618 415 654 308 L 702 308 Q 664 432 536 440 Z" />

                    <text x="145" y="42" class="road-label">A</text>
                    <text x="480" y="42" class="road-label">A</text>
                    <text x="755" y="42" class="road-label">A</text>

                    <text x="46" y="135" class="road-label">B</text>
                    <text x="46" y="325" class="road-label">B</text>

                    <text x="906" y="110" class="road-label">C</text>
                    <text x="906" y="325" class="road-label">C</text>

                    <text x="130" y="286" class="road-label">D</text>
                    <text x="475" y="286" class="road-label">D</text>
                    <text x="755" y="286" class="road-label">D</text>

                    <text x="642" y="362" class="road-label">D1</text>
                    <text x="582" y="424" class="road-label">D1</text>
                    <text x="475" y="332" class="road-caption">${roadTitle}</text>

                    <g>
                        <rect x="86" y="84" width="142" height="162" class="sector-box" />
                        <text x="96" y="106" class="sector-title">ВП/S1</text>
                    </g>

                    <g>
                        <rect x="244" y="84" width="142" height="162" class="sector-box" />
                        <text x="254" y="106" class="sector-title">S2</text>
                    </g>

                    <g>
                        <rect x="402" y="84" width="142" height="162" class="sector-active" />
                        <text x="412" y="106" class="sector-title-active">S3</text>

                        <g class="marker-group cursor-pointer" data-spot="25" role="button" tabindex="0" aria-label="Борт 25">
                            <polygon points="442,135 456,168 442,158 428,168" transform="rotate(-22 442 152)" class="marker-dark" />
                            <text x="421" y="166" class="marker-num" transform="rotate(65 421 166)">25</text>
                        </g>

                        <g class="marker-group cursor-pointer" data-spot="24" role="button" tabindex="0" aria-label="Борт 24">
                            <polygon points="504,135 518,168 504,158 490,168" transform="rotate(22 504 152)" class="marker-dark" />
                            <text x="484" y="156" class="marker-num" transform="rotate(65 484 156)">24</text>
                        </g>

                        <g class="marker-group cursor-pointer" data-spot="34" role="button" tabindex="0" aria-label="Борт 34">
                            <polygon points="473,190 487,223 473,213 459,223" class="marker-dark" />
                            <text x="487" y="205" class="marker-num" transform="rotate(65 487 205)">34</text>
                        </g>
                    </g>

                    <g>
                        <rect x="560" y="84" width="142" height="162" class="sector-active" />
                        <text x="570" y="106" class="sector-title-active">S4</text>

                        <g class="marker-group cursor-pointer" data-spot="23" role="button" tabindex="0" aria-label="Борт 23">
                            <polygon points="632,145 646,178 632,168 618,178" transform="rotate(14 632 162)" class="marker-dark" />
                            <text x="612" y="166" class="marker-num" transform="rotate(65 612 166)">23</text>
                        </g>
                    </g>

                    <g>
                        <rect x="718" y="84" width="142" height="162" class="sector-box" />
                        <text x="728" y="106" class="sector-title">S5</text>
                    </g>

                    <g>
                        <rect x="954" y="64" width="142" height="224" class="hangar-box" />
                        <text x="966" y="86" class="hangar-title">АНГАР</text>
                        <text x="966" y="104" class="hangar-title">0101</text>

                        <g class="marker-group cursor-pointer" data-spot="35" role="button" tabindex="0" aria-label="Борт 35">
                            <polygon points="1028,125 1042,158 1028,148 1014,158" transform="rotate(-62 1028 142)" class="marker-light" />
                            <text x="1008" y="156" class="marker-num" transform="rotate(42 1008 156)">35</text>
                        </g>

                        <g class="marker-group cursor-pointer" data-spot="36" role="button" tabindex="0" aria-label="Борт 36">
                            <polygon points="1028,215 1042,248 1028,238 1014,248" transform="rotate(-62 1028 232)" class="marker-light" />
                            <text x="1008" y="246" class="marker-num" transform="rotate(42 1008 246)">36</text>
                        </g>
                    </g>

                    <rect x="942" y="308" width="166" height="36" fill="#070707" stroke="#27272a" stroke-width="2" />

                    <g>
                        <rect x="942" y="362" width="166" height="78" class="sector-active" />
                        <text x="948" y="378" class="sector-title-active" style="font-size: 13px;">S6</text>

                        <g class="marker-group cursor-pointer" data-spot="49" role="button" tabindex="0" aria-label="Борт 49">
                            <polygon points="972,395 981,420 972,413 963,420" class="marker-dark" />
                            <text x="964" y="425" class="marker-num" style="font-size: 10px;" transform="rotate(55 964 425)">49</text>
                        </g>

                        <g class="marker-group cursor-pointer" data-spot="50" role="button" tabindex="0" aria-label="Борт 50">
                            <polygon points="1008,395 1017,420 1008,413 999,420" class="marker-dark" />
                            <text x="1000" y="425" class="marker-num" style="font-size: 10px;" transform="rotate(55 1000 425)">50</text>
                        </g>

                        <g class="marker-group cursor-pointer" data-spot="48" role="button" tabindex="0" aria-label="Борт 48">
                            <polygon points="1064,386 1077,422 1064,412 1051,422" class="marker-dark" />
                            <text x="1053" y="427" class="marker-num" style="font-size: 11px;" transform="rotate(55 1053 427)">48</text>
                        </g>
                    </g>

                    <line x1="392" y1="308" x2="392" y2="344" stroke="#52525b" stroke-width="3" />
                    <g>
                        <rect x="362" y="352" width="60" height="60" class="sector-active" />
                        <g class="marker-group cursor-pointer" data-spot="47" role="button" tabindex="0" aria-label="Борт 47">
                            <polygon points="392,366 404,395 392,387 380,395" transform="rotate(14 392 381)" class="marker-dark" />
                            <text x="374" y="388" class="marker-num" transform="rotate(65 374 388)">47</text>
                        </g>
                        <text x="392" y="430" class="g-label">G6</text>
                    </g>

                    <line x1="726" y1="308" x2="726" y2="344" stroke="#52525b" stroke-width="3" />
                    <g>
                        <rect x="696" y="352" width="60" height="60" class="sector-box" />
                        <text x="726" y="430" class="g-label">G7</text>
                    </g>
                </svg>
            </div>
            <div class="text-xs font-mono text-vzp-textMuted">
                Нажмите на стрелочку борта на схеме, чтобы открыть карточку техники во весь экран.
            </div>
            ${noteText ? `<p class="text-[11px] font-mono text-vzp-textMuted">${noteText}</p>` : ''}
        </div>
    `;
}

function bindAirfieldMarkers(data, aircraft = []) {
    const svg = document.getElementById('airfield-svg');
    if (svg) {
        svg.querySelectorAll('.marker-group[data-spot]').forEach((marker) => {
            const triggerOpen = (e) => {
                e.stopPropagation();
                const code = marker.getAttribute('data-spot');
                const found = findAircraftByMarkerNum(code, aircraft);
                if (found) {
                    openAircraftFullscreen(found, data);
                } else if (code) {
                    openAircraftFullscreen({
                        item: {
                            id: `spot-${code}`,
                            name: `Борт №${code}`,
                            type: 'ТЕХНИКА',
                            sector: 'СХЕМА АЭРОДРОМА',
                            tag: code,
                            spot: `№${code}`,
                            capacity: '—'
                        },
                        index: 0
                    }, data);
                }
            };

            marker.addEventListener('click', triggerOpen);
            marker.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    triggerOpen(e);
                }
            });
        });
    }

    const closeBtn = document.getElementById('close-fleet-fullscreen');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => closeAircraftFullscreen(data));
    }

    const modal = document.getElementById('fleet-fullscreen-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeAircraftFullscreen(data);
            }
        });
    }

    if (!fleetEscBound) {
        fleetEscBound = true;
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && inspectedAircraftId !== null) {
                const currentData = state.data?.fleet || data;
                closeAircraftFullscreen(currentData);
            }
        });
    }
}

function renderFleet(data) {
    document.getElementById('fleet-title').textContent = data.title || '';
    document.getElementById('fleet-subtitle').textContent = data.subtitle || '';

    const mapData = data.map || {};
    const aircraft = Array.isArray(data.aircraft) ? data.aircraft : [];

    document.getElementById('map-title').innerHTML = `<i class="fa-solid fa-map-location-dot text-vzp-orange mr-2"></i> ${escapeHtml(mapData.title || '')}`;
    document.getElementById('map-note').textContent = '';
    document.getElementById('airfield-map').innerHTML = renderStaticAirfieldSvg(mapData);

    const gridEl = document.getElementById('fleet-grid');
    if (gridEl) {
        gridEl.innerHTML = '';
        gridEl.classList.add('hidden');
    }

    let modalHost = document.getElementById('fleet-fullscreen-host');
    if (!modalHost) {
        modalHost = document.createElement('div');
        modalHost.id = 'fleet-fullscreen-host';
        document.body.appendChild(modalHost);
    }

    if (inspectedAircraftId !== null) {
        const match = aircraft
            .map((item, index) => ({ item, index }))
            .find(({ item, index }) => getAircraftUniqueId(item, index) === inspectedAircraftId);

        modalHost.innerHTML = match ? renderFleetFullscreenView(match.item, data) : '';
    } else {
        modalHost.innerHTML = '';
    }

    bindAirfieldMarkers(data, aircraft);
}