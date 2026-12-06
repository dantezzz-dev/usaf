const actsState = {
    search: '',
    sectionFilter: 'ALL',
    collapsedSections: {}
};

function matchesActFilter(item, sectionTitle, query) {
    if (!query) return true;
    const haystack = [
        item.code,
        item.title,
        item.tag,
        item.note,
        sectionTitle
    ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

    return haystack.includes(query.toLowerCase());
}

function renderActs(data) {
    const titleEl = document.getElementById('acts-title');
    const subtitleEl = document.getElementById('acts-subtitle');
    const bodyEl = document.getElementById('acts-body');

    if (titleEl && data.title) titleEl.textContent = data.title;
    if (subtitleEl && data.subtitle) subtitleEl.textContent = data.subtitle;
    if (!bodyEl) return;

    const sections = Array.isArray(data.sections) ? data.sections : [];
    const query = actsState.search.trim();
    const activeSectionFilter = actsState.sectionFilter;

    if (!sections.length) {
        bodyEl.innerHTML = `
            <div class="gta-card p-8 rounded-lg bracket-box bracket-box-inner text-center text-xs font-mono text-vzp-textMuted">
                ${escapeHtml(data.description || 'Реестр нормативно-правовых актов пока пуст.')}
            </div>
        `;
        return;
    }

    const totalActsCount = sections.reduce(
        (sum, sec) => sum + (Array.isArray(sec.items) ? sec.items.length : 0),
        0
    );

    const filteredSections = sections
        .map((sec, idx) => {
            const secId = String(sec.id || idx);
            const secTitle = sec.title || `Раздел ${idx + 1}`;
            const rawItems = Array.isArray(sec.items) ? sec.items : [];

            if (activeSectionFilter !== 'ALL' && activeSectionFilter !== secId) {
                return null;
            }

            const sectionMatches = query
                ? String(secTitle).toLowerCase().includes(query.toLowerCase())
                : false;

            const items = rawItems.filter((item) =>
                sectionMatches || matchesActFilter(item, secTitle, query)
            );

            if (query && !sectionMatches && items.length === 0) {
                return null;
            }

            return {
                id: secId,
                title: secTitle,
                description: sec.description || '',
                items
            };
        })
        .filter(Boolean);

    const visibleActsCount = filteredSections.reduce((sum, sec) => sum + sec.items.length, 0);

    const filterButtonsHtml = [
        `
        <button
            type="button"
            data-acts-section="ALL"
            class="px-3 py-1.5 rounded text-xs font-mono uppercase transition cursor-pointer border ${
                activeSectionFilter === 'ALL'
                    ? 'bg-vzp-orange text-black font-bold border-vzp-orange'
                    : 'bg-[#0d0d0d] text-slate-300 border-[#262626] hover:border-vzp-orange/50'
            }"
        >
            Все (${totalActsCount})
        </button>
        `,
        ...sections.map((sec, idx) => {
            const secId = String(sec.id || idx);
            const secTitle = sec.title || `Раздел ${idx + 1}`;
            const count = Array.isArray(sec.items) ? sec.items.length : 0;
            const isActive = activeSectionFilter === secId;

            return `
                <button
                    type="button"
                    data-acts-section="${escapeHtml(secId)}"
                    class="px-3 py-1.5 rounded text-xs font-mono uppercase transition cursor-pointer border ${
                        isActive
                            ? 'bg-vzp-orange text-black font-bold border-vzp-orange'
                            : 'bg-[#0d0d0d] text-slate-300 border-[#262626] hover:border-vzp-orange/50'
                    }"
                >
                    ${escapeHtml(secTitle)} (${count})
                </button>
            `;
        })
    ].join('');

    let globalRowNumber = 0;

    const rowsHtml = filteredSections.length
        ? filteredSections
            .map((sec) => {
                const isCollapsed = Boolean(actsState.collapsedSections[sec.id]) && !query;
                const chevronClass = isCollapsed ? 'fa-chevron-right' : 'fa-chevron-down';

                const groupHeaderRow = `
                    <tr
                        class="bg-[#16120d] border-y border-[#2a2219] cursor-pointer hover:bg-[#1e1811] transition select-none"
                        data-toggle-section="${escapeHtml(sec.id)}"
                    >
                        <td colspan="3" class="py-3 px-4">
                            <div class="flex items-center justify-between gap-3 flex-wrap">
                                <div class="flex items-center gap-2.5">
                                    <i class="fa-solid ${chevronClass} text-vzp-orange text-xs w-3"></i>
                                    <span class="text-xs sm:text-sm font-mono font-bold text-vzp-orange uppercase tracking-wider">
                                        ${escapeHtml(sec.title)}
                                    </span>
                                    ${
                                        sec.description
                                            ? `<span class="hidden md:inline text-[11px] font-sans text-vzp-textMuted">&mdash; ${escapeHtml(sec.description)}</span>`
                                            : ''
                                    }
                                </div>
                                <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-[#0d0d0d] text-slate-300 border border-[#2c2c2c]">
                                    Документов: ${sec.items.length}
                                </span>
                            </div>
                        </td>
                    </tr>
                `;

                if (isCollapsed) {
                    return groupHeaderRow;
                }

                const childRows = sec.items.map((item) => {
                    globalRowNumber += 1;
                    const safeUrl = escapeHtml(item.url || '#');
                    const hasUrl = Boolean(item.url && item.url.trim() && item.url.trim() !== '#');

                    const titleCell = hasUrl
                        ? `
                            <a
                                href="${safeUrl}"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="group inline-flex items-center gap-2 text-white hover:text-vzp-orange font-sans font-semibold transition"
                            >
                                <span class="underline decoration-[#383838] group-hover:decoration-vzp-orange underline-offset-4">
                                    ${escapeHtml(item.title || '')}
                                </span>
                                <i class="fa-solid fa-arrow-up-right-from-square text-[11px] text-vzp-textMuted group-hover:text-vzp-orange shrink-0"></i>
                            </a>
                            ${
                                item.note
                                    ? `<div class="text-[11px] font-sans text-vzp-textMuted mt-0.5">${escapeHtml(item.note)}</div>`
                                    : ''
                            }
                        `
                        : `
                            <span class="text-slate-300 font-sans font-semibold">${escapeHtml(item.title || '')}</span>
                            <span class="ml-2 text-[10px] font-mono text-vzp-textMuted">[ссылка не указана]</span>
                        `;

                    return `
                        <tr class="hover:bg-[#161616] transition">
                            <td class="py-3 px-4 text-vzp-textMuted w-14">${globalRowNumber}</td>
                            <td class="py-3 px-4 w-44 align-middle">
                                ${
                                    item.code
                                        ? `<span class="inline-block whitespace-nowrap text-[11px] font-mono font-bold px-2.5 py-1 rounded bg-[#1d140d] text-vzp-orange border border-vzp-orange/40">${escapeHtml(item.code)}</span>`
                                        : `<span class="text-vzp-textMuted">&mdash;</span>`
                                }
                            </td>
                            <td class="py-3 px-4">
                                ${titleCell}
                            </td>
                        </tr>
                    `;
                }).join('');

                return groupHeaderRow + childRows;
            })
            .join('')
        : `
            <tr>
                <td colspan="3" class="py-10 px-4 text-center text-xs font-mono text-vzp-textMuted">
                    По вашему запросу нормативно-правовые акты не найдены.
                </td>
            </tr>
        `;

    bodyEl.innerHTML = `
        <div class="space-y-4">
            <div class="gta-card p-4 rounded-lg bracket-box bracket-box-inner space-y-3">
                <div class="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                    <div class="relative flex-grow">
                        <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-vzp-textMuted text-xs"></i>
                        <input
                            type="text"
                            id="acts-search-input"
                            value="${escapeHtml(actsState.search)}"
                            placeholder="Поиск по названию акта, аббревиатуре или категории..."
                            class="w-full bg-[#0d0d0d] border border-[#262626] focus:border-vzp-orange rounded px-9 py-2 text-xs text-white placeholder:text-vzp-textMuted outline-none"
                        />
                    </div>
                    <div class="text-[11px] font-mono text-vzp-textMuted shrink-0">
                        Показано: <span class="text-white font-bold">${visibleActsCount}</span> / ${totalActsCount}
                    </div>
                </div>

                <div class="flex items-center gap-2 flex-wrap pt-1">
                    ${filterButtonsHtml}
                </div>
            </div>

            <div class="gta-card rounded-lg bracket-box bracket-box-inner overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-xs font-mono">
                        <thead class="bg-[#161616] text-vzp-textMuted uppercase border-b border-[#222222]">
                            <tr>
                                <th class="py-3 px-4 w-14">#</th>
                                <th class="py-3 px-4 w-44 whitespace-nowrap">Код</th>
                                <th class="py-3 px-4">Наименование акта (переход на форум)</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-[#1f1f1f]">
                            ${rowsHtml}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    const searchInput = document.getElementById('acts-search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            actsState.search = e.target.value;
            renderActs(data);
            const nextInput = document.getElementById('acts-search-input');
            if (nextInput) {
                nextInput.focus();
                nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
            }
        });
    }

    bodyEl.querySelectorAll('[data-acts-section]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const nextSec = btn.getAttribute('data-acts-section');
            if (nextSec && nextSec !== actsState.sectionFilter) {
                actsState.sectionFilter = nextSec;
                renderActs(data);
            }
        });
    });

    bodyEl.querySelectorAll('[data-toggle-section]').forEach((row) => {
        row.addEventListener('click', () => {
            const secId = row.getAttribute('data-toggle-section');
            if (!secId) return;
            actsState.collapsedSections[secId] = !actsState.collapsedSections[secId];
            renderActs(data);
        });
    });
}