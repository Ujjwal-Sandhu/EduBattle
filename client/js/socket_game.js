const socket = io();
window.eduSocket = socket;

function animateValue(id, start, end, duration, prefix = "") {
    const obj = document.getElementById(id);
    if (!obj) return;
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const val = Math.floor(progress * (end - start) + start);
        obj.innerHTML = prefix + val;
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

let currentRoomCode = null;
let currentQuestionTime = 60;
let timerInterval = null;
let endQuizSafetyTimer = null;
let selectedCreateRoomMode = null;

// ========================
// CLIENT QUIZ STATE
// ========================
let currentQuestionIndex = 0;
let totalQuestions = 0;
let userAnswers = [];          // { answerIndex, questionText, options, timeRemaining }
let currentQuestionData = null; // Full question data from server
let quizEnded = false;         // Guard to prevent double endQuiz()
let questionNarrationToken = 0;
let isQuestionNarrating = false;

// ========================
// UI Interop Functions
// ========================

// Add to window namespace so dashboard inline onclicks see them
window.openModal = function(modalId, mode = null) {
    document.getElementById(modalId).classList.add('active');
    
    // CRITICAL FIX: Always read class from UI selector first, then localStorage fallback
    const u = JSON.parse(localStorage.getItem('user') || '{}');
    const classSelectEl = document.getElementById('user-class-select');
    const currentClass = (classSelectEl && classSelectEl.value) || u.userClass || 'Class 10';
    
    // Sync localStorage if UI has a newer value
    if (currentClass && currentClass !== u.userClass) {
        u.userClass = currentClass;
        localStorage.setItem('user', JSON.stringify(u));
    }

    if (window.updateSubjectDropdown) window.updateSubjectDropdown(currentClass);

    // PART 1: Handle singleplayer-modal — switch to correct tab
    if (modalId === 'singleplayer-modal') {
        // 'study' mode → Mixed Subjects tab, anything else → Single Subject tab
        if (window.spSwitchTab) {
            window.spSwitchTab(mode === 'study' ? 'mixed' : 'single');
        }
        // Always reset selections when opening
        if (window.resetModalSelections) window.resetModalSelections();
    }
};


window.closeModal = function(modalId) {
    document.getElementById(modalId).classList.remove('active');
};

window.startQuickMatch = function() {
    const subject = document.getElementById('qm-setup-subject').value;
    if (!subject) return alert('Please select a subject or Mixed Subjects');
    closeModal('quick-match-modal');
    joinSocketGame('quick', null, { subject });
};

window.startGameCustom = function() {
    const mode = document.getElementById('setup-mode').value;
    let subject = document.getElementById('setup-subject').value;
    const difficulty = document.getElementById('setup-difficulty').value;
    const numQ = document.getElementById('setup-num-q').value;
    const errEl = document.getElementById('sp-modal-error');

    // Validate subject (single mode only)
    if (mode === 'single' && !subject) {
        if (errEl) { errEl.textContent = '⚠️ Please select a subject first.'; errEl.style.display = 'block'; }
        return;
    }
    // Validate difficulty
    if (!difficulty) {
        if (errEl) { errEl.textContent = '⚠️ Please choose a difficulty level.'; errEl.style.display = 'block'; }
        return;
    }
    // Validate number of questions
    if (!numQ) {
        if (errEl) { errEl.textContent = '⚠️ Please choose the number of questions.'; errEl.style.display = 'block'; }
        return;
    }

    console.log('[startGameCustom] mode:', mode, '| subject:', subject, '| difficulty:', difficulty, '| numQ:', numQ);
    closeModal('singleplayer-modal');
    joinSocketGame(mode, null, { subject, difficulty, numQuestions: numQ });
};


// startStudyMode is now handled by openModal('singleplayer-modal', 'study') -> startGameCustom()

window.createRoom = function(mode) {
    const subject = document.getElementById('mp-setup-subject').value;
    if (!subject) return alert('Please select a subject or Mixed Subjects');
    closeModal('multiplayer-modal');
    joinSocketGame(mode, null, { subject });
};

window.selectCreateRoomMode = function(mode) {
    selectedCreateRoomMode = mode;
    const pvpBtn = document.getElementById('room-type-pvp');
    const normalBtn = document.getElementById('room-type-normal');
    const startBtn = document.getElementById('start-room-btn');

    if (pvpBtn) pvpBtn.classList.toggle('active', mode === 'pvp');
    if (normalBtn) normalBtn.classList.toggle('active', mode === 'normal');
    if (startBtn) startBtn.disabled = false;
};

window.startSelectedRoom = function() {
    if (!selectedCreateRoomMode) return alert('Please choose a room type first');
    createRoom(selectedCreateRoomMode);
};

window.joinRoomFromInput = function() {
    const code = document.getElementById('join-room-code').value.trim().toUpperCase();
    if (!code) return alert('Enter a valid code');
    closeModal('multiplayer-modal');
    joinSocketGame('normal', code);
};

window.leaveLobby = function() {
    // BUG 2 FIX: Emit leaveRoom so backend cleans up — no ghost room, no delayed auto-start
    if (currentRoomCode) {
        socket.emit('leaveRoom', { roomCode: currentRoomCode });
        console.log('[leaveLobby] Emitted leaveRoom for:', currentRoomCode);
    }
    currentRoomCode = null;
    window.showScreen('dashboard-screen');
};

window.emitStartMatch = function() {
    if (currentRoomCode) socket.emit('startMatch', currentRoomCode);
};

// BUG 2 FIX: leaveQuiz — exits active quiz and returns to dashboard (never login page)
window.leaveQuiz = function() {
    clearInterval(timerInterval);
    clearTimeout(endQuizSafetyTimer);
    stopQuestionNarration();
    hideSoloLoadingOverlay();

    // Tell backend to clean up this player's slot in the room
    if (currentRoomCode) {
        socket.emit('leaveRoom', { roomCode: currentRoomCode });
        console.log('[leaveQuiz] Emitted leaveRoom for:', currentRoomCode);
        currentRoomCode = null;
    }

    quizEnded = true;
    window.showScreen('dashboard-screen');
    if (window.fetchAndRenderHistory) window.fetchAndRenderHistory();
    const freshUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (window.populateUserData) window.populateUserData(freshUser);
};

// PART 2/3: Session protection — always return to dashboard, never force-logout on back
window.returnToDashboard = function() {
    hideSoloLoadingOverlay();
    stopQuestionNarration();
    if (currentRoomCode) {
        socket.emit('leaveRoom', { roomCode: currentRoomCode });
        currentRoomCode = null;
    }
    window.showScreen('dashboard-screen');
    if (window.fetchAndRenderHistory) window.fetchAndRenderHistory();
    const freshUser = JSON.parse(localStorage.getItem('user') || '{}');
    if (window.populateUserData) window.populateUserData(freshUser);
};

// PART 6: Change Username
window.changeUsername = async function() {
    const newUsername = document.getElementById('chg-username').value.trim();
    const msgEl = document.getElementById('username-change-msg');
    const btn = document.getElementById('btn-save-username');
    if (!newUsername || newUsername.length < 3) {
        msgEl.style.color = '#ef4444';
        msgEl.textContent = 'Username must be at least 3 characters.';
        return;
    }
    btn.disabled = true;
    btn.textContent = 'Saving...';
    try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/user/change-username', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
            body: JSON.stringify({ newUsername })
        });
        const data = await res.json();
        if (!res.ok) {
            msgEl.style.color = '#ef4444';
            msgEl.textContent = data.msg || 'Failed to update username.';
        } else {
            msgEl.style.color = '#4ade80';
            msgEl.textContent = '✓ Username updated to: ' + data.username;
            // Update localStorage and UI immediately
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            user.username = data.username;
            localStorage.setItem('user', JSON.stringify(user));
            const profUsername = document.getElementById('prof-username');
            if (profUsername) profUsername.textContent = data.username;
            const welcomeEl = document.getElementById('welcome-msg');
            if (welcomeEl) welcomeEl.textContent = 'Welcome back, ' + data.username + '! 🚀';
            document.getElementById('chg-username').value = '';
        }
    } catch (err) {
        msgEl.style.color = '#ef4444';
        msgEl.textContent = 'Server error. Please try again.';
    } finally {
        btn.disabled = false;
        btn.textContent = 'Save';
    }
};

// Listen for Live User Update specifically via server emit
socket.on('liveUserUpdate', (updatedData) => {
    const oldUser = JSON.parse(localStorage.getItem('user') || '{}');
    localStorage.setItem('user', JSON.stringify(updatedData));
    
    if (window.populateUserData) window.populateUserData(updatedData);

    // Check for Level Up
    if (updatedData.level > oldUser.level) {
        if (window.addNotification) {
            window.addNotification('Level Up! 🎖️', `Congratulations! You've reached Level ${updatedData.level}.`, 'success', '🎉');
        }
    }

    // Check for New Badges
    const oldBadges = oldUser.badges || [];
    const newBadges = updatedData.badges || [];
    newBadges.forEach(badge => {
        if (!oldBadges.includes(badge)) {
            if (window.addNotification) {
                window.addNotification('New Badge Unlocked! 🏅', `You've earned the "${badge.charAt(0).toUpperCase() + badge.slice(1)}" badge.`, 'badge', '⭐');
            }
        }
    });

    // Check for Streak Milestones (if changed)
    if (updatedData.streak > oldUser.streak) {
        if (window.addNotification) {
            window.addNotification('Streak Active! 🔥', `You are on a ${updatedData.streak} day streak!`, 'streak', '⚡');
        }
    }

    // Check for XP Milestones
    const oldXP = oldUser.xp || 0;
    const newXP = updatedData.xp || 0;
    const milestone = 1000;
    if (Math.floor(newXP / milestone) > Math.floor(oldXP / milestone)) {
        if (window.addNotification) {
            const level = Math.floor(newXP / milestone);
            window.addNotification('XP Milestone! 💎', `You've surpassed ${level * milestone} total XP!`, 'info', '📈');
        }
    }
});


// ========================
// Core Game Logic
// ========================

function joinSocketGame(mode, roomCode = null, extraParams = {}) {
    console.log('[joinSocketGame] CALLED with mode:', mode, '| extraParams:', extraParams);
    const userStr = localStorage.getItem('user');
    if (!userStr) { window.location.href = '/index.html'; return; }
    
    const user = JSON.parse(userStr);
    console.log('[joinSocketGame] user.userClass:', user.userClass, '| extraParams.targetClass:', extraParams.targetClass);
    
    // CRITICAL: Ensure userClass is always set before starting any quiz
    const targetClass = user.userClass || extraParams.targetClass;
    if (!targetClass) {
        alert('⚠️ Please select your Class first from the dashboard before starting a quiz!\n\nLook for the class dropdown in the top section of the dashboard.');
        return;
    }

    // Update localStorage if class was found in extraParams
    if (!user.userClass && targetClass) {
        user.userClass = targetClass;
        localStorage.setItem('user', JSON.stringify(user));
    }

    // FIX #3: Do NOT show game-screen before gameStarted arrives.
    // For solo modes, show a full-screen loading overlay instead.
    if (mode === 'single' || mode === 'study' || mode === 'daily') {
        // Show dashboard-screen but overlay a loading indicator
        // (game-screen will be shown only when gameStarted event fires)
        showSoloLoadingOverlay();
    } else {
        // Show lobby screen for multiplayer modes
        window.showScreen('lobby-screen');
        document.getElementById('lobby-status-msg').textContent = 'Connecting to server...';
        document.getElementById('lobby-players-list').innerHTML = '';
        
        const lobbyCodeDisplay = document.getElementById('lobby-code-display');
        const gameLeaderboard = document.getElementById('game-live-leaderboard');
        if(lobbyCodeDisplay) lobbyCodeDisplay.parentElement.style.display = 'block';
        if(gameLeaderboard) gameLeaderboard.style.display = 'block';
    }

    console.log('[joinSocketGame] Emitting joinRoom with targetClass:', targetClass, '| subject:', extraParams.subject);
    socket.emit('joinRoom', {
        mode,
        roomCode,
        userId: user.id || user._id, 
        username: user.username,
        targetClass: targetClass,
        ...extraParams
    });
}
window.joinSocketGame = joinSocketGame; // expose globally for Daily Challenge

// FIX #3 Helper: Show a full-screen loading overlay without switching to game-screen
function showSoloLoadingOverlay() {
    let overlay = document.getElementById('solo-loading-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'solo-loading-overlay';
        overlay.style.cssText = [
            'position:fixed', 'top:0', 'left:0', 'width:100%', 'height:100%',
            'background:var(--bg-gradient, #0f0f1a)',
            'z-index:9999',
            'display:flex', 'flex-direction:column',
            'align-items:center', 'justify-content:center',
            'gap:1.5rem'
        ].join(';');
        overlay.innerHTML = `
            <div style="width:60px;height:60px;border:4px solid rgba(255,255,255,0.1);border-top-color:var(--primary,#4ade80);border-radius:50%;animation:spin 0.8s linear infinite;"></div>
            <p style="color:white;font-size:1.4rem;font-weight:700;font-family:Outfit,sans-serif;">Loading Match...</p>
            <p style="color:rgba(255,255,255,0.5);font-size:0.9rem;">Fetching questions from server</p>
        `;
        // Inject spin keyframe if not already present
        if (!document.getElementById('spin-keyframe')) {
            const style = document.createElement('style');
            style.id = 'spin-keyframe';
            style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
            document.head.appendChild(style);
        }
        document.body.appendChild(overlay);
    }
    overlay.style.display = 'flex';
}

function hideSoloLoadingOverlay() {
    const overlay = document.getElementById('solo-loading-overlay');
    if (overlay) overlay.style.display = 'none';
}

// Responses
socket.on('roomUpdate', (data) => {
    currentRoomCode = data.roomCode;

    // Safe: only update lobby UI if the lobby screen is visible
    const lobbyScreen = document.getElementById('lobby-screen');
    const isLobbyVisible = lobbyScreen && lobbyScreen.style.display !== 'none';

    if (isLobbyVisible) {
        const codeDisplay = document.getElementById('lobby-code-display');
        if (codeDisplay) codeDisplay.textContent = data.roomCode;
        const statusMsg = document.getElementById('lobby-status-msg');
        if (statusMsg) statusMsg.textContent = `Waiting for players... (${data.players.length} connected)`;
        
        const pList = document.getElementById('lobby-players-list');
        if (pList) {
            pList.innerHTML = '';
            data.players.forEach(p => {
                const d = document.createElement('div');
                d.style.padding = '1rem';
                d.style.background = 'rgba(255,255,255,0.1)';
                d.style.borderRadius = '8px';
                d.style.margin = '0.5rem 0';
                d.textContent = p.username;
                pList.appendChild(d);
            });
        }

        // If mode is Create/Join Room (pvp or normal), show start button
        const startBtn = document.getElementById('btn-start-match');
        if (startBtn) {
            startBtn.style.display = (data.mode === 'pvp' || data.mode === 'normal') ? 'inline-block' : 'none';
        }
    }
});

socket.on('gameStarting', (data) => {
    // For lobby users, show the countdown message
    const lobbyMsg = document.getElementById('lobby-status-msg');
    if (lobbyMsg) {
        lobbyMsg.textContent = data.msg || 'Game starting...';
        lobbyMsg.style.color = 'var(--primary)';
        lobbyMsg.style.fontWeight = 'bold';
    }
    // Hide Matchmaking Loader
    const lobbyLoader = document.getElementById('lobby-loader');
    if(lobbyLoader) lobbyLoader.style.display = 'none';
});

// Quick Room 60s countdown ticker
socket.on('roomCountdown', ({ seconds }) => {
    const lobbyMsg = document.getElementById('lobby-status-msg');
    if (!lobbyMsg) return;
    let remaining = seconds;
    const cdInterval = setInterval(() => {
        remaining--;
        if (remaining <= 0) { clearInterval(cdInterval); return; }
        lobbyMsg.textContent = `Game starts in ${remaining}s or when 6 players join...`;
    }, 1000);
});

// Socket error: show alert + return to dashboard
socket.on('gameError', (data) => {
    console.error('[gameError] Received:', data);
    window.showScreen('dashboard-screen'); // First restore dashboard
    setTimeout(() => {
        alert(data.msg || 'An error occurred. Please try again.');
    }, 100);
    const lobbyLoader = document.getElementById('lobby-loader');
    if(lobbyLoader) lobbyLoader.style.display = 'none';
});

// FIX #2: Explicitly listen for roomAssigned to set currentRoomCode for ALL modes.
// This is the guaranteed way for solo modes to know their roomCode before submitAnswer.
socket.on('roomAssigned', (data) => {
    currentRoomCode = data.roomCode;
    console.log('ROOM CODE ASSIGNED:', currentRoomCode);
});

socket.on('gameStarted', (data) => {
    console.log("GAME START EMITTED FROM SERVER, RECEIVED ON CLIENT", data);
    console.log('CURRENT ROOM CODE:', currentRoomCode);
    
    // FIX #3: ONLY show game-screen here, after backend confirms game is ready
    hideSoloLoadingOverlay();
    window.showScreen('game-screen');
    
    document.getElementById('game-question-text').textContent = "Prepare Yourself...";
    document.getElementById('game-options').innerHTML = '';
    const lbEl = document.getElementById('game-live-leaderboard');
    if (lbEl) lbEl.style.display = 'none';
    
    // ─── RESET ALL STATE ───
    currentQuestionIndex = 0;
    userAnswers = [];
    quizEnded = false;
    document.getElementById('game-score').textContent = '0';
    document.getElementById('game-q-num').textContent = '1';
    document.getElementById('game-q-total').textContent = data.totalQuestions || '?';
    
    // Handle global match timer if provided (multiplayer only)
    if (data.matchDuration) {
        let globalTimeRemaining = data.matchDuration;
        const globalTimerEl = document.getElementById('game-global-timer') || createGlobalTimerUI();
        
        // Start 10-min countdown
        window.globalMatchInterval = setInterval(() => {
            globalTimeRemaining--;
            if (globalTimeRemaining <= 0) {
                clearInterval(window.globalMatchInterval);
            }
            const mins = Math.floor(globalTimeRemaining / 60);
            const secs = globalTimeRemaining % 60;
            globalTimerEl.textContent = `Match Time: ${mins}:${secs.toString().padStart(2, '0')}`;
            if (globalTimeRemaining <= 60) globalTimerEl.style.color = 'var(--error)';
        }, 1000);
    }
    
    console.log(`[Quiz] Started — totalQuestions=${data.totalQuestions}`);
});

function createGlobalTimerUI() {
    const el = document.createElement('div');
    el.id = 'game-global-timer';
    el.style.cssText = 'position:absolute; top:20px; right:20px; font-weight:bold; font-size:1.2rem; color:var(--primary); background:rgba(0,0,0,0.5); padding:0.5rem 1rem; border-radius:8px;';
    document.getElementById('game-screen').appendChild(el);
    return el;
}

socket.on('matchTimeUpdate', ({ timeRemaining }) => {
    const mins = Math.floor(timeRemaining / 60);
    const secs = timeRemaining % 60;
    document.getElementById('game-match-timer').textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    
    if (timeRemaining <= 60) {
        document.getElementById('game-match-timer').style.color = 'var(--error)';
    }
});

// LAYOUT FIX: Live Leaderboard — right side panel, multiplayer only
socket.on('liveLeaderboard', (data) => {
    // Solo modes: never show
    const soloModes = ['single', 'study', 'daily'];
    const isSolo = soloModes.some(m => currentRoomCode && currentRoomCode.startsWith(m + '_'));
    if (isSolo) return;

    const lbContainer = document.getElementById('game-live-leaderboard');
    if (!lbContainer) return;

    // Show panel — uses flex-direction:column from CSS
    lbContainer.style.display = 'flex';

    const me = JSON.parse(localStorage.getItem('user') || '{}');
    const myId = me.id || me._id;

    // Sort descending by score
    const sorted = [...data.players].sort((a, b) => b.score - a.score);

    // Keep the fixed title header (first child div), rebuild only rank rows after it
    // Clear only the rank rows (not the title header)
    const titleHeader = lbContainer.querySelector('.lb-title-header');
    lbContainer.innerHTML = '';

    // Re-insert/create title header
    const header = titleHeader || (() => {
        const h = document.createElement('div');
        h.className = 'lb-title-header';
        h.style.cssText = 'font-size:0.75rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; letter-spacing:1px; margin-bottom:0.5rem; border-bottom:1px solid var(--glass-border); padding-bottom:0.5rem; flex-shrink:0;';
        h.textContent = '🏆 Live Leaderboard';
        return h;
    })();
    lbContainer.appendChild(header);

    sorted.forEach((p, idx) => {
        const isMe = (p.userId === myId);
        const rankEmoji = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;

        const row = document.createElement('div');
        row.className = `lb-rank-row${isMe ? ' is-me' : ''}`;

        row.innerHTML = `
            <span>
                <span class="lb-rank-label">${rankEmoji}</span>
                <span style="max-width:110px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; display:inline-block; vertical-align:middle;">
                    ${p.username}${isMe ? ' <span style="color:var(--primary);font-size:0.75rem;">(You)</span>' : ''}
                </span>
            </span>
            <span class="lb-score">${p.score} pts</span>
        `;
        lbContainer.appendChild(row);

        if (isMe) {
            const rankEl = document.getElementById('game-live-rank');
            if (rankEl) { rankEl.textContent = rankEmoji; rankEl.style.display = 'block'; }
            const scoreEl = document.getElementById('game-score');
            if (scoreEl) scoreEl.textContent = p.score;
        }
    });
});

socket.on('newQuestion', (data) => {
    console.log("SENDING FIRST QUESTION / NEW QUESTION RECEIVED", data);
    if (!data || !data.questionText) {
        console.error("ERROR: INVALID QUESTION DATA", data);
        return;
    }

    currentQuestionData = data;
    quizEnded = false;

    const quizCard = document.getElementById('quiz-question-card');
    if (quizCard) quizCard.style.opacity = '0';

    setTimeout(() => {
        if (quizEnded || currentQuestionData !== data) return;

        // Update UI
        document.getElementById('game-q-num').textContent = data.questionNumber;
        document.getElementById('game-q-total').textContent = data.totalQuestions;

        document.getElementById('game-question-text').textContent = data.questionText;
        
        const opts = document.getElementById('game-options');
        opts.innerHTML = '';
        
        data.options.forEach((optText, i) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-option';
            btn.textContent = optText;
            btn.dataset.index = i;
            btn.disabled = true;
            btn.style.opacity = '0.5';
            btn.onclick = () => selectOption(i, btn);
            opts.appendChild(btn);
        });

        if (quizCard) quizCard.style.opacity = '1';

        narrateQuestionBeforePlay(data, () => {
            if (quizEnded || currentQuestionData !== data) return;
            opts.querySelectorAll('button').forEach(btn => {
                btn.disabled = false;
                btn.style.opacity = '1';
            });
            try {
                startTimer(data.timeLimit || 30);
            } catch (e) {
                console.error("ERROR STARTING TIMER:", e);
            }
        });
    }, 150);
});

function buildQuestionSpeechText(data) {
    const optionText = (data.options || [])
        .map((opt, i) => `Option ${i + 1}. ${opt}`)
        .join('. ');
    return `Question ${data.questionNumber}. ${data.questionText}. ${optionText}`;
}

function stopQuestionNarration() {
    questionNarrationToken++;
    isQuestionNarrating = false;
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
}

function narrateQuestionBeforePlay(data, onDone) {
    // Sound disabled in all quiz modes as per user request
    onDone();
    return;
}

function selectOption(index, btnElement) {
    if (quizEnded) return;
    if (isQuestionNarrating) return;
    clearInterval(timerInterval);

    // FIX #4: Guard against null roomCode - never submit with null
    if (!currentRoomCode) {
        console.error('ERROR: currentRoomCode is missing — cannot submit answer');
        return;
    }

    // Lock all buttons
    const opts = document.getElementById('game-options').querySelectorAll('button');
    opts.forEach(b => {
        b.disabled = true;
        b.style.opacity = '0.5';
        b.onclick = null;
    });
    
    if (btnElement && index >= 0) {
        window.lastSelectedBtn = btnElement;
        btnElement.classList.add('selected');
    }

    userAnswers.push({
        questionText: currentQuestionData.questionText,
        options: currentQuestionData.options,
        answerIndex: index,
        correctIndex: null
    });

    // FIX #5: Log submitAnswer room
    console.log('SUBMIT ANSWER ROOM:', currentRoomCode, '| answer index:', index);
    socket.emit('submitAnswer', {
        roomCode: currentRoomCode,
        answerIndex: index,
        timeRemaining: currentQuestionTime
    });

    currentQuestionIndex++;
}

socket.on('answerResult', (data) => {
    const selectedBtn = window.lastSelectedBtn;
    if (selectedBtn) {
        selectedBtn.classList.remove('selected');
        selectedBtn.classList.add(data.correct ? 'correct' : 'wrong');
    }

    if (userAnswers.length > 0) {
        userAnswers[userAnswers.length - 1].correctIndex = data.correctAnswerIndex;
        const scoreEl = document.getElementById('game-score');
        if (scoreEl) {
            let current = parseInt(scoreEl.textContent) || 0;
            scoreEl.textContent = current + (data.correct ? 10 : 0);
        }
    }
});

// ========================
// END QUIZ ENGINE
// ========================
function endQuiz(serverData) {
    if (quizEnded) return; // guard against double-call
    quizEnded = true;
    clearInterval(timerInterval);
    clearTimeout(endQuizSafetyTimer);
    stopQuestionNarration();
    if (window.globalMatchInterval) clearInterval(window.globalMatchInterval);
    const globalTimerEl = document.getElementById('game-global-timer');
    if (globalTimerEl) globalTimerEl.remove();
    console.log('[Quiz] Quiz ended successfully ✓');

    window.showScreen('result-screen');

    const winnerText = document.getElementById('results-winner');
    const lbList = document.getElementById('results-leaderboard');
    lbList.innerHTML = '';

    if (serverData && serverData.results && serverData.results.length > 0) {
        // ── Rich server data available ──
        const userStr = localStorage.getItem('user');
        const me = userStr ? JSON.parse(userStr) : {};
        let myStats = null;

        serverData.results.forEach((p, idx) => {
            if (p.socketId === socket.id || p.userId === (me.id || me._id)) {
                myStats = p;
            }
            const row = document.createElement('div');
            row.style.cssText = 'background:rgba(255,255,255,0.05);padding:1rem;border-radius:8px;display:flex;justify-content:space-between;margin-bottom:0.5rem;';
            row.innerHTML = `<span>#${idx+1} ${p.username}</span> <span style="color:#4ade80">+${p.score} XP</span>`;
            lbList.appendChild(row);
        });

        if (myStats) {
            // Notification for Win
            const isWinner = serverData.results[0].username === myStats.username;
            winnerText.textContent = serverData.results.length === 1
                ? 'Mission Completed! 🎯'
                : (isWinner ? 'Victory is Yours! 🏆' : `${serverData.results[0].username} Wins! 🏆`);

            if (serverData.results.length > 1 && isWinner) {
                if (window.addNotification) {
                    window.addNotification('Victory! 🏆', `You won the match against ${serverData.results.length - 1} opponents!`, 'success', '⚔️');
                }
            }
            // Animated stat counting
            animateValue("res-correct", 0, myStats.correctAnswers || 0, 1000);
            animateValue("res-wrong", 0, myStats.wrongAnswers || 0, 1000);
            
            const xpEarned = myStats.finalXPEarned !== undefined ? myStats.finalXPEarned : myStats.score;
            animateValue("res-xp", 0, xpEarned, 1500, "+");

            // 3. PROGRESSIVE LEVELING SYSTEM
            const levelThresholds = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200, 4000];
            const oldLvl = (me.level || 1);
            const oldXP = (me.xp || 0);
            const newXP = oldXP + xpEarned;
            
            // Basic level estimation for animation
            let currentLvl = 1;
            levelThresholds.forEach((th, i) => { if (newXP >= th) currentLvl = i + 1; });
            
            if (currentLvl > oldLvl) {
                // Visual level-up feedback
                document.getElementById('res-level-label').classList.add('level-up-pop');
            }
            
            const nextTh = levelThresholds[currentLvl] || 4000;
            const prevTh = levelThresholds[currentLvl - 1] || 0;
            const range = nextTh - prevTh;
            const prog = Math.min(((newXP - prevTh) / range) * 100, 100);

            document.getElementById('res-level-label').textContent = `Level ${currentLvl}`;
            document.getElementById('res-xp-label').textContent = `${newXP} / ${nextTh} XP`;
            
            setTimeout(() => {
                document.getElementById('res-progress-fill').style.width = `${prog}%`;
            }, 500);

            // Optional: Add a breakdown tooltip or extra text if bonus exists
            if (myStats.bonusXP > 0 || (myStats.streakMultiplier && myStats.streakMultiplier > 1)) {
                const breakdown = document.createElement('p');
                breakdown.style.cssText = 'font-size: 0.8rem; color: var(--text-muted); margin-top: 0.5rem;';
                let bText = `Base: ${myStats.score - (myStats.bonusXP || 0)} | Bonus: ${myStats.bonusXP || 0}`;
                if (myStats.streakMultiplier > 1) bText += ` | Streak: ${myStats.streakMultiplier}x`;
                breakdown.textContent = bText;
                document.getElementById('res-xp').parentElement.appendChild(breakdown);
            }

            // Build solutions log
            const solList = document.getElementById('solutions-list');
            solList.innerHTML = '';
            if (myStats.solutionsLog && myStats.solutionsLog.length > 0) {
                myStats.solutionsLog.forEach((log, i) => {
                    const block = document.createElement('div');
                    block.style.cssText = 'background:rgba(0,0,0,0.3);padding:1rem;border-radius:8px;margin-bottom:1rem;';
                    let html = `<p style="font-weight:bold;margin-bottom:0.5rem;">Q${i+1}: ${log.questionText}</p>`;
                    if (log.isCorrect) {
                        html += `<p style="color:#4ade80;">✓ You chose: ${log.selectedOption}</p>`;
                    } else {
                        html += `<p style="color:#ef4444;">✗ You chose: ${log.selectedOption}</p>`;
                        html += `<p style="color:#4ade80;">✓ Correct: ${log.correctOption}</p>`;
                    }
                    block.innerHTML = html;
                    solList.appendChild(block);
                });
            } else {
                solList.innerHTML = '<p style="color:var(--text-muted);">No solution data available.</p>';
            }
        }
    } else {
        // ── Client-side fallback (server timed out) ──
        winnerText.textContent = 'Quiz Complete! 🎯';
        const correct = userAnswers.filter(a => a.answerIndex >= 0).length;
        const wrong = userAnswers.filter(a => a.answerIndex < 0).length;
        document.getElementById('res-correct').textContent = correct;
        document.getElementById('res-wrong').textContent = wrong;
        document.getElementById('res-xp').textContent = '+' + (correct * 10);

        const row = document.createElement('div');
        row.style.cssText = 'background:rgba(255,255,255,0.05);padding:1rem;border-radius:8px;text-align:center;';
        row.textContent = 'Result data pending — server sync in progress.';
        lbList.appendChild(row);
    }
}

// Server-authoritative game over: always routes through endQuiz()
socket.on('gameOver', (data) => {
    clearTimeout(endQuizSafetyTimer);
    endQuiz(data);
});


function startTimer(seconds) {
    clearInterval(timerInterval); // CRITICAL FIX: explicit wipe out previous interval
    currentQuestionTime = seconds;
    const timerDisplay = document.getElementById('game-timer');
    const ring = document.getElementById('timer-circle-element'); // FIX: Use correct ID
    
    if (timerDisplay) timerDisplay.textContent = currentQuestionTime;
    
    timerInterval = setInterval(() => {
        currentQuestionTime--;
        if (timerDisplay) timerDisplay.textContent = currentQuestionTime;
        
        // Update ring
        if (ring) {
            const pct = ((seconds - currentQuestionTime) / seconds) * 100;
            ring.style.background = `conic-gradient(var(--error) ${pct}%, transparent ${pct}%)`;
        }

        if (currentQuestionTime <= 0) {
            clearInterval(timerInterval);
            // Auto submit wrong answer or out of time
            selectOption(-1, document.createElement('button')); 
        }
    }, 1000);
}
