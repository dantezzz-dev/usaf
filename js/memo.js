const memoState = {
    search: '',
    categoryFilter: 'ALL'
};

function setMemoWideMode(enabled) {
    const targets = [
        document.querySelector('main'),
        document.getElementById('memo-section'),
        document.getElementById('memo-body')?.closest('section')
    ].filter(Boolean);

    targets.forEach((el) => {
        el.classList.toggle('memo-wide-mode', Boolean(enabled));
    });
}

function resolveJurisdictionBadge(item) {
    const raw = String(
        item.jurisdiction || item.level || item.scope || item.note || ''
    ).toUpperCase();

    if (/\bF\b|ФЕД|FEDERAL/.test(raw)) {
        return { code: 'F', title: 'Федеральная' };
    }
    if (/\bR\b|РЕГ|REGIONAL/.test(raw)) {
        return { code: 'R', title: 'Региональная' };
    }
    return null;
}

function convertDurationToOoc(text) {
    const str = String(text || '').trim();
    if (!str) return null;

    const yearsMatch = str.match(/(?:от\s*)?(\d+)\s*(?:до\s*(\d+)\s*)?(?:лет|год)/i);
    if (yearsMatch) {
        const minY = Number(yearsMatch[1]);
        const maxY = yearsMatch[2] ? Number(yearsMatch[2]) : null;
        const minOoc = minY * 5;
        const oocText = maxY ? `${minOoc}–${maxY * 5} мин OOC` : `${minOoc} мин OOC`;
        return `${str} / ${oocText}`;
    }

    const daysMatch = str.match(/(?:от\s*)?(\d+)\s*(?:до\s*(\d+)\s*)?(?:суток|сутки)/i);
    if (daysMatch) {
        const minD = Number(daysMatch[1]);
        const maxD = daysMatch[2] ? Number(daysMatch[2]) : null;
        const minOoc = minD * 1;
        const oocText = maxD ? `${minOoc}–${maxD * 1} мин OOC` : `${minOoc} мин OOC`;
        return `${str} / ${oocText}`;
    }

    return null;
}

function formatPenaltyCell(item) {
    const rawPenalty = String(item.penalty || '').trim();
    const rawNote = String(item.note || '').trim();

    const penaltyOoc = convertDurationToOoc(rawPenalty);
    if (penaltyOoc) return penaltyOoc;

    const noteOoc = convertDurationToOoc(rawNote);
    if (noteOoc && !/суток|лет|год/i.test(rawPenalty)) {
        return rawPenalty ? `${rawPenalty} • ${noteOoc}` : noteOoc;
    }

    return rawPenalty || '—';
}

function renderMemo(data) {
    const titleEl = document.getElementById('memo-title');
    const subtitleEl = document.getElementById('memo-subtitle');
    const bodyEl = document.getElementById('memo-body');

    setMemoWideMode(true);

    if (titleEl && data.title) titleEl.textContent = data.title;
    if (subtitleEl && data.subtitle) subtitleEl.textContent = data.subtitle;
    if (!bodyEl) return;

    const items = Array.isArray(data.items) ? data.items : [];
    const query = memoState.search.trim().toLowerCase();
    const activeCategory = memoState.categoryFilter;

    const matchesQuery = (item) => {
        if (!query) return true;
        const badge = resolveJurisdictionBadge(item);
        const haystack = [
            item.code,
            item.title,
            item.penalty,
            item.note,
            item.category,
            badge ? badge.code : ''
        ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
        return haystack.includes(query);
    };

    const filtered = items.filter((item) => {
        const cat = String(item.category || '').toUpperCase();
        const catOk = activeCategory === 'ALL' || cat === activeCategory;
        return catOk && matchesQuery(item);
    });

    const codexOrder = ['ДК', 'УК', 'АК'];
    const codexItems = filtered.filter((i) => codexOrder.includes(String(i.category || '').toUpperCase()));
    const groundsItems = filtered.filter((i) => String(i.category || '').toUpperCase() === 'ОСНОВАНИЯ');

    const groupedCodex = {};
    codexOrder.forEach((code) => {
        const list = codexItems.filter((i) => String(i.category || '').toUpperCase() === code);
        if (list.length) groupedCodex[code] = list;
    });

    const categories = ['ALL', 'ДК', 'УК', 'АК', 'ОСНОВАНИЯ'];
    const labels = {
        ALL: 'Все разделы',
        ДК: 'Дорожный кодекс',
        УК: 'Уголовный кодекс',
        АК: 'Административный',
        ОСНОВАНИЯ: 'Основания'
    };

    const tabsHtml = categories.map((cat) => {
        const isActive = activeCategory === cat;
        return `
            <button
                type="button"
                data-memo-cat="${escapeHtml(cat)}"
                class="px-3 py-1.5 rounded text-xs font-mono uppercase transition cursor-pointer border ${
                    isActive
                        ? 'bg-vzp-orange text-black font-bold border-vzp-orange'
                        : 'bg-[#0d0d0d] text-slate-300 border-[#262626] hover:border-vzp-orange/50'
                }"
            >
                ${escapeHtml(labels[cat] || cat)}
            </button>
        `;
    }).join('');

    const codexBlocksHtml = Object.entries(groupedCodex).map(([catName, list]) => `
        <div class="gta-card w-full rounded-lg bracket-box bracket-box-inner overflow-hidden">
            <div class="px-4 py-2 bg-[#16120d] border-b border-[#282016] flex items-center justify-between">
                <span class="text-xs font-mono font-bold uppercase tracking-wider text-vzp-orange">
                    ${escapeHtml(labels[catName] || catName)}
                </span>
                <span class="text-[11px] font-mono text-vzp-textMuted">${list.length}</span>
            </div>
            <div class="overflow-x-auto w-full">
                <table class="w-full text-left text-xs font-mono">
                    <thead class="bg-[#121212] text-vzp-textMuted uppercase border-b border-[#202020]">
                        <tr>
                            <th class="py-2 px-4 w-32 whitespace-nowrap">Статья</th>
                            <th class="py-2 px-4">Краткая диспозиция</th>
                            <th class="py-2 px-4 text-right whitespace-nowrap">Мера наказания</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-[#1a1a1a]">
                        ${list.map((item) => {
                            const badge = resolveJurisdictionBadge(item);
                            const badgeHtml = badge
                                ? `<span title="${escapeHtml(badge.title)}" class="ml-1.5 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-mono font-bold rounded border ${
                                    badge.code === 'F'
                                        ? 'bg-amber-500/15 text-amber-300 border-amber-400/40'
                                        : 'bg-sky-500/15 text-sky-300 border-sky-400/40'
                                }">${badge.code}</span>`
                                : '';

                            const penaltyText = formatPenaltyCell(item);

                            return `
                                <tr class="hover:bg-[#151515] transition">
                                    <td class="py-1.5 px-4 align-top whitespace-nowrap">
                                        <span class="inline-block text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#1d140d] text-vzp-orange border border-vzp-orange/40">
                                            ${escapeHtml(item.code || '—')}
                                        </span>
                                    </td>
                                    <td class="py-1.5 px-4 align-top font-sans text-white text-xs leading-snug">
                                        <span>${escapeHtml(item.title || '')}</span>${badgeHtml}
                                        ${
                                            item.note && !/^(ФЕД|РЕГ|ФЕД\/РЕГ|ВОЕН)$/i.test(String(item.note).trim())
                                                ? `<div class="text-[10px] font-mono text-vzp-textMuted mt-0.5">${escapeHtml(item.note)}</div>`
                                                : ''
                                        }
                                    </td>
                                    <td class="py-1.5 px-4 align-top text-right font-mono text-xs font-bold text-amber-200/90 whitespace-nowrap">
                                        ${escapeHtml(penaltyText)}
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `).join('');

    const groundsBlockHtml = groundsItems.length ? `
        <div class="gta-card w-full rounded-lg bracket-box bracket-box-inner overflow-hidden">
            <div class="px-4 py-2 bg-[#16120d] border-b border-[#282016] flex items-center justify-between">
                <span class="text-xs font-mono font-bold uppercase tracking-wider text-vzp-orange">
                    Основания для действий
                </span>
                <span class="text-[11px] font-mono text-vzp-textMuted">${groundsItems.length}</span>
            </div>
            <div class="p-3 grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-2.5 text-xs">
                ${groundsItems.map((item) => `
                    <div class="p-2.5 rounded bg-[#0d0d0d] border border-[#222222] space-y-1">
                        <div class="flex items-center justify-between gap-2">
                            <span class="font-mono font-bold text-vzp-orange">${escapeHtml(item.code || '—')}</span>
                            <span class="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#1a140e] text-slate-300 border border-[#2f261b]">
                                ${escapeHtml(item.penalty || 'Основание')}
                            </span>
                        </div>
                        <div class="font-sans text-white text-xs leading-snug">${escapeHtml(item.title || '')}</div>
                        ${item.note ? `<div class="text-[10px] font-mono text-vzp-textMuted">${escapeHtml(item.note)}</div>` : ''}
                    </div>
                `).join('')}
            </div>
        </div>
    ` : '';

    const hasContent = Boolean(codexBlocksHtml || groundsBlockHtml);

    bodyEl.innerHTML = `
        <div class="memo-wide-shell w-full space-y-3">
            <div class="gta-card w-full px-4 py-2.5 rounded-lg bracket-box bracket-box-inner flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-300 bg-[#110d08] border-vzp-orange/30">
                <span><i class="fa-solid fa-clock text-vzp-orange mr-1.5"></i>1 Сутки IC = <strong class="text-white">1 мин OOC</strong> / <i class="fa-solid fa-gavel text-vzp-orange mr-1.5"></i>1 Год IC = <strong class="text-white">5 мин OOC</strong></span>
                <span>
                    <span class="px-1.5 py-0.5 text-[9px] font-bold rounded bg-amber-500/15 text-amber-300 border border-amber-400/40 mr-1">F</span>Федеральная
                    <span class="px-1.5 py-0.5 text-[9px] font-bold rounded bg-sky-500/15 text-sky-300 border border-sky-400/40 mx-1">R</span>Региональная
                </span>
            </div>

            <div class="gta-card w-full p-3 rounded-lg bracket-box bracket-box-inner space-y-2.5">
                <div class="relative w-full">
                    <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-vzp-textMuted text-xs"></i>
                    <input
                        type="text"
                        id="memo-search-input"
                        value="${escapeHtml(memoState.search)}"
                        placeholder="Поиск по статье, диспозиции, штрафу или F / R..."
                        class="w-full bg-[#0d0d0d] border border-[#262626] focus:border-vzp-orange rounded pl-9 pr-3 py-2 text-xs text-white placeholder:text-vzp-textMuted outline-none font-mono"
                    />
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                    ${tabsHtml}
                </div>
            </div>

            ${
                hasContent
                    ? `
                        <div class="w-full grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
                            <div class="xl:col-span-7 space-y-4 w-full">${codexBlocksHtml}</div>
                            <div class="xl:col-span-5 space-y-4 w-full">${groundsBlockHtml}</div>
                        </div>
                    `
                    : `
                        <div class="gta-card w-full p-8 rounded-lg bracket-box bracket-box-inner text-center text-xs font-mono text-vzp-textMuted">
                            Ничего не найдено по вашему запросу.
                        </div>
                    `
            }
        </div>
    `;

    const input = document.getElementById('memo-search-input');
    if (input) {
        input.addEventListener('input', (e) => {
            memoState.search = e.target.value;
            renderMemo(data);
            const nextInput = document.getElementById('memo-search-input');
            if (nextInput) {
                nextInput.focus();
                nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
            }
        });
    }

    bodyEl.querySelectorAll('[data-memo-cat]').forEach((btn) => {
        btn.addEventListener('click', () => {
            memoState.categoryFilter = btn.getAttribute('data-memo-cat');
            renderMemo(data);
        });
    });
}