function renderStatuteItem(item) {
    const listHtml = Array.isArray(item.list) && item.list.length
        ? `<ul class="mt-2 space-y-1 pl-4 list-disc text-xs text-slate-300 font-sans">${item.list.map((li) => `<li>${escapeHtml(li)}</li>`).join('')}</ul>`
        : '';

    const scheduleHtml = Array.isArray(item.schedule) && item.schedule.length
        ? `<div class="mt-2 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-1.5 text-xs font-mono text-slate-300">${item.schedule.map((s) => `<div class="bg-[#0d0d0d] border border-[#222222] px-2.5 py-1.5 rounded">${escapeHtml(s)}</div>`).join('')}</div>`
        : '';

    const exceptionsHtml = Array.isArray(item.exceptions) && item.exceptions.length
        ? `<div class="mt-2 p-2.5 rounded bg-[#17130e] border border-vzp-orange/30 text-xs text-amber-200/90 space-y-1"><div class="font-mono text-[10px] uppercase font-bold text-vzp-orange">Исключения:</div>${item.exceptions.map((ex) => `<div>&bull; ${escapeHtml(ex)}</div>`).join('')}</div>`
        : '';

    const notesHtml = Array.isArray(item.notes) && item.notes.length
        ? `<div class="mt-2 p-2.5 rounded bg-[#141414] border border-[#262626] text-xs text-vzp-textSecondary space-y-1">${item.notes.map((n) => `<div>Примечание: ${escapeHtml(n)}</div>`).join('')}</div>`
        : '';

    let ranksHtml = '';
    if (item.ranks && typeof item.ranks === 'object') {
        ranksHtml = `<div class="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">${
            Object.entries(item.ranks).map(([groupName, rankList]) => `
                <div class="bg-[#0d0d0d] border border-[#222222] rounded p-3">
                    <div class="text-[11px] font-mono font-bold text-vzp-orange uppercase mb-1.5">${escapeHtml(groupName)}</div>
                    <ul class="space-y-1 text-xs font-mono text-slate-200">${
                        (Array.isArray(rankList) ? rankList : []).map((r) => `<li>${escapeHtml(r)}</li>`).join('')
                    }</ul>
                </div>
            `).join('')
        }</div>`;
    }

    return `
        <div class="py-3 border-b border-[#1c1c1c] last:border-b-0">
            <div class="text-xs leading-relaxed">
                <span class="font-mono font-bold text-vzp-orange mr-2">${escapeHtml(item.num || '')}.</span>
                <span class="text-slate-200 font-sans">${escapeHtml(item.text || '')}</span>
            </div>
            ${scheduleHtml}
            ${exceptionsHtml}
            ${listHtml}
            ${notesHtml}
            ${ranksHtml}
        </div>
    `;
}

function matchesStatuteFilter(text, query) {
    if (!query) return true;
    return String(text || '').toLowerCase().includes(query.toLowerCase());
}

function renderStatute(data) {
    document.getElementById('statute-title').textContent = data.title || 'УСТАВ USAF';
    document.getElementById('statute-subtitle').textContent = data.subtitle || '';

    const bodyEl = document.getElementById('statute-body');
    const chapters = Array.isArray(data.chapters) ? data.chapters : [];
    const abbreviations = Array.isArray(data.abbreviations) ? data.abbreviations : [];
    const query = state.statuteSearch.trim();
    const chapterFilter = state.statuteChapterFilter;

    const abbrHtml = abbreviations.length ? `
        <div class="gta-card p-5 rounded-lg bracket-box bracket-box-inner space-y-3">
            <div class="text-xs font-mono font-bold text-vzp-orange uppercase tracking-wider">Используемые сокращения</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs font-mono">
                ${abbreviations.map((ab) => `
                    <div class="bg-[#0d0d0d] border border-[#222222] rounded px-3 py-2">
                        <span class="text-vzp-orange font-bold">${escapeHtml(ab.code)}</span>
                        <span class="text-slate-300 ml-1.5">— ${escapeHtml(ab.meaning)}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    ` : '';

    const chapterOptions = [
        `<option value="ALL" ${chapterFilter === 'ALL' ? 'selected' : ''}>Все главы (${chapters.length})</option>`,
        ...chapters.map((ch, idx) => {
            const val = String(idx);
            const label = `Глава ${ch.number || idx + 1}. ${ch.title || ''}`;
            return `<option value="${val}" ${chapterFilter === val ? 'selected' : ''}>${escapeHtml(label)}</option>`;
        })
    ].join('');

    const filteredChapters = chapters
        .map((ch, idx) => ({ ch, idx }))
        .filter(({ idx }) => chapterFilter === 'ALL' || chapterFilter === String(idx))
        .map(({ ch }) => {
            const chapterHeaderMatch = matchesStatuteFilter(`${ch.number} ${ch.title}`, query);

            const directItems = Array.isArray(ch.items)
                ? ch.items.filter((it) => {
                    if (!query || chapterHeaderMatch) return true;
                    const blob = [
                        it.num,
                        it.text,
                        ...(it.list || []),
                        ...(it.schedule || []),
                        ...(it.exceptions || []),
                        ...(it.notes || []),
                        ...(it.ranks ? Object.values(it.ranks).flat() : [])
                    ].join(' ');
                    return matchesStatuteFilter(blob, query);
                })
                : [];

            const subsections = Array.isArray(ch.subsections)
                ? ch.subsections
                    .map((sub) => {
                        const subMatch = matchesStatuteFilter(sub.title, query);
                        const subItems = Array.isArray(sub.items)
                            ? sub.items.filter((it) => !query || chapterHeaderMatch || subMatch || matchesStatuteFilter(`${it.num} ${it.text} ${(it.list || []).join(' ')}`, query))
                            : [];
                        return { ...sub, items: subItems };
                    })
                    .filter((sub) => !query || chapterHeaderMatch || matchesStatuteFilter(sub.title, query) || sub.items.length > 0)
                : [];

            if (query && !chapterHeaderMatch && directItems.length === 0 && subsections.length === 0) {
                return null;
            }

            return { ...ch, items: directItems, subsections };
        })
        .filter(Boolean);

    const chaptersHtml = filteredChapters.length ? filteredChapters.map((ch) => `
        <details class="gta-card rounded-lg bracket-box bracket-box-inner overflow-hidden" ${query || chapterFilter !== 'ALL' ? 'open' : ''}>
            <summary class="cursor-pointer select-none px-5 py-4 bg-[#141414] hover:bg-[#181818] transition flex items-center justify-between gap-4 list-none">
                <div class="flex items-center gap-3 flex-wrap">
                    <span class="text-xs font-mono font-bold px-2.5 py-1 rounded bg-[#22170f] text-vzp-orange border border-vzp-orange/40">
                        ГЛАВА ${escapeHtml(ch.number || '')}
                    </span>
                    <span class="text-sm font-bold text-white">${escapeHtml(ch.title || '')}</span>
                </div>
                <i class="fa-solid fa-chevron-down text-xs text-vzp-textMuted"></i>
            </summary>
            <div class="px-5 py-4 space-y-4 bg-[#121212]">
                ${ch.intro ? `<p class="text-xs text-slate-300 font-sans pb-2 border-b border-[#1f1f1f]">${escapeHtml(ch.intro)}</p>` : ''}
                ${Array.isArray(ch.items) && ch.items.length ? `<div>${ch.items.map(renderStatuteItem).join('')}</div>` : ''}
                ${Array.isArray(ch.subsections) && ch.subsections.length ? ch.subsections.map((sub) => `
                    <div class="mt-3 bg-[#0e0e0e] border border-[#222222] rounded-lg p-4">
                        <h4 class="text-xs font-mono font-bold text-vzp-orange uppercase mb-2">${escapeHtml(sub.title || '')}</h4>
                        <div>${(sub.items || []).map(renderStatuteItem).join('')}</div>
                    </div>
                `).join('') : ''}
            </div>
        </details>
    `).join('') : `
        <div class="gta-card p-8 rounded-lg text-center text-xs font-mono text-vzp-textMuted">
            По запросу ничего не найдено.
        </div>
    `;

    bodyEl.innerHTML = `
        <div class="space-y-6">
            ${abbrHtml}
            <div class="gta-card p-4 rounded-lg flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                <div class="relative flex-grow">
                    <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-vzp-textMuted text-xs"></i>
                    <input
                        type="text"
                        id="statute-search-input"
                        value="${escapeHtml(state.statuteSearch)}"
                        placeholder="Поиск по уставу, пунктам, подразделениям или тэн-кодам (например: 10-20, КПП-2, патруль)..."
                        class="w-full bg-[#0d0d0d] border border-[#262626] focus:border-vzp-orange rounded px-9 py-2 text-xs text-white placeholder:text-vzp-textMuted outline-none"
                    />
                </div>
                <select
                    id="statute-chapter-select"
                    class="bg-[#0d0d0d] border border-[#262626] focus:border-vzp-orange rounded px-3 py-2 text-xs font-mono text-white outline-none"
                >
                    ${chapterOptions}
                </select>
            </div>
            <div class="space-y-4">
                ${chaptersHtml}
            </div>
        </div>
    `;

    const searchInput = document.getElementById('statute-search-input');
    const chapterSelect = document.getElementById('statute-chapter-select');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            state.statuteSearch = e.target.value;
            renderStatute(data);
            const nextInput = document.getElementById('statute-search-input');
            if (nextInput) {
                nextInput.focus();
                nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
            }
        });
    }

    if (chapterSelect) {
        chapterSelect.addEventListener('change', (e) => {
            state.statuteChapterFilter = e.target.value;
            renderStatute(data);
        });
    }
}