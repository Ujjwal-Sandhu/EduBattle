// GLOBAL SPA MANAGER
window.playSound = function (name) {
    // Sound removed for premium experience
};

window.showScreen = function (screenId) {
    // Block if parent lock is active
    if (window._elzParentLocked && screenId !== 'early-learn-screen') return;
    document.getElementById('dashboard-screen').style.display = 'none';
    document.getElementById('lobby-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'none';
    document.getElementById('result-screen').style.display = 'none';
    // Hide SPA pages too
    document.querySelectorAll('.spa-page').forEach(p => p.style.display = 'none');
    // Hide Learn Zone
    const lz = document.getElementById('learn-zone-screen');
    if (lz) lz.style.display = 'none';
    // Hide Early Learn Zone
    const elz = document.getElementById('early-learn-screen');
    if (elz) elz.style.display = 'none';


    if (screenId === 'game-screen') {
        document.getElementById(screenId).style.display = 'flex';
    } else if (screenId === 'dashboard-screen') {
        document.getElementById(screenId).style.display = 'flex';
    } else {
        document.getElementById(screenId).style.display = 'block';
    }

    if (screenId === 'dashboard-screen') {
        history.pushState({ screen: 'dashboard-screen' }, '', '/dashboard.html');
    }
};

// ── SPA Page Navigation ──
const PAGE_MAP = {
    'dashboard': 'dashboard-screen',
    'single-player': 'page-single-player',
    'create-join': 'page-create-join',
    'quick-room': 'page-quick-room',
    'battle-history': 'page-battle-history',
    'profile': 'page-profile',
    'connect': 'page-connect',
    'curriculum': 'page-curriculum'
};

const NAV_MAP = {
    'dashboard': 'nav-dashboard',
    'single-player': 'nav-single',
    'create-join': 'nav-create',
    'quick-room': 'nav-quick',
    'battle-history': 'nav-history',
    'connect': 'nav-connect',
    'curriculum': 'nav-curriculum',
    'profile': 'sidebar-profile-btn'
};

window.showPage = function (pageKey) {
    // Persist tab across refreshes
    if (pageKey !== 'dashboard') localStorage.setItem('lastPage', pageKey);
    else localStorage.removeItem('lastPage');

    // Block if parent lock is active
    if (window._elzParentLocked) return;
    // Hide all screens and SPA pages
    document.querySelectorAll('.spa-page').forEach(p => { p.style.display = 'none'; });
    document.getElementById('dashboard-screen').style.display = 'none';
    document.getElementById('lobby-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'none';
    document.getElementById('result-screen').style.display = 'none';
    const lz = document.getElementById('learn-zone-screen');
    if (lz) lz.style.display = 'none';
    const elz = document.getElementById('early-learn-screen');
    if (elz) elz.style.display = 'none';


    // Show target
    const targetId = PAGE_MAP[pageKey];
    if (!targetId) return;
    const el = document.getElementById(targetId);
    if (el) el.style.display = pageKey === 'dashboard' ? 'flex' : 'flex';

    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const sidebarProfileBtn = document.getElementById('sidebar-profile-btn');
    if (sidebarProfileBtn) sidebarProfileBtn.classList.remove('active');
    const navEl = document.getElementById(NAV_MAP[pageKey] || 'nav-dashboard');
    if (navEl) navEl.classList.add('active');

    // Page-specific init
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (pageKey === 'profile') {
        _populateProfilePage(user);
    }
    if (pageKey === 'battle-history') {
        if (window.fetchAndRenderHistory) window.fetchAndRenderHistory();
    }
    if (pageKey === 'connect') {
        if (window.initConnectPage) window.initConnectPage();
    }
    if (pageKey === 'curriculum') {
        renderCurriculum(user.userClass || 'Class 8');
    }
    if (['single-player', 'create-join', 'quick-room'].includes(pageKey)) {
        if (window.updateSubjectDropdown) window.updateSubjectDropdown(user.userClass || 'Class 10');

        if (pageKey === 'single-player') {
            const isYoungLearner = ['class-1', 'class-2', 'class-3', 'class-4', 'class-5'].includes((user.userClass || '').toLowerCase().replace(/\s+/g, '-'));
            const diffBtns = document.getElementById('sp-page-diff-btns');
            const numqBtns = document.getElementById('sp-page-numq-btns');
            const diffLabel = diffBtns && diffBtns.previousElementSibling && diffBtns.previousElementSibling.tagName === 'INPUT' ? diffBtns.previousElementSibling.previousElementSibling : null;
            const numqLabel = numqBtns && numqBtns.previousElementSibling && numqBtns.previousElementSibling.tagName === 'INPUT' ? numqBtns.previousElementSibling.previousElementSibling : null;

            if (isYoungLearner) {
                if (diffBtns) diffBtns.style.display = 'none';
                if (numqBtns) numqBtns.style.display = 'none';
                if (diffLabel) diffLabel.style.display = 'none';
                if (numqLabel) numqLabel.style.display = 'none';

                // Hardcode 5 questions and default difficulty
                document.getElementById('sp-page-num-q').value = '5';
                document.getElementById('sp-page-difficulty').value = 'Medium';
            } else {
                if (diffBtns) diffBtns.style.display = 'flex';
                if (numqBtns) numqBtns.style.display = 'grid';
                if (diffLabel) diffLabel.style.display = '';
                if (numqLabel) numqLabel.style.display = '';
            }
        }

        // Filtered history per battle type
        const modeMap = {
            'single-player': ['single', 'study'],
            'create-join': ['pvp', 'normal'],
            'quick-room': ['quick']
        };
        const containerId = {
            'single-player': 'sp-history-body',
            'create-join': 'mp-history-body',
            'quick-room': 'qr-history-body'
        }[pageKey];
        if (containerId && window.renderFilteredHistory) {
            window.renderFilteredHistory(containerId, modeMap[pageKey]);
        }
    }
};

function _populateProfilePage(user) {
    const levelThresholds = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000, 5000, 6500, 8000, 10000];
    const currentXP = user.xp || 0;
    let currentLevel = 1;
    levelThresholds.forEach((th, i) => { if (currentXP >= th) currentLevel = i + 1; });
    const nextTh = levelThresholds[currentLevel] || 10000;
    const prevTh = levelThresholds[currentLevel - 1] || 0;
    const pct = Math.min(((currentXP - prevTh) / (nextTh - prevTh)) * 100, 100);

    const set = (id, val) => { const e = document.getElementById(id); if (e) e.textContent = val; };
    set('ppb-name', user.username || '—');
    set('ppb-email', user.email || '—');
    set('ppb-class', user.userClass || 'No class set');
    set('ppb-level', `Lvl ${currentLevel}`);
    const streak = user.streak || 0;
    set('ppb-streak', `🔥 ${streak} Day${streak !== 1 ? 's' : ''} Streak`);
    set('ppb-xp', `${currentXP} XP`);
    set('ppb-xp-next', `${currentXP} / ${nextTh} XP to next level`);
    setTimeout(() => {
        const bar = document.getElementById('ppb-xp-fill');
        if (bar) bar.style.width = `${pct}%`;
    }, 200);

    const wins = user.wins || 0;
    const losses = user.losses || 0;
    const matches = user.totalMatches || 0;
    const winrate = matches > 0 ? Math.round((wins / matches) * 100) : 0;
    set('psp-matches', matches);
    set('psp-wins', wins);
    set('psp-losses', losses);
    set('psp-winrate', `${winrate}%`);
    set('psp-streak', streak);
    set('psp-best-streak', user.highestStreak || 0);

    // Sync profile modal fields too (compat)
    set('prof-username', user.username || '—');
    set('prof-email', user.email || '—');
    const avatarDisp = document.getElementById('prof-modal-avatar-display');
    if (avatarDisp) avatarDisp.textContent = (user.username || '?').charAt(0).toUpperCase();

    // Unlock profile page badges
    const userBadges = user.badges || [];
    document.querySelectorAll('#profile-page-badges .badge-icon').forEach(b => {
        const name = b.dataset.badge;
        if (name && userBadges.includes(name)) b.classList.remove('locked');
        else b.classList.add('locked');
    });

    // Class 1-5 Profile Customizations
    const isYoungLearner = ['class-1', 'class-2', 'class-3', 'class-4', 'class-5'].includes((user.userClass || '').toLowerCase().replace(/\s+/g, '-'));
    const statsGrid = document.getElementById('profile-stats-grid');
    const recordsContainer = document.getElementById('profile-records-container');

    if (isYoungLearner) {
        if (statsGrid) statsGrid.style.display = 'none';
        if (recordsContainer) {
            recordsContainer.style.display = 'block';
            fetch('/api/user/history', { headers: { 'x-auth-token': localStorage.getItem('token') } })
                .then(res => res.json())
                .then(history => {
                    const listEl = document.getElementById('profile-records-list');
                    if (listEl && typeof renderHistoryList === 'function') {
                        listEl.innerHTML = renderHistoryList(history);
                    }
                })
                .catch(err => {
                    const listEl = document.getElementById('profile-records-list');
                    if (listEl) listEl.innerHTML = '<p style="color:#f87171; text-align:center;">Failed to load records.</p>';
                });
        }
    } else {
        if (statsGrid) statsGrid.style.display = '';
        if (recordsContainer) recordsContainer.style.display = 'none';
    }
}

// Single Player mode toggle
window.setSPMode = function (mode) {
    const subjectRow = document.getElementById('sp-subject-row');
    const modeInput = document.getElementById('sp-page-mode');
    const btnSingle = document.getElementById('sp-mode-single');
    const btnStudy = document.getElementById('sp-mode-study');
    if (mode === 'study') {
        if (subjectRow) subjectRow.style.display = 'none';
        if (modeInput) modeInput.value = 'study';
        if (btnSingle) btnSingle.classList.remove('active');
        if (btnStudy) btnStudy.classList.add('active');
    } else {
        if (subjectRow) subjectRow.style.display = 'block';
        if (modeInput) modeInput.value = 'single';
        if (btnSingle) btnSingle.classList.add('active');
        if (btnStudy) btnStudy.classList.remove('active');
    }
};

window.spPageSelectDiff = function (val) {
    document.getElementById('sp-page-difficulty').value = val;
    const colors = { Easy: '#22c55e', Medium: '#eab308', Hard: '#ef4444' };
    document.querySelectorAll('#sp-page-diff-btns button').forEach(b => {
        const isActive = b.dataset.val === val;
        b.style.borderColor = isActive ? colors[val] : 'var(--border)';
        b.style.background = isActive ? colors[val] + '22' : 'var(--bg-card2)';
        b.style.color = isActive ? colors[val] : 'var(--text-soft)';
        b.style.boxShadow = isActive ? `0 0 10px ${colors[val]}44` : 'none';
    });
    const err = document.getElementById('sp-page-error');
    if (err) err.style.display = 'none';
};

window.spPageSelectNumQ = function (val) {
    document.getElementById('sp-page-num-q').value = String(val);
    document.querySelectorAll('#sp-page-numq-btns button').forEach(b => {
        const isActive = Number(b.dataset.val) === val;
        b.style.borderColor = isActive ? 'var(--primary)' : 'var(--border)';
        b.style.background = isActive ? 'rgba(74,222,128,0.15)' : 'var(--bg-card2)';
        b.style.color = isActive ? 'var(--primary)' : 'var(--text-soft)';
    });
    const err = document.getElementById('sp-page-error');
    if (err) err.style.display = 'none';
};

window.startPageQuiz = function () {
    const mode = document.getElementById('sp-page-mode').value;
    const subject = document.getElementById('sp-page-subject').value;
    const difficulty = document.getElementById('sp-page-difficulty').value;
    const numQ = document.getElementById('sp-page-num-q').value;
    const errEl = document.getElementById('sp-page-error');

    if (mode === 'single' && !subject) {
        if (errEl) { errEl.textContent = '⚠️ Please select a subject.'; errEl.style.display = 'block'; }
        return;
    }
    if (!difficulty) {
        if (errEl) { errEl.textContent = '⚠️ Please choose a difficulty level.'; errEl.style.display = 'block'; }
        return;
    }
    if (!numQ) {
        if (errEl) { errEl.textContent = '⚠️ Please choose the number of questions.'; errEl.style.display = 'block'; }
        return;
    }
    if (window.joinSocketGame) joinSocketGame(mode, null, { subject, difficulty, numQuestions: numQ });
};

// ========================
// Connect Page Logic
// ========================
const connectState = {
    users: [],
    friends: [],
    requests: [],
    online: new Set(),
    initialized: false,
    socketBound: false
};

function connectAuthHeaders() {
    return { 'x-auth-token': localStorage.getItem('token') || '' };
}

function connectAvatarColors(username = '?') {
    const hues = [280, 220, 340, 190, 30, 150];
    const h = hues[(username.charCodeAt(0) || 0) % hues.length];
    return `linear-gradient(135deg, hsl(${h},70%,45%), hsl(${(h + 60) % 360},70%,55%))`;
}

window.toggleConnectFilter = function () {
    const panel = document.getElementById('connect-filter-panel');
    if (panel) panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
};

window.clearConnectFilters = function () {
    document.querySelectorAll('#connect-class-filters input').forEach(i => i.checked = false);
    const sortEl = document.getElementById('connect-sort');
    if (sortEl) sortEl.value = 'xp';
    window.connectFilter();
    const panel = document.getElementById('connect-filter-panel');
    if (panel) panel.style.display = 'none';
};

window.removeChip = function (cls) {
    const cb = [...document.querySelectorAll('#connect-class-filters input')].find(i => i.value === cls);
    if (cb) cb.checked = false;
    window.connectFilter();
};

window.connectFilter = function () {
    const q = (document.getElementById('connect-search')?.value || '').toLowerCase().trim();
    const sort = document.getElementById('connect-sort')?.value || 'xp';
    const checked = [...document.querySelectorAll('#connect-class-filters input:checked')].map(c => c.value);

    const countBadge = document.getElementById('connect-filter-count');
    if (countBadge) {
        countBadge.textContent = checked.length;
        countBadge.style.display = checked.length > 0 ? 'inline-block' : 'none';
    }

    const chips = document.getElementById('connect-chips');
    if (chips) {
        chips.innerHTML = checked.map(c => `<span style="display:inline-flex; align-items:center; gap:4px; background:rgba(168,85,247,0.15); border:1px solid rgba(168,85,247,0.35); border-radius:20px; padding:2px 10px; font-size:0.72rem; color:#c084fc; font-weight:600;">${c}<span onclick="removeChip('${c}')" style="cursor:pointer; opacity:0.7; margin-left:2px;">✕</span></span>`).join('');
    }

    let filtered = connectState.users.filter(p => {
        const byQ = !q || p.username.toLowerCase().includes(q) || (p.userClass || '').toLowerCase().includes(q);
        const byClass = checked.length === 0 || checked.includes(p.userClass);
        return byQ && byClass;
    });
    if (sort === 'xp') filtered.sort((a, b) => b.xp - a.xp);
    if (sort === 'wins') filtered.sort((a, b) => b.wins - a.wins);
    if (sort === 'name') filtered.sort((a, b) => a.username.localeCompare(b.username));
    renderConnectGrid(filtered);
};

function renderConnectGrid(players) {
    const grid = document.getElementById('connect-grid');
    const count = document.getElementById('connect-result-count');
    if (!grid) return;
    if (count) count.textContent = `${players.length} player${players.length !== 1 ? 's' : ''} found`;

    if (players.length === 0) {
        grid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:2rem 1rem; color:var(--text-muted);">No players found.</div>';
        return;
    }

    grid.innerHTML = players.map(p => {
        const initials = (p.username || '?').substring(0, 2).toUpperCase();
        const winRate = (p.wins + p.losses) > 0 ? Math.round((p.wins / (p.wins + p.losses)) * 100) : 0;
        const online = connectState.online.has(Number(p.id));
        const relation = p.relation || 'none';
        const connectBtn = relation === 'friend' ? '✓ Friends' : (relation === 'incoming' ? 'Accept Request' : (relation === 'outgoing' ? 'Request Sent' : '🤝 Connect'));
        const connectDisabled = relation === 'outgoing';
        const duelDisabled = !(relation === 'friend' && online);
        return `<div class="people-card">
            ${online ? '<div class="pc-online-dot" title="Online"></div>' : ''}
            <div class="pc-top">
                <div class="pc-avatar" style="background:${connectAvatarColors(p.username)}">${initials}</div>
                <div class="pc-info">
                    <div class="pc-name">${p.username}</div>
                    <div class="pc-class">📚 ${p.userClass || 'No class'} · Lvl ${p.level || 1}</div>
                </div>
            </div>
            <div class="pc-stats">
                <div class="pc-stat"><div class="pc-stat-val">${p.xp || 0}</div><div class="pc-stat-lbl">XP</div></div>
                <div class="pc-stat"><div class="pc-stat-val">${p.wins || 0}</div><div class="pc-stat-lbl">Wins</div></div>
                <div class="pc-stat"><div class="pc-stat-val" style="color:#22d3ee;">${winRate}%</div><div class="pc-stat-lbl">W/R</div></div>
            </div>
            <div class="pc-actions">
                <button class="pc-btn pc-btn-primary" onclick="connectAction(${Number(p.id)}, '${relation}')" ${connectDisabled ? 'disabled style="opacity:0.6;"' : ''}>${connectBtn}</button>
                <button class="pc-btn pc-btn-ghost" onclick="sendDuelInvite(${Number(p.id)})" ${duelDisabled ? 'disabled style="opacity:0.6;"' : ''}>⚔️ Duel</button>
            </div>
        </div>`;
    }).join('');
}

function renderFriendRequests() {
    const el = document.getElementById('connect-requests-list');
    if (!el) return;
    if (!connectState.requests.length) {
        el.innerHTML = '<p style="color:var(--text-muted); font-size:0.82rem;">No pending requests.</p>';
        return;
    }
    el.innerHTML = connectState.requests.map(r => `<div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; padding:0.5rem 0.6rem; border:1px solid var(--border); border-radius:10px;">
        <div style="font-size:0.82rem;"><strong>${r.user.username}</strong><div style="color:var(--text-muted); font-size:0.72rem;">${r.user.userClass || 'No class'}</div></div>
        <div style="display:flex; gap:0.4rem;">
            <button class="pc-btn pc-btn-primary" style="padding:0.35rem 0.6rem;" onclick="respondFriendRequest(${r.fromUserId}, 'accept')">Accept</button>
            <button class="pc-btn pc-btn-ghost" style="padding:0.35rem 0.6rem;" onclick="respondFriendRequest(${r.fromUserId}, 'reject')">Reject</button>
        </div>
    </div>`).join('');
}

function renderFriendList() {
    const el = document.getElementById('connect-friends-list');
    if (!el) return;
    if (!connectState.friends.length) {
        el.innerHTML = '<p style="color:var(--text-muted); font-size:0.82rem;">No friends yet. Send a request above.</p>';
        return;
    }
    el.innerHTML = connectState.friends.map(f => {
        const online = connectState.online.has(Number(f.id));
        return `<div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; padding:0.5rem 0.6rem; border:1px solid var(--border); border-radius:10px;">
            <div style="font-size:0.82rem;"><strong>${f.username}</strong><div style="color:${online ? '#4ade80' : 'var(--text-muted)'}; font-size:0.72rem;">${online ? 'Online' : 'Offline'} · ${f.userClass || 'No class'}</div></div>
            <button class="pc-btn pc-btn-ghost" style="padding:0.35rem 0.6rem;" onclick="sendDuelInvite(${Number(f.id)})" ${online ? '' : 'disabled style="opacity:0.6;"'}>Invite</button>
        </div>`;
    }).join('');
}

async function loadConnectData() {
    const [discoverRes, friendsRes, reqRes] = await Promise.all([
        fetch('/api/user/connect/discover', { headers: connectAuthHeaders() }),
        fetch('/api/user/connect/friends', { headers: connectAuthHeaders() }),
        fetch('/api/user/connect/requests', { headers: connectAuthHeaders() })
    ]);
    const discover = await discoverRes.json();
    const friends = await friendsRes.json();
    const reqs = await reqRes.json();

    connectState.users = discover.users || [];
    connectState.friends = friends.friends || [];
    connectState.requests = reqs.requests || [];
    window.connectFilter();
    renderFriendList();
    renderFriendRequests();
}

window.connectAction = async function (targetUserId, relation) {
    if (relation === 'incoming') {
        await window.respondFriendRequest(targetUserId, 'accept');
        return;
    }
    if (relation !== 'none') return;
    const res = await fetch('/api/user/connect/request', {
        method: 'POST',
        headers: { ...connectAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetUserId })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.msg || 'Failed to send request');
    await loadConnectData();
};

window.respondFriendRequest = async function (fromUserId, action) {
    const res = await fetch('/api/user/connect/request/respond', {
        method: 'POST',
        headers: { ...connectAuthHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ fromUserId, action })
    });
    const data = await res.json();
    if (!res.ok) return alert(data.msg || 'Failed to respond');
    await loadConnectData();
};

window.sendDuelInvite = function (toUserId) {
    const me = JSON.parse(localStorage.getItem('user') || '{}');
    const socket = window.eduSocket;
    if (!socket) return alert('Realtime server unavailable. Refresh and try again.');
    socket.emit('sendMatchInvite', {
        fromUserId: me.id || me._id,
        toUserId,
        mode: 'pvp',
        subject: 'Mixed',
        targetClass: me.userClass || 'Class 10'
    });
};

window.initConnectPage = async function () {
    try {
        await loadConnectData();
    } catch (e) {
        console.error(e);
    }

    if (!connectState.initialized) {
        connectState.initialized = true;
        document.addEventListener('click', e => {
            const wrapper = document.getElementById('connect-filter-wrapper');
            if (wrapper && !wrapper.contains(e.target)) {
                const panel = document.getElementById('connect-filter-panel');
                if (panel) panel.style.display = 'none';
            }
        });
    }

    if (!connectState.socketBound && window.eduSocket) {
        const socket = window.eduSocket;
        const me = JSON.parse(localStorage.getItem('user') || '{}');
        socket.emit('presenceOnline', { userId: me.id || me._id });
        socket.on('presenceUpdate', ({ userId, online }) => {
            if (online) connectState.online.add(Number(userId));
            else connectState.online.delete(Number(userId));
            window.connectFilter();
            renderFriendList();
        });
        socket.on('matchInviteReceived', (invite) => {
            const accept = confirm(`${invite.fromUsername} invited you for a duel. Join now?`);
            socket.emit('respondMatchInvite', { inviteId: invite.inviteId, accepted: accept });
        });
        socket.on('matchInviteResponse', (payload) => {
            if (!payload.accepted) {
                alert('Duel invite was declined.');
                return;
            }
            window.joinSocketGame(payload.mode || 'pvp', payload.roomCode, {
                subject: payload.subject || 'Mixed',
                targetClass: payload.targetClass
            });
        });
        socket.on('matchInviteResolved', (payload) => {
            if (!payload.accepted) return;
            window.joinSocketGame(payload.mode || 'pvp', payload.roomCode, {
                subject: payload.subject || 'Mixed',
                targetClass: payload.targetClass
            });
        });
        socket.on('inviteError', ({ msg }) => alert(msg || 'Unable to send invite'));
        connectState.socketBound = true;
    }
};





// PART 2/3: Session protection — intercept browser Back button
// If user presses back while on game/result/lobby, return to dashboard, NOT login page
window.addEventListener('popstate', (e) => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) {
        // User is authenticated — always return to dashboard, never let browser go to index.html
        history.pushState({ screen: 'dashboard-screen' }, '', '/dashboard.html');
        if (window.showScreen) window.showScreen('dashboard-screen');
        if (window.returnToDashboard) window.returnToDashboard();
    }
    // If not authenticated, normal navigation occurs (goes to login)
});

document.addEventListener('DOMContentLoaded', async () => {

    // Auth Check
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');

    console.log('[Dashboard] DOM loaded, token:', !!token, 'user:', !!userStr);

    if (!token || !userStr) {
        window.location.href = '/index.html';
        return;
    }

    let user = JSON.parse(userStr);

    // Populate with local data immediately (fast UI render)
    populateUserData(user);

    // CRITICAL FIX: Always fetch fresh user data from server on dashboard load
    // This ensures userClass, badges, xp, level are always up-to-date in localStorage
    try {
        const freshRes = await fetch('/api/user/me', {
            headers: { 'x-auth-token': token }
        });
        if (freshRes.ok) {
            const freshUser = await freshRes.json();
            // Merge fresh data with existing localStorage (keep id field consistent)
            const mergedUser = {
                ...user,
                ...freshUser,
                id: freshUser._id || user.id,  // ensure id field exists for socket use
            };
            localStorage.setItem('user', JSON.stringify(mergedUser));
            user = mergedUser;
            populateUserData(user);
            console.log('[Dashboard] Fresh user loaded. userClass:', user.userClass);
        }
    } catch (err) {
        console.warn('[Dashboard] Could not fetch fresh user data:', err.message);
    }

    // Fetch leaderboard and history
    await fetchLeaderboard();
    await fetchAndRenderHistory();

    // Event Listeners
    setupInteractions();

    // Populate subject dropdowns (must happen before custom select init)
    // Wrap updateSubjectDropdown so it re-inits custom selects whenever called later
    if (window.updateSubjectDropdown) {
        const _origUpdate = window.updateSubjectDropdown;
        window.updateSubjectDropdown = function (cls) {
            _origUpdate(cls);
            setTimeout(() => CustomSelectManager.initAll(), 60);
        };
        // Populate now with the current user's class
        window.updateSubjectDropdown(user.userClass || 'Class 10');
    }

    // Init custom dropdowns (after subjects are populated)
    CustomSelectManager.initAll();
    setTimeout(() => CustomSelectManager.initAll(), 200);

    // Restore last visited tab (page persistence on refresh)
    const lastPage = localStorage.getItem('lastPage');

    // Check if the user is an Early Learn student
    const isEarlyLearn = ['Nursery', 'LKG', 'UKG'].includes(user.userClass);

    if (isEarlyLearn) {
        // Force Learn Zone for early learn students
        if (window.openLearnZone) window.openLearnZone();
        else if (window.openEarlyLearn) window.openEarlyLearn(user.userClass);
    } else if (lastPage && PAGE_MAP[lastPage]) {
        showPage(lastPage);
    } else {
        showScreen('dashboard-screen');
    }

    // Init Lucide icons
    if (window.lucide) lucide.createIcons();
});

// ── Custom Select Manager ──
// Converts any select.page-select into a fully styled custom dropdown.
// Keeps the native <select> hidden for JS compatibility (dispatchEvent 'change' works).
window.CustomSelectManager = (function () {
    const initialized = new WeakSet();

    function build(sel) {
        if (!sel) return;
        if (initialized.has(sel)) { _refresh(sel); return; }
        initialized.add(sel);

        // Hide native select (CSS already does position:absolute / opacity:0 via .page-select)
        // Wrap
        const wrap = document.createElement('div');
        wrap.className = 'csel-wrap';

        const trigger = document.createElement('div');
        trigger.className = 'csel-trigger';
        trigger.innerHTML = `<span class="csel-val placeholder">${sel.dataset.placeholder || 'Select…'}</span>
            <svg class="csel-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>`;

        const panel = document.createElement('div');
        panel.className = 'csel-panel';

        wrap.appendChild(trigger);
        wrap.appendChild(panel);

        // Insert wrapper before the select, then move select inside
        sel.parentNode.insertBefore(wrap, sel);
        wrap.appendChild(sel);

        _buildOptions(sel, panel, trigger);

        // Toggle on trigger click
        trigger.addEventListener('click', e => {
            e.stopPropagation();
            const isOpen = wrap.classList.contains('open');
            // Close all other open dropdowns
            document.querySelectorAll('.csel-wrap.open').forEach(w => w.classList.remove('open'));
            if (!isOpen) {
                wrap.classList.add('open');
                // Re-render options in case they changed
                _buildOptions(sel, panel, trigger);
            }
        });

        // Close on outside click
        document.addEventListener('click', () => wrap.classList.remove('open'));
        panel.addEventListener('click', e => e.stopPropagation());

        // Watch for option list changes (updateSubjectDropdown adds options dynamically)
        const obs = new MutationObserver(() => _refresh(sel));
        obs.observe(sel, { childList: true });
    }

    function _buildOptions(sel, panel, trigger) {
        panel.innerHTML = '';
        const opts = [...sel.options];
        const current = opts.find(o => o.selected && !o.disabled) || null;

        // Update trigger label
        const valEl = trigger.querySelector('.csel-val');
        if (current && current.value !== '') {
            valEl.textContent = current.text;
            valEl.classList.remove('placeholder');
        } else {
            valEl.textContent = sel.dataset.placeholder || 'Select…';
            valEl.classList.add('placeholder');
        }

        opts.forEach(opt => {
            if (opt.disabled && opt.value === '') return; // skip disabled placeholder
            const item = document.createElement('div');
            item.className = 'csel-option' + (opt.selected && opt.value !== '' ? ' selected' : '');
            item.textContent = opt.text;
            item.dataset.value = opt.value;
            item.addEventListener('click', () => {
                sel.value = opt.value;
                sel.dispatchEvent(new Event('change', { bubbles: true }));
                panel.querySelectorAll('.csel-option').forEach(o => o.classList.remove('selected'));
                item.classList.add('selected');
                valEl.textContent = opt.text;
                valEl.classList.remove('placeholder');
                sel.closest('.csel-wrap').classList.remove('open');
            });
            panel.appendChild(item);
        });
    }

    function _refresh(sel) {
        const wrap = sel.closest('.csel-wrap');
        if (!wrap) return;
        _buildOptions(sel, wrap.querySelector('.csel-panel'), wrap.querySelector('.csel-trigger'));
    }

    function initAll() {
        document.querySelectorAll('select.page-select').forEach(sel => {
            // Don't convert hidden utility selects (user-class-select etc.)
            if (sel.id === 'user-class-select') return;
            build(sel);
        });
        // Re-init Lucide after DOM changes
        if (window.lucide) lucide.createIcons();
    }

    return { build, initAll };
})()

// ── Populate all dashboard UI with user data ──
function populateUserData(user) {
    const displayName = user.username || 'Warrior';
    document.getElementById('welcome-msg').textContent = `Welcome back, ${displayName}`;
    document.getElementById('welcome-msg').classList.remove('skeleton-text');

    // Sub-message stays clean — streak pill handles the count
    const subMsg = document.getElementById('welcome-sub-msg');
    if (subMsg) subMsg.textContent = `Ready for today's battle?`;

    // Class badge (read-only)
    const classBadgeText = document.getElementById('class-badge-text');
    if (classBadgeText) {
        classBadgeText.textContent = user.userClass || 'No class set';
    }

    // Profile nav dropdown
    const pdName = document.getElementById('pd-name');
    const pdUsername = document.getElementById('pd-username');
    const pdClass = document.getElementById('pd-class');
    if (pdName) pdName.textContent = displayName;
    if (pdUsername) pdUsername.textContent = user.email ? user.email : `@${displayName}`;
    if (pdClass) pdClass.textContent = user.userClass || 'No class set';

    // Early Learn Profile Dropdown Name
    const elzName = document.getElementById('elz-display-name');
    if (elzName) elzName.textContent = displayName;
    const elzAvatar = document.getElementById('elz-avatar-circle');
    if (elzAvatar) elzAvatar.textContent = displayName.charAt(0).toUpperCase();

    // Sidebar profile pill
    const sidebarName = document.getElementById('sidebar-username');
    if (sidebarName) sidebarName.textContent = displayName;
    const sidebarAvatar = document.getElementById('sidebar-avatar-circle');
    if (sidebarAvatar && displayName) {
        sidebarAvatar.textContent = displayName.charAt(0).toUpperCase();
    }

    // ── RPG Level system (must match backend) ──
    const LEVEL_THRESHOLDS = [0, 100, 250, 450, 700, 1050, 1500, 2100, 2900, 3900, 5200, 6800, 8700, 11000, 14000];
    const currentXP = user.xp || 0;
    const currentLevel = user.level || 1;

    const prevXP = LEVEL_THRESHOLDS[currentLevel - 1] || 0;
    const nextXP = LEVEL_THRESHOLDS[currentLevel] || (LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1] + 5000);
    const xpInLevel = currentXP - prevXP;
    const xpNeeded = nextXP - prevXP;
    const pct = Math.min((xpInLevel / xpNeeded) * 100, 100);

    // Level badge (merged card — top right pill)
    const lvlBadge = document.getElementById('stat-level-badge');
    if (lvlBadge) lvlBadge.textContent = `Lv. ${currentLevel}`;

    // Level progress bar + next-level text (merged card)
    setTimeout(() => {
        const bar = document.getElementById('stat-level-bar');
        if (bar) bar.style.width = `${pct}%`;
        const nxt = document.getElementById('stat-level-next');
        if (nxt) {
            if (currentLevel >= LEVEL_THRESHOLDS.length) {
                nxt.textContent = 'Max Level!';
            } else {
                nxt.textContent = `${xpInLevel} / ${xpNeeded} XP to Lv.${currentLevel + 1}`;
            }
        }
    }, 400);

    // Topbar XP bar (sidebar)
    document.getElementById('level-display').textContent = `Lv ${currentLevel}`;
    document.getElementById('xp-display').textContent = `${currentXP} / ${nextXP} XP`;
    setTimeout(() => {
        document.getElementById('xp-progress').style.width = `${pct}%`;
    }, 500);

    // Stat Boxes — base user stats
    const updateStat = (id, val) => {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = val;
            el.classList.remove('skeleton-text');
        }
    };

    updateStat('stat-matches', user.totalMatches || 0);
    updateStat('stat-totalxp', currentXP);

    // Win rate & W/L computed from history (competitive matches only)
    const history = user.history || [];
    const compMatches = history.filter(h => ['pvp', 'normal', 'quick'].includes(h.mode));
    const compWins = compMatches.filter(h => h.isWin || h.rank === 1).length;
    const compLosses = compMatches.length - compWins;
    const winrate = compMatches.length > 0 ? Math.round((compWins / compMatches.length) * 100) : 0;

    updateStat('stat-wins', compWins);
    updateStat('stat-losses', compLosses);
    updateStat('stat-winrate', `${winrate}%`);

    // Quiz subcategory counts from history + animated mini bars
    const soloCount = history.filter(h => ['single', 'study'].includes(h.mode)).length;
    const mpCount = history.filter(h => ['pvp', 'normal', 'quick'].includes(h.mode)).length;
    const dailyCount = history.filter(h => h.mode === 'daily').length;
    updateStat('stat-solo-count', soloCount);
    updateStat('stat-mp-count', mpCount);
    updateStat('stat-daily-count', dailyCount);

    // Animate qb-bar widths proportional to total
    const totalQ = soloCount + mpCount + dailyCount || 1;
    setTimeout(() => {
        const s = document.getElementById('bar-solo'); if (s) s.style.width = `${Math.round(soloCount / totalQ * 100)}%`;
        const m = document.getElementById('bar-mp'); if (m) m.style.width = `${Math.round(mpCount / totalQ * 100)}%`;
        const d = document.getElementById('bar-daily'); if (d) d.style.width = `${Math.round(dailyCount / totalQ * 100)}%`;
    }, 500);

    // ── Daily Challenge banner ── show only if NOT completed today
    const dailyBanner = document.getElementById('daily-banner');
    if (dailyBanner) {
        const today = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
        const lastDaily = (user.lastDailyPlayed || '').slice(0, 10);
        if (lastDaily === today) {
            dailyBanner.style.display = 'none'; // already done today
        } else {
            dailyBanner.style.display = 'block';
            if (window.lucide) lucide.createIcons(); // render calendar icon
        }
    }

    // ── Early Learn UI Simplification ──
    // If the user is Nursery, LKG, or UKG, we hide the entire sidebar and use full width
    const isEarlyLearn = ['Nursery', 'LKG', 'UKG'].includes(user.userClass);
    const sidebar = document.querySelector('.sidebar');

    if (isEarlyLearn) {
        if (sidebar) sidebar.style.display = 'none';
        document.body.classList.add('elz-fullscreen');
    } else {
        if (sidebar) sidebar.style.display = 'flex';
        document.body.classList.remove('elz-fullscreen');
    }

    // DYNAMIC STREAK BANNER LOGIC
    const visualStreakBanner = document.getElementById('visual-streak-banner');
    const userStreak = user.streak || 0;

    if (userStreak > 0) {
        visualStreakBanner.style.display = 'block';
        const streakNum = document.getElementById('vsb-streak-num');
        if (streakNum) streakNum.textContent = userStreak;

        let xpMultiplier = 1.0;
        if (userStreak >= 3 && userStreak <= 4) xpMultiplier = 1.1;
        else if (userStreak >= 5 && userStreak <= 6) xpMultiplier = 1.2;
        else if (userStreak >= 7) xpMultiplier = 1.3;

        const multiplierEl = document.getElementById('visual-streak-multiplier');
        if (multiplierEl) {
            multiplierEl.textContent = xpMultiplier.toFixed(1);
            multiplierEl.style.display = 'inline-block';
        }
    } else {
        visualStreakBanner.style.display = 'none';
    }

    // BADGE SYNC — unlock any badges already in DB
    const userBadges = user.badges || [];
    // Lock all badges first to reset state
    document.querySelectorAll('.badge-item').forEach(b => b.classList.add('locked'));
    // 'Profile Created' is ALWAYS unlocked for any logged-in user
    const memberBadge = document.getElementById('badge-Profile Created');
    if (memberBadge) memberBadge.classList.remove('locked');
    // Unlock earned badges from DB
    userBadges.forEach(badgeName => {
        const el = document.getElementById(`badge-${badgeName}`);
        if (el) el.classList.remove('locked');
    });

    // Profile Modal Header
    document.getElementById('prof-username').textContent = user.username;
    document.getElementById('prof-username').classList.remove('skeleton-text');
    document.getElementById('prof-email').textContent = user.email;
    document.getElementById('prof-email').classList.remove('skeleton-text');

    // Initials Logic for Avatar Ring
    const initials = user.username ? user.username.substring(0, 2).toUpperCase() : '??';
    const profAvatarDisplay = document.getElementById('prof-modal-avatar-display');
    if (profAvatarDisplay) {
        profAvatarDisplay.textContent = initials;
    }

    // Nav avatar fallback logic
    const navAvatar = document.getElementById('nav-avatar');
    if (navAvatar) {
        navAvatar.classList.remove('skeleton');
        navAvatar.outerHTML = `<div class="avatar-img" id="nav-avatar" style="background:#555; display:flex; align-items:center; justify-content:center; font-size:1.5rem;">👨‍🚀</div>`;
    }

    // Hide advanced features for class 1 to 7 and early learners
    const hideNavClasses = ['nursery', 'lkg', 'ukg', 'class-1', 'class-2', 'class-3', 'class-4', 'class-5', 'class-6', 'class-7'];
    const hideAdvancedNav = hideNavClasses.includes((user.userClass || '').toLowerCase().replace(/\s+/g, '-'));

    if (hideAdvancedNav) {
        // Hide multiplayer, connect, history nav items and labels
        ['nav-create', 'nav-quick', 'nav-connect', 'nav-history', 'nav-label-records', 'nav-label-community'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
    } else {
        // Ensure they are visible if class is changed
        ['nav-create', 'nav-quick', 'nav-connect', 'nav-history', 'nav-label-records', 'nav-label-community'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = '';
        });
    }

    // ── SPECIFIC CLASS 1 DASHBOARD SIMPLIFICATION ──
    const isClass1 = (user.userClass || '').toLowerCase() === 'class 1';
    const isYoungLearner = ['class-1', 'class-2', 'class-3', 'class-4', 'class-5'].includes((user.userClass || '').toLowerCase().replace(/\s+/g, '-'));

    if (isClass1) {
        // Hide specific arena buttons
        ['btn-arena-quick', 'btn-arena-mixed', 'btn-arena-multi'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
        // Hide stats cards and breakdown
        const winrateCard = document.getElementById('stat-card-winrate');
        if (winrateCard) winrateCard.style.display = 'none';
        const breakdown = document.getElementById('quizzes-breakdown');
        if (breakdown) breakdown.style.display = 'none';

        // Hide "Mixed Subjects" tab in Single Player modal
        const mixedTab = document.getElementById('sp-tab-mixed');
        if (mixedTab) mixedTab.style.display = 'none';

        // Hide sidebar section labels that are now empty or irrelevant
        ['nav-label-records', 'nav-label-community'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
    } else {
        // Show buttons/stats if not class 1
        ['btn-arena-quick', 'btn-arena-mixed', 'btn-arena-multi'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = '';
        });
        const winrateCard = document.getElementById('stat-card-winrate');
        if (winrateCard) winrateCard.style.display = '';
        const breakdown = document.getElementById('quizzes-breakdown');
        if (breakdown) breakdown.style.display = '';

        const mixedTab = document.getElementById('sp-tab-mixed');
        if (mixedTab) mixedTab.style.display = '';

        ['nav-label-records', 'nav-label-community'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = '';
        });
    }

    // Badge visibility based on Young Learner status
    if (isYoungLearner) {
        ['badge-Math Wizard', 'badge-Super Reader', 'badge-Curious Explorer'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = '';
        });
        // Hide competitive/multiplayer-only badges
        ['badge-Warrior', 'badge-Champion', 'badge-First Blood', 'badge-Legend', 'badge-PvP Champion', 'badge-Study Beast'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
        const scholarBadge = document.getElementById('badge-Little Scholar');
        if (scholarBadge) scholarBadge.dataset.tip = "Reach 100 XP";
    } else {
        ['badge-Math Wizard', 'badge-Super Reader', 'badge-Curious Explorer'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
        });
        // Show competitive badges
        ['badge-Warrior', 'badge-Champion', 'badge-First Blood', 'badge-Legend', 'badge-PvP Champion', 'badge-Study Beast'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.style.display = '';
        });
        const scholarBadge = document.getElementById('badge-Little Scholar');
        if (scholarBadge) scholarBadge.dataset.tip = "Complete 10 Class 8 MCQs";
    }
} // end populateUserData

// Toggle quiz type breakdown on the stat card
window.toggleQuizBreakdown = function () {
    const panel = document.getElementById('quiz-breakdown');
    const chev = document.getElementById('quiz-chevron');
    if (!panel) return;
    const open = panel.style.display !== 'none';
    panel.style.display = open ? 'none' : 'block';
    if (chev) chev.style.transform = open ? '' : 'rotate(180deg)';
};

async function fetchLeaderboard() {
    const loader = document.getElementById('leaderboard-loader');
    const list = document.getElementById('leaderboard-list');
    const emptyMsg = document.getElementById('leaderboard-empty');
    const currentUser = JSON.parse(localStorage.getItem('user'));

    try {
        const classQuery = currentUser && currentUser.userClass ? `?targetClass=${encodeURIComponent(currentUser.userClass)}` : '';
        const res = await fetch(`/api/game/leaderboard${classQuery}`);
        const data = await res.json();

        // Update title to show filtered class
        const titleEl = document.getElementById('leaderboard-title');
        if (titleEl) {
            titleEl.innerHTML = `<i data-lucide="trophy" style="width:14px;height:14px;display:inline;vertical-align:middle;margin-right:5px;"></i> ${currentUser && currentUser.userClass ? currentUser.userClass : 'Live'} Leaderboard`;
            if (window.lucide) lucide.createIcons();
        }

        loader.style.display = 'none';

        if (data.length === 0) {
            emptyMsg.style.display = 'block';
        } else {
            list.style.display = 'block';
            list.innerHTML = '';
            data.forEach((p, index) => {
                const isMe = currentUser && (p._id === currentUser._id || p.username === currentUser.username);
                const item = document.createElement('div');
                item.className = `leaderboard-item ${isMe ? 'lb-me' : ''}`;
                if (isMe) item.style.background = 'rgba(74, 222, 128, 0.1)';

                item.innerHTML = `
                    <div class="lb-rank">#${index + 1}</div>
                    <div class="lb-user">
                        <div class="lb-avatar">${isMe ? '👤' : '👤'}</div>
                        <span>${p.username} <small style="color:#aaa;">(Lvl ${p.level})</small></span>
                    </div>
                    <div class="lb-xp">${p.xp} XP</div>
                `;
                list.appendChild(item);
            });
        }
    } catch (err) {
        console.error('Error fetching leaderboard', err);
        loader.style.display = 'none';
        emptyMsg.textContent = 'Failed to load leaderboard';
        emptyMsg.style.display = 'block';
    }
}

function setupInteractions() {
    // Theme Persistence
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    }

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const isDark = document.body.classList.contains('dark-theme');
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        });
    }

    // Notification Toggle
    const notifBtn = document.getElementById('notif-toggle');
    const notifDropdown = document.getElementById('notif-dropdown');

    if (notifBtn && notifDropdown) {
        notifBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            notifDropdown.classList.toggle('active');
            if (notifDropdown.classList.contains('active')) {
                markAllNotificationsAsRead();
            }
        });
    }

    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
        if (notifDropdown && !notifDropdown.contains(e.target) && e.target !== notifBtn) {
            notifDropdown.classList.remove('active');
        }
    });

    // Load Notifications on start
    renderNotifications();
    checkDailyChallengeStatus();


    // CLASS SELECTOR LOGIC (UI + API Save + Subject Refresh)
    const classSelect = document.getElementById('user-class-select');
    if (classSelect) {
        classSelect.addEventListener('change', async (e) => {
            const newClass = e.target.value;
            const loader = document.getElementById('class-saving-loader');
            if (loader) loader.style.display = 'inline-block';

            try {
                const token = localStorage.getItem('token');
                const res = await fetch('/api/user/update-class', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-auth-token': token
                    },
                    body: JSON.stringify({ userClass: newClass })
                });

                if (res.ok) {
                    const user = JSON.parse(localStorage.getItem('user'));
                    user.userClass = newClass;
                    localStorage.setItem('user', JSON.stringify(user));

                    if (window.updateSubjectDropdown) updateSubjectDropdown(newClass);
                    console.log('Class updated successfully to:', newClass);
                }
            } catch (err) {
                console.error('Update Class error:', err);
            } finally {
                if (loader) loader.style.display = 'none';
            }
        });
    }

    // Avatar Logic (Profile Modal) — Part 7: uses data-emoji attribute
    const avatars = document.querySelectorAll('.avatar-option');
    avatars.forEach(av => {
        av.addEventListener('click', () => {
            avatars.forEach(a => { a.classList.remove('selected'); a.style.outline = 'none'; });
            av.classList.add('selected');
            av.style.outline = '3px solid var(--primary)';

            const emoji = av.dataset.emoji || av.textContent.trim();

            // Instantly apply to nav header avatar circle
            const navAv = document.getElementById('nav-avatar');
            if (navAv) {
                navAv.textContent = emoji;
                navAv.style.background = av.style.background;
            }
            const profAv = document.getElementById('prof-modal-avatar-display');
            if (profAv) {
                profAv.textContent = emoji;
                profAv.style.background = av.style.background;
            }

            // Save avatar to localStorage
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            user.avatar = emoji;
            localStorage.setItem('user', JSON.stringify(user));

            // Save to server
            const token = localStorage.getItem('token');
            fetch('/api/user/update-class', { method: 'GET' }); // noop - use existing user/me endpoint check
            // (avatar save: just localStorage for now, server sync on next login)
        });
    });

    // Part 3: Password Form — real API call
    const pwdForm = document.getElementById('form-change-password');
    if (pwdForm) {
        pwdForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const currentPwd = document.getElementById('chg-current-pwd').value;
            const newPwd = document.getElementById('chg-new-pwd').value;
            const confirmPwd = document.getElementById('chg-confirm-pwd').value;
            const msgEl = document.getElementById('pwd-change-msg');

            if (newPwd !== confirmPwd) {
                if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = 'Passwords do not match.'; }
                return;
            }
            if (newPwd.length < 6) {
                if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = 'New password must be at least 6 characters.'; }
                return;
            }
            try {
                const token = localStorage.getItem('token');
                const res = await fetch('/api/user/change-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                    body: JSON.stringify({ currentPassword: currentPwd, newPassword: newPwd })
                });
                const data = await res.json();
                if (!res.ok) {
                    if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = data.msg || 'Failed to update password.'; }
                } else {
                    if (msgEl) { msgEl.style.color = '#4ade80'; msgEl.textContent = '✓ Password updated successfully!'; }
                    pwdForm.reset();
                }
            } catch (err) {
                if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = 'Server error. Please try again.'; }
            }
        });
    }
}

// ==========================
// NOTIFICATION SYSTEM
// ==========================
window.addNotification = function (title, message, type = 'info', icon = '🔔') {
    const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    const newNotif = {
        id: Date.now(),
        title,
        message,
        type,
        icon,
        time: new Date().toISOString(),
        unread: true
    };

    notifications.unshift(newNotif);
    // Keep only last 20
    localStorage.setItem('notifications', JSON.stringify(notifications.slice(0, 20)));
    renderNotifications();
};

function renderNotifications() {
    const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    const list = document.getElementById('notif-list');
    const badge = document.getElementById('notif-badge');

    if (!list) return;

    const unreadCount = notifications.filter(n => n.unread).length;
    if (badge) {
        if (badge.textContent !== String(unreadCount)) {
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'flex' : 'none';
        }
    }

    const html = notifications.length === 0
        ? '<p class="empty-msg">No new notifications</p>'
        : notifications.map(n => `
            <div class="notif-item ${n.unread ? 'unread' : ''}">
                <strong class="notif-title">${n.icon} ${n.title}</strong>
                <p class="notif-text">${n.message}</p>
            </div>
        `).join('');

    list.innerHTML = html;
}

window.markAsRead = function (id) {
    let notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    notifications = notifications.map(n => n.id === id ? { ...n, unread: false } : n);
    localStorage.setItem('notifications', JSON.stringify(notifications));
    renderNotifications();
};

window.markAllNotificationsAsRead = function () {
    let notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
    notifications = notifications.map(n => ({ ...n, unread: false }));
    localStorage.setItem('notifications', JSON.stringify(notifications));
    renderNotifications();
};

window.clearAllNotifications = function () {
    localStorage.setItem('notifications', '[]');
    renderNotifications();
};

function checkDailyChallengeStatus() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const lastDate = user.lastDailyChallengeDate ? new Date(user.lastDailyChallengeDate) : null;
    const today = new Date();

    if (!lastDate || lastDate.toDateString() !== today.toDateString()) {
        const notifications = JSON.parse(localStorage.getItem('notifications') || '[]');
        const exists = notifications.some(n => n.title === 'Daily Challenge Available');
        if (!exists) {
            window.addNotification('Daily Challenge Available', 'Battle your daily challenge and earn extra XP!', 'challenge', '🏆');
        }
    }
}

// ============================
// SUBJECT LOADER SYSTEM
// ============================
const SUBJECTS_BY_CLASS = {
    'class-8': ['Mathematics', 'Science', 'History', 'Geography', 'Political Science', 'English'],
    'class-9': ['Mathematics', 'Science', 'History', 'Geography', 'Political Science', 'Economics', 'English'],
    'class-10': ['Mathematics', 'Science', 'History', 'Geography', 'Political Science', 'Economics', 'English'],
    'class-11-science': ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'English'],
    'class-11-commerce': ['Accountancy', 'Business Studies', 'Economics', 'Mathematics', 'English'],
    'class-11-humanities': ['History', 'Geography', 'Political Science', 'Sociology', 'Psychology', 'English'],
    'class-12-science': ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'English'],
    'class-12-commerce': ['Accountancy', 'Business Studies', 'Economics', 'Mathematics', 'English'],
    'class-12-humanities': ['History', 'Geography', 'Political Science', 'Sociology', 'Psychology', 'English'],
    'nursery': ['English', 'Mathematics', 'EVS', 'Hindi'],
    'lkg': ['English', 'Mathematics', 'EVS', 'Hindi'],
    'ukg': ['English', 'Mathematics', 'EVS', 'Hindi'],
    'class-1': ['Language', 'Mathematics', 'Environmental Studies', 'Art & Craft', 'Music & Rhymes', 'Cognitive Skills', 'Social & Emotional'],
    'class-2': ['Language (English)', 'Mathematics', 'Environmental Studies', 'Art', 'PE', 'Moral Science / Value Education'],
    'class-3': ['Language (English)', 'Mathematics', 'Science', 'Social Studies', 'Computer', 'Art', 'Music'],
    'class-4': ['Language (English)', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'PE', 'Value Education / Life Skills'],
    'class-5': ['Language (English)', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'PE', 'Value Education'],
    'class-6': ['English', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'Music', 'PE', 'Value Education'],
    'class-7': ['English', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'Music', 'PE', 'Value Education']
};

window.updateSubjectDropdown = function updateSubjectDropdown(userClass) {
    const selects = ['sp-page-subject', 'qm-setup-subject', 'mp-setup-subject', 'setup-subject'];
    const key = (userClass || '').toLowerCase().replace(/\s+/g, '-');

    let subjects = [];

    // Special handling for hardcoded grades to ensure subjects match the static pool
    const hardcodedMatch = (userClass || '').match(/^Class\s*(\d+)/i);
    if (hardcodedMatch) {
        const grade = parseInt(hardcodedMatch[1]);
        if (grade === 1) {
            subjects = ['Language', 'Mathematics', 'Environmental Studies', 'Art & Craft', 'Music & Rhymes', 'Cognitive Skills', 'Social & Emotional'];
        } else if (grade === 2) {
            subjects = ['Language (English)', 'Mathematics', 'Environmental Studies', 'Art', 'PE', 'Moral Science / Value Education'];
        } else if (grade === 3) {
            subjects = ['Language (English)', 'Mathematics', 'Science', 'Social Studies', 'Computer', 'Art', 'Music'];
        } else if (grade === 4) {
            subjects = ['Language (English)', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'PE', 'Value Education / Life Skills'];
        } else if (grade === 5) {
            subjects = ['Language (English)', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'PE', 'Value Education'];
        } else if (grade === 6 || grade === 7) {
            subjects = ['English', 'Mathematics', 'Science', 'Social Studies', 'Computer Science', 'Art', 'Music', 'PE', 'Value Education'];
        } else if (key === 'class-8') {
            subjects = ['Mathematics', 'Science', 'History', 'Geography', 'Political Science', 'English'];
        } else if (key === 'class-9') {
            subjects = ['Mathematics', 'Science', 'History', 'Geography', 'Political Science', 'Economics', 'English'];
        } else if (key === 'class-10') {
            subjects = ['Mathematics', 'Science', 'History', 'Geography', 'Political Science', 'Economics', 'English'];
        } else if (key === 'class-11-science') {
            subjects = ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'English'];
        } else if (key === 'class-11-commerce') {
            subjects = ['Accountancy', 'Business Studies', 'Economics', 'Mathematics', 'English'];
        } else if (key === 'class-11-humanities') {
            subjects = ['History', 'Geography', 'Political Science', 'Sociology', 'Psychology', 'English'];
        } else if (key === 'class-12-science') {
            subjects = ['Physics', 'Chemistry', 'Biology', 'Mathematics', 'English'];
        } else if (key === 'class-12-commerce') {
            subjects = ['Accountancy', 'Business Studies', 'Economics', 'Mathematics', 'English'];
        } else if (key === 'class-12-humanities') {
            subjects = ['History', 'Geography', 'Political Science', 'Sociology', 'Psychology', 'English'];
        }
    } else if (window.CURRICULUM_DATA && window.CURRICULUM_DATA[userClass] && window.CURRICULUM_DATA[userClass].subjects) {
        // Try to get from Learn Zone sources first for consistency
        subjects = window.CURRICULUM_DATA[userClass].subjects.map(s => {
            // Clean up "Social Science – " or "English – " prefix for quiz dropdowns
            return s.name.replace(/^Social Science\s*[–-]\s*/i, '')
                .replace(/^English\s*[–-]\s*/i, 'English')
                .replace(/^Civics$/i, 'Political Science');
        });
    } else if (window.classSubjectMapping && window.classSubjectMapping[userClass]) {
        subjects = window.classSubjectMapping[userClass];
    } else if (typeof classSubjectMapping !== 'undefined' && classSubjectMapping[userClass]) {
        subjects = classSubjectMapping[userClass];
    } else {
        // Fallback to local map
        subjects = SUBJECTS_BY_CLASS[key] || [];
    }
    
    // Ensure unique subjects and remove any falsy values
    subjects = [...new Set(subjects)].filter(Boolean);

    selects.forEach(id => {
        const nodes = document.querySelectorAll(`[id="${id}"]`);
        if (!nodes.length) return;
        nodes.forEach(select => {
            select.innerHTML = '<option value="" disabled selected>Select Subject</option>';

            // Quick, Multi, and Setup (Modal) can have "Mixed"
            if (id !== 'sp-page-subject' && id !== 'setup-subject') {
                const mixOpt = document.createElement('option');
                mixOpt.value = 'Mixed';
                mixOpt.textContent = 'Mixed Subjects';
                select.appendChild(mixOpt);
            }

            subjects.forEach(sub => {
                const opt = document.createElement('option');
                opt.value = sub;
                opt.textContent = sub;
                select.appendChild(opt);
            });
        });
    });
};

// ==========================
// DAILY CHALLENGE & MIXED SUBJECTS
// ==========================
window.startStudyMode = function () {
    window.openModal('singleplayer-modal', 'study');
};

window.startDailyChallenge = async function () {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    if (!user) return alert('Session invalid.');

    const dailyBanner = document.getElementById('daily-banner');
    const targetClass = user.userClass || document.getElementById('user-class-select')?.value || 'Class 1';

    if (user.lastDailyPlayed) {
        const lastDate = new Date(user.lastDailyPlayed);
        const today = new Date();
        if (lastDate.toDateString() === today.toDateString()) {
            return alert("You've already played your Daily Challenge today! Come back tomorrow.");
        }
    }

    const dailyBtn = document.querySelector('.column-right .clickable-glow');
    if (dailyBtn) dailyBtn.style.opacity = '0.5';

    try {
        console.log('[DailyChallenge] launching daily quiz for', targetClass);
        if (window.joinSocketGame) {
            window.joinSocketGame('daily', null, { targetClass });
        } else if (typeof joinSocketGame === 'function') {
            joinSocketGame('daily', null, { targetClass });
        } else {
            throw new Error('Quiz engine unavailable.');
        }

        if (dailyBanner) {
            dailyBanner.style.display = 'none';
        }
    } catch (err) {
        console.error('Error starting daily challenge', err);
        if (dailyBanner) {
            dailyBanner.style.display = 'block';
        }
        alert('Failed to start Daily Challenge. Please try again.');
    } finally {
        if (dailyBtn) dailyBtn.style.opacity = '1';
    }
};

// ── Battle History ──
const HISTORY_MODE_META = {
    single: { label: 'Solo Practice', color: '#818cf8', icon: '🎮' },
    study: { label: 'Mixed Subjects', color: '#34d399', icon: '📚' },
    daily: { label: 'Daily Challenge', color: '#f59e0b', icon: '📅' },
    pvp: { label: 'PvP Duel', color: '#f87171', icon: '⚔️' },
    normal: { label: 'Large Room', color: '#c084fc', icon: '🏟️' },
    quick: { label: 'Quick Room', color: '#fbbf24', icon: '⚡' }
};

function historyDiffColor(diff) {
    if (diff === 'Easy') return '#34d399';
    if (diff === 'Hard') return '#f87171';
    return '#fbbf24';
}

function historyStats(list) {
    const played = list.length;
    const wins = list.filter(h => h.isWin || h.rank === 1).length;
    const totalXP = list.reduce((s, h) => s + (h.xpEarned || 0), 0);
    const avgAcc = played > 0 ? (list.reduce((s, h) => {
        const t = (h.correctAnswers || 0) + (h.wrongAnswers || 0);
        return s + (t > 0 ? ((h.correctAnswers || 0) / t) * 100 : 0);
    }, 0) / played) : 0;
    return { played, wins, totalXP, avgAcc };
}

function renderHistorySummary(stats) {
    return `
    <div style="display:grid; grid-template-columns:repeat(4, minmax(120px, 1fr)); gap:0.65rem; margin-bottom:1rem;">
        <div style="background:rgba(255,255,255,0.04); border:1px solid var(--border); border-radius:12px; padding:0.8rem 0.7rem; text-align:center;">
            <div style="font-size:1.25rem; font-weight:800; font-family:var(--font-head);">${stats.played}</div>
            <div style="font-size:0.66rem; color:var(--text-muted); text-transform:uppercase;">Matches</div>
        </div>
        <div style="background:rgba(74,222,128,0.08); border:1px solid rgba(74,222,128,0.22); border-radius:12px; padding:0.8rem 0.7rem; text-align:center;">
            <div style="font-size:1.25rem; font-weight:800; font-family:var(--font-head); color:#4ade80;">${stats.wins}</div>
            <div style="font-size:0.66rem; color:var(--text-muted); text-transform:uppercase;">Wins</div>
        </div>
        <div style="background:rgba(251,191,36,0.08); border:1px solid rgba(251,191,36,0.22); border-radius:12px; padding:0.8rem 0.7rem; text-align:center;">
            <div style="font-size:1.25rem; font-weight:800; font-family:var(--font-head); color:#fbbf24;">+${stats.totalXP}</div>
            <div style="font-size:0.66rem; color:var(--text-muted); text-transform:uppercase;">XP Earned</div>
        </div>
        <div style="background:rgba(34,211,238,0.08); border:1px solid rgba(34,211,238,0.22); border-radius:12px; padding:0.8rem 0.7rem; text-align:center;">
            <div style="font-size:1.25rem; font-weight:800; font-family:var(--font-head); color:#22d3ee;">${Math.round(stats.avgAcc)}%</div>
            <div style="font-size:0.66rem; color:var(--text-muted); text-transform:uppercase;">Avg Accuracy</div>
        </div>
    </div>`;
}

function renderHistoryMatchCard(h) {
    const meta = HISTORY_MODE_META[h.mode] || { label: h.mode || 'Quiz', color: '#818cf8', icon: '🎮' };
    const correct = h.correctAnswers || 0;
    const wrong = h.wrongAnswers || 0;
    const attempted = correct + wrong;
    const totalQ = h.totalQuestions || attempted || 0;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const won = h.isWin || (h.rank === 1 && (h.totalPlayers || 1) > 1);

    const dateObj = h.date ? new Date(h.date) : null;
    const dateStr = dateObj ? dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) : '—';
    const timeStr = dateObj ? dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';

    const diff = h.difficulty || 'Medium';
    const diffColor = historyDiffColor(diff);
    const resultColor = won ? '#10b981' : ((h.totalPlayers || 1) > 1 ? '#ef4444' : '#94a3b8');

    return `
    <div class="history-item-premium" style="background:rgba(255,255,255,0.02); border:1px solid rgba(255,255,255,0.06); border-radius:16px; padding:1.25rem; margin-bottom:0.75rem; transition:all 0.2s; position:relative; overflow:hidden;">
        <div style="position:absolute; left:0; top:0; bottom:0; width:4px; background:${resultColor}; opacity:0.8;"></div>
        
        <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:1rem;">
            <!-- Left Info -->
            <div style="display:flex; align-items:center; gap:1rem; flex:1; min-width:200px;">
                <div style="width:48px; height:48px; border-radius:12px; background:rgba(255,255,255,0.04); display:flex; align-items:center; justify-content:center; font-size:1.5rem; border:1px solid rgba(255,255,255,0.08);">
                    ${meta.icon}
                </div>
                <div style="min-width: 0; flex: 1;">
                    <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.15rem; flex-wrap: wrap;">
                        <span style="font-weight:700; color:white; font-size:0.95rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 150px;">${h.subject || 'Mixed Subject'}</span>
                        <span style="font-size:0.65rem; padding:1px 8px; border-radius:20px; background:${meta.color}1a; color:${meta.color}; border:1px solid ${meta.color}33; font-weight:700; text-transform:uppercase; white-space: nowrap;">${meta.label}</span>
                    </div>
                    <div style="display:flex; align-items:center; gap:0.6rem; font-size:0.75rem; color:var(--text-muted);">
                        <span style="white-space: nowrap;">${dateStr} · ${timeStr}</span>
                        <span style="width:3px; height:3px; background:rgba(255,255,255,0.2); border-radius:50%;"></span>
                        <span style="color:${diffColor}">${diff}</span>
                    </div>
                </div>
            </div>

            <!-- Stats Grid -->
            <div style="display:flex; align-items:center; gap:1.25rem; flex-wrap:wrap; justify-content: flex-end;">
                <div style="text-align:center;">
                    <div style="font-size:0.65rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.5px; margin-bottom:0.15rem;">Accuracy</div>
                    <div style="font-size:1.1rem; font-weight:800; color:${accuracy > 70 ? '#10b981' : (accuracy > 40 ? '#eab308' : '#ef4444')};">${accuracy}%</div>
                </div>
                <div style="text-align:center;">
                    <div style="font-size:0.65rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.5px; margin-bottom:0.15rem;">Score</div>
                    <div style="font-size:1.1rem; font-weight:800; color:white;">${correct}/${totalQ}</div>
                </div>
                <div style="text-align:center; min-width:80px;">
                    <div style="font-size:0.65rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.5px; margin-bottom:0.15rem;">Result</div>
                    <div style="font-size:0.85rem; font-weight:800; color:${resultColor}; letter-spacing:0.5px;">${won ? 'VICTORY' : ((h.totalPlayers || 1) > 1 ? 'DEFEAT' : 'PRACTICE')}</div>
                </div>
                <div style="text-align:center; background:rgba(168,85,247,0.1); border:1px solid rgba(168,85,247,0.2); border-radius:10px; padding:0.4rem 0.75rem; min-width: 70px;">
                    <div style="font-size:0.6rem; color:#a855f7; text-transform:uppercase; font-weight:700;">XP Earned</div>
                    <div style="font-size:1rem; font-weight:800; color:#c084fc;">+${h.xpEarned || 0}</div>
                </div>
            </div>
        </div>
    </div>`;
}

function renderHistoryList(list) {
    if (!list || list.length === 0) {
        return `<div style="text-align:center; padding:2.25rem 1rem;">
            <div style="font-size:2rem;">🎮</div>
            <div style="font-size:0.9rem; font-weight:700; margin-top:0.4rem;">No matches yet</div>
            <div style="font-size:0.78rem; color:var(--text-muted); margin-top:0.2rem;">Play a match to build your battle history.</div>
        </div>`;
    }
    const stats = historyStats(list);
    const cards = list.map(renderHistoryMatchCard).join('');
    return `${renderHistorySummary(stats)}<div style="display:flex; flex-direction:column; gap:0.65rem;">${cards}</div>`;
}

window.fetchAndRenderHistory = async function () {
    const containers = [
        document.getElementById('history-block-body'),
        document.getElementById('history-modal-body')
    ].filter(Boolean);
    containers.forEach(c => c.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:1.5rem;">Loading history...</p>');

    try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/user/history', { headers: { 'x-auth-token': token } });
        if (!res.ok) throw new Error('Failed');
        const history = await res.json();
        const html = renderHistoryList(history);
        containers.forEach(c => c.innerHTML = html);
    } catch (err) {
        containers.forEach(c => c.innerHTML = '<p style="text-align:center;color:#f87171;padding:1.5rem;">Failed to load history.</p>');
    }
};

window.renderFilteredHistory = async function (containerId, modes) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '<p style="text-align:center; color:var(--text-muted); padding:1.25rem;">Loading...</p>';
    try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/user/history', { headers: { 'x-auth-token': token } });
        if (!res.ok) throw new Error('Failed');
        const all = await res.json();
        const list = all.filter(h => modes.includes(h.mode));
        container.innerHTML = renderHistoryList(list);
    } catch (err) {
        container.innerHTML = '<p style="text-align:center;color:#f87171;padding:1.5rem;">Failed to load history.</p>';
    }
};


function openProfileModal() {
    document.getElementById('profile-modal').classList.add('active');
}

function closeProfileModal() {
    document.getElementById('profile-modal').classList.remove('active');
}


// Change Name
window.changeName = async function () {
    const input = document.getElementById('chg-name');
    const msgEl = document.getElementById('name-change-msg');
    const newName = input ? input.value.trim() : '';

    if (!newName || newName.length < 2) {
        if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = 'Name must be at least 2 characters.'; }
        return;
    }
    try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/user/change-name', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
            body: JSON.stringify({ newName })
        });
        const data = await res.json();
        if (!res.ok) {
            if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = data.msg || 'Failed to update name.'; }
        } else {
            if (msgEl) { msgEl.style.color = '#4ade80'; msgEl.textContent = '✓ Name updated successfully!'; }
            if (input) input.value = '';
            // Update localStorage & UI
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            user.username = data.username;
            localStorage.setItem('user', JSON.stringify(user));
            document.getElementById('prof-username').textContent = data.username;
            document.getElementById('welcome-msg').textContent = `Welcome back, ${data.username}`;
            const pdName = document.getElementById('pd-name');
            if (pdName) pdName.textContent = data.username;
            const sidebarName = document.getElementById('sidebar-username');
            if (sidebarName) sidebarName.textContent = data.username;
        }
    } catch (err) {
        if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = 'Server error. Please try again.'; }
    }
};

// Backward compat alias
window.changeUsername = window.changeName;

// Change Email
window.changeEmail = async function () {
    const emailInput = document.getElementById('chg-email');
    const pwdInput = document.getElementById('chg-email-pwd');
    const msgEl = document.getElementById('email-change-msg');
    const newEmail = emailInput ? emailInput.value.trim() : '';
    const currentPassword = pwdInput ? pwdInput.value : '';

    if (!newEmail || !newEmail.includes('@')) {
        if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = 'Please enter a valid email address.'; }
        return;
    }
    if (!currentPassword) {
        if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = 'Enter your current password to confirm.'; }
        return;
    }
    try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/user/change-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
            body: JSON.stringify({ newEmail, currentPassword })
        });
        const data = await res.json();
        if (!res.ok) {
            if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = data.msg || 'Failed to update email.'; }
        } else {
            if (msgEl) { msgEl.style.color = '#4ade80'; msgEl.textContent = '✓ Email updated successfully!'; }
            if (emailInput) emailInput.value = '';
            if (pwdInput) pwdInput.value = '';
            // Update localStorage & UI
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            user.email = data.email;
            localStorage.setItem('user', JSON.stringify(user));
            document.getElementById('prof-email').textContent = data.email;
            const pdUsername = document.getElementById('pd-username');
            if (pdUsername) pdUsername.textContent = data.email;
        }
    } catch (err) {
        if (msgEl) { msgEl.style.color = '#ef4444'; msgEl.textContent = 'Server error. Please try again.'; }
    }
};

window.logoutUser = function () {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/index.html';
};

// Expose legacy logout for compatibility if used elsewhere
window.logout = window.logoutUser;

function renderCurriculum(userClass) {
    const container = document.getElementById('curriculum-content');
    const subtitle = document.getElementById('curriculum-class-subtitle');
    if (!container) return;

    if (subtitle) subtitle.textContent = `Syllabus overview for ${userClass}`;

    const data = window.CURRICULUM_DATA ? window.CURRICULUM_DATA[userClass] : null;

    if (!data) {
        container.innerHTML = `
            <div class="glass-card" style="text-align:center; padding:3rem;">
                <div style="font-size:3rem; margin-bottom:1rem;">📚</div>
                <h3 style="color:var(--text-muted);">Curriculum data for ${userClass} is currently being updated.</h3>
                <p style="color:var(--text-muted); font-size:0.9rem;">Check back soon for the full syllabus!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = data.subjects.map(subject => `
        <div class="glass-card curriculum-subject-card" style="padding: 0; overflow: hidden;">
            <div style="padding: 1.5rem; background: rgba(255,255,255,0.03); border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 1rem;">
                <div style="font-size: 2rem; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; background: rgba(168, 85, 247, 0.1); border-radius: 12px; border: 1px solid rgba(168, 85, 247, 0.2);">${subject.icon}</div>
                <div>
                    <h3 style="margin: 0; font-size: 1.25rem; color: var(--text);">${subject.name}</h3>
                    <p style="margin: 0; font-size: 0.85rem; color: var(--text-muted);">${subject.chapters.length} Chapters</p>
                </div>
            </div>
            <div style="padding: 1.5rem; display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem;">
                ${subject.chapters.map((ch, idx) => `
                    <div style="display: flex; align-items: center; gap: 0.85rem; padding: 0.75rem 1rem; background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: 10px; transition: all 0.2s; cursor: default;">
                        <span style="font-family: var(--font-head); font-weight: 800; color: var(--primary); opacity: 0.5; font-size: 0.75rem; width: 20px;">${String(idx + 1).padStart(2, '0')}</span>
                        <span style="font-size: 0.9rem; color: var(--text-soft); font-weight: 500;">${ch}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
}
