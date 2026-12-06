const state = {
    activeTab: 'dashboard',
    data: {},
    statuteSearch: '',
    statuteChapterFilter: 'ALL',
    hoveredSpot: null,
    selectedSpot: null,
    dresscodeGender: 'male'
};

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function renderQualTag(code, labels = {}) {
    const normalized = ['A', 'H', 'P', 'S'].includes(code) ? code : 'S';
    const title = labels[normalized] || normalized;
    return `<span class="qual-badge qual-${normalized}" title="${escapeHtml(title)}">[${normalized}]</span>`;
}

async function loadSectionData(section) {
    const response = await fetch(DATA_PATHS[section], { cache: 'no-store' });
    if (!response.ok) {
        if (section === 'routes') return DEFAULT_ROUTES_DATA;
        throw new Error(`Не удалось загрузить ${DATA_PATHS[section]} (HTTP ${response.status})`);
    }
    return await response.json();
}

function renderPlaceholder(prefix, data) {
    const titleEl = document.getElementById(`${prefix}-title`);
    const subtitleEl = document.getElementById(`${prefix}-subtitle`);
    const bodyEl = document.getElementById(`${prefix}-body`);

    if (titleEl && data.title) titleEl.textContent = data.title;
    if (subtitleEl && data.subtitle) subtitleEl.textContent = data.subtitle;
    if (!bodyEl) return;

    bodyEl.innerHTML = `
        <div class="gta-card p-10 rounded-lg bracket-box bracket-box-inner text-center space-y-3">
            <div class="text-xs font-mono uppercase text-vzp-orange font-bold">${escapeHtml(data.status || 'Раздел в разработке')}</div>
            <p class="text-xs text-vzp-textMuted max-w-xl mx-auto leading-relaxed">${escapeHtml(data.description || '')}</p>
        </div>
    `;
}

function renderDashboard(data) {
    document.getElementById('hero-title').textContent = data.title || '';
    document.getElementById('hero-subtitle').textContent = data.subtitle || '';
    document.getElementById('law-heading').innerHTML = `<i class="fa-solid fa-scale-balanced mr-2"></i> ${escapeHtml(data.law?.heading || '')}`;
    document.getElementById('law-text').textContent = data.law?.text || '';

    const grid = document.getElementById('tasks-grid');
    const tasks = Array.isArray(data.tasks) ? data.tasks : [];

    grid.innerHTML = tasks.map((task) => `
        <div class="gta-card p-6 rounded-lg bracket-box bracket-box-inner flex flex-col justify-between">
            <div>
                <div class="flex items-center justify-between mb-4">
                    <span class="text-xs font-mono text-vzp-orange font-bold uppercase">${escapeHtml(task.code || '')}</span>
                    <div class="w-10 h-10 bg-[#1a1a1a] border border-[#2a2a2a] rounded flex items-center justify-center text-vzp-orange">
                        <i class="fa-solid ${escapeHtml(task.icon || 'fa-jet-fighter')} text-lg"></i>
                    </div>
                </div>
                <h3 class="text-base font-bold text-white uppercase mb-2">${escapeHtml(task.title || '')}</h3>
                <p class="text-xs text-slate-300 leading-relaxed font-sans">${escapeHtml(task.description || '')}</p>
            </div>
        </div>
    `).join('');

    renderDresscodeSection(data);
}

function renderLoadError(section, message) {
    const targetMap = {
        dashboard: 'tasks-grid',
        roster: 'commander-card',
        fleet: 'fleet-grid',
        routes: 'routes-body',
        statute: 'statute-body',
        acts: 'acts-body',
        memo: 'memo-body'
    };
    const el = document.getElementById(targetMap[section]);
    if (el) {
        el.innerHTML = `
            <div class="gta-card p-6 rounded-lg border-red-500/40 text-xs font-mono text-red-300">
                Ошибка загрузки <span class="text-white">${escapeHtml(DATA_PATHS[section])}</span>: ${escapeHtml(message)}
            </div>
        `;
    }
}

async function switchTab(tabName) {
    ensureRoutesNavigationAndSection();
    syncHeaderOffset();
    state.activeTab = tabName;

    document.querySelectorAll('.tab-content').forEach((sec) => {
        sec.classList.remove('tab-animate-in');
        sec.classList.add('hidden');
    });

    const activeSection = document.getElementById(`tab-${tabName}`);
    if (activeSection) activeSection.classList.remove('hidden');

    document.querySelectorAll('.nav-btn').forEach((btn) => {
        btn.classList.remove('nav-animate-in', 'text-vzp-orange', 'border-vzp-orange');
        btn.classList.add('text-vzp-textMuted', 'border-transparent');
    });

    const activeNav = document.getElementById(`nav-${tabName}`);
    if (activeNav) {
        activeNav.classList.remove('text-vzp-textMuted', 'border-transparent');
        activeNav.classList.add('text-vzp-orange', 'border-vzp-orange');
        animateActiveNavBtn(activeNav);
    }

    const mainEl = document.querySelector('main');
    if (mainEl) {
    mainEl.classList.toggle('memo-wide-mode', tabName === 'memo');
    }

    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenu) mobileMenu.classList.add('hidden');

    try {
        const data = await loadSectionData(tabName);
        state.data[tabName] = data;
        if (tabName === 'dashboard') renderDashboard(data);
        else if (tabName === 'roster') renderRoster(data);
        else if (tabName === 'fleet') renderFleet(data);
        else if (tabName === 'routes') renderRoutes(data);
        else if (tabName === 'statute') renderStatute(data);
        else if (tabName === 'acts') renderActs(data);
        else if (tabName === 'memo') renderMemo(data);
        else renderPlaceholder(tabName, data);
    } catch (err) {
        renderLoadError(tabName, err.message);
    }

    syncHeaderOffset();
    animateTabIn(activeSection);
}

function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    if (menu) menu.classList.toggle('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
    ensureRoutesNavigationAndSection();
    syncHeaderOffset();
    window.addEventListener('resize', syncHeaderOffset);
    init3dGridJetsBackground();
    switchTab('dashboard');
});