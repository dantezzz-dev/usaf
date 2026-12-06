function renderRoster(data) {
    const qualLabels = data.qualifications || {};

    document.getElementById('roster-title').textContent = data.title || '';
    document.getElementById('roster-subtitle').textContent = data.subtitle || '';

    const legendItems = ['A', 'H', 'P', 'S']
        .filter((k) => qualLabels[k])
        .map((k) => `${renderQualTag(k, qualLabels)} <span class="text-slate-300">${escapeHtml(qualLabels[k])}</span>`)
        .join(' &bull; ');
    document.getElementById('roster-legend').innerHTML = legendItems;

    const cmd = data.commander;
    const cmdContainer = document.getElementById('commander-card');
    if (cmd) {
        cmdContainer.innerHTML = `
            <div class="gta-card p-6 rounded-lg bracket-box bracket-box-inner border-vzp-orange/50 bg-[#141414]">
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div class="flex items-center space-x-4">
                        <div class="w-16 h-16 bg-[#22170f] border border-vzp-orange/60 rounded flex items-center justify-center shrink-0">
                            <i class="fa-solid fa-crown text-2xl text-vzp-orange"></i>
                        </div>
                        <div>
                            <div class="text-[11px] font-mono text-vzp-orange font-bold uppercase tracking-wider mb-0.5">
                                КОМАНДИР ПОДРАЗДЕЛЕНИЯ
                            </div>
                            <h3 class="text-lg font-black text-white flex items-center flex-wrap gap-2">
                                <span>${escapeHtml(cmd.nickname)}</span>
                                ${cmd.tag ? `<span class="text-xs font-mono text-vzp-textMuted">[${escapeHtml(cmd.tag)}]</span>` : ''}
                            </h3>
                            <p class="text-xs text-vzp-textSecondary font-mono mt-1">Должность: ${escapeHtml(cmd.role)}</p>
                        </div>
                    </div>
                    <div class="font-mono text-xs bg-[#0d0d0d] border border-[#242424] px-4 py-2.5 rounded self-start md:self-center">
                        <span class="text-vzp-textMuted">№ паспорта:</span>
                        <span class="text-white font-bold ml-1">${escapeHtml(cmd.passport)}</span>
                    </div>
                </div>
            </div>
        `;
    } else {
        cmdContainer.innerHTML = '';
    }

    const deputies = Array.isArray(data.deputies) ? data.deputies : [];
    document.getElementById('deputies-heading').innerHTML = `
        <i class="fa-solid fa-shield text-vzp-orange mr-2"></i> Заместители командира (${deputies.length})
    `;
    document.getElementById('deputies-grid').innerHTML = deputies.map((dep) => `
        <div class="gta-card p-4 rounded-lg bracket-box bracket-box-inner flex flex-col justify-between">
            <div>
                <div class="text-[10px] font-mono text-vzp-orange uppercase font-bold mb-1.5">${escapeHtml(dep.role || 'Заместитель командира')}</div>
                ${dep.tag ? `<div class="mb-1"><span class="text-[10px] font-mono text-vzp-textMuted">[${escapeHtml(dep.tag)}]</span></div>` : ''}
                <div class="text-sm font-bold text-white leading-snug">${escapeHtml(dep.nickname || '')}</div>
            </div>
            <div class="mt-4 pt-2.5 border-t border-[#1e1e1e] font-mono text-xs flex justify-between">
                <span class="text-vzp-textMuted">№ паспорта:</span>
                <span class="text-white font-bold">${escapeHtml(dep.passport || '')}</span>
            </div>
        </div>
    `).join('');

    const instructors = Array.isArray(data.instructors) ? data.instructors : [];
    const personnel = Array.isArray(data.personnel) ? data.personnel : [];
    const combinedRows = [
        ...instructors.map((item) => ({ ...item, _isInstructor: true })),
        ...personnel.map((item) => ({ ...item, _isInstructor: false }))
    ];

    document.getElementById('personnel-heading').innerHTML = `
        <i class="fa-solid fa-users text-vzp-orange mr-2"></i> Инструкторский и лётный состав
    `;
    document.getElementById('personnel-count').textContent = `Позиций: ${combinedRows.length}`;
    document.getElementById('personnel-tbody').innerHTML = combinedRows.map((person, index) => {
        const prefixParts = [];
        if (person.rank) prefixParts.push(`[${escapeHtml(person.rank)}]`);
        if (person.tag) prefixParts.push(`[${escapeHtml(person.tag)}]`);
        const prefixText = prefixParts.length ? `<span class="text-[11px] font-mono text-vzp-textMuted">${prefixParts.join(' ')}</span>` : '';
        const roleHighlight = person._isInstructor || String(person.role || '').toLowerCase().includes('инструктор');

        return `
            <tr class="hover:bg-[#161616] transition">
                <td class="py-3 px-4 text-vzp-textMuted">${index + 1}</td>
                <td class="py-3 px-4 font-sans font-semibold text-white">
                    <div class="flex items-center gap-2 flex-wrap">
                        ${renderQualTag(person.qual, qualLabels)}
                        ${prefixText}
                        <span>${escapeHtml(person.nickname || '')}</span>
                    </div>
                </td>
                <td class="py-3 px-4 ${roleHighlight ? 'text-vzp-orange' : 'text-slate-300'}">${escapeHtml(person.role || '')}</td>
                <td class="py-3 px-4 text-right text-white font-bold">${escapeHtml(person.passport || '')}</td>
            </tr>
        `;
    }).join('');
}