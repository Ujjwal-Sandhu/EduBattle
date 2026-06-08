/**
 * Early Learn Zone (ELZ) Engine
 * Features: Indian voice, parent lock, flat activity cards layout
 */
(function() {
    const LOCK_PASSWORD = '1234';
    let currentGrade = null;
    let currentActivity = null;
    let currentActivityTab = 'learn';
    let sessionStars = 0;
    
    // Tracking
    let activityStartTime = 0;
    let currentActivityLabel = null;

    // ─── Constants & Data for Activities ───
    const ALPHABETS = [
        { l: 'A', e: '🍎', w: 'Apple' }, { l: 'B', e: '🐻', w: 'Bear' },
        { l: 'C', e: '🐱', w: 'Cat' }, { l: 'D', e: '🐶', w: 'Dog' },
        { l: 'E', e: '🐘', w: 'Elephant' }, { l: 'F', e: '🐸', w: 'Frog' },
        { l: 'G', e: '🦒', w: 'Giraffe' }, { l: 'H', e: '🐴', w: 'Horse' },
        { l: 'I', e: '🍦', w: 'Ice Cream' }, { l: 'J', e: '🧃', w: 'Juice' },
        { l: 'K', e: '🪁', w: 'Kite' }, { l: 'L', e: '🦁', w: 'Lion' },
        { l: 'M', e: '🐒', w: 'Monkey' }, { l: 'N', e: '🥜', w: 'Nut' },
        { l: 'O', e: '🦉', w: 'Owl' }, { l: 'P', e: '🐧', w: 'Penguin' },
        { l: 'Q', e: '👑', w: 'Queen' }, { l: 'R', e: '🐇', w: 'Rabbit' },
        { l: 'S', e: '🐍', w: 'Snake' }, { l: 'T', e: '🐢', w: 'Turtle' },
        { l: 'U', e: '☂️', w: 'Umbrella' }, { l: 'V', e: '🎻', w: 'Violin' },
        { l: 'W', e: '🍉', w: 'Watermelon' }, { l: 'X', e: '🎹', w: 'Xylophone' },
        { l: 'Y', e: '🛥️', w: 'Yacht' }, { l: 'Z', e: '🦓', w: 'Zebra' }
    ];

    const ANIMALS = [
        { e: '🐶', n: 'Dog', audio: 'https://www.google.com/logos/fnbx/animal_sounds/dog.mp3' },
        { e: '🐱', n: 'Cat', audio: 'https://www.google.com/logos/fnbx/animal_sounds/cat.mp3' },
        { e: '🦁', n: 'Lion', audio: 'https://www.google.com/logos/fnbx/animal_sounds/lion.mp3' },
        { e: '🐮', n: 'Cow', audio: 'https://www.google.com/logos/fnbx/animal_sounds/cow.mp3' },
        { e: '🐷', n: 'Pig', audio: 'https://www.google.com/logos/fnbx/animal_sounds/pig.mp3' },
        { e: '🐸', n: 'Frog', audio: 'https://www.google.com/logos/fnbx/animal_sounds/frog.mp3' },
        { e: '🐒', n: 'Monkey', audio: 'https://www.google.com/logos/fnbx/animal_sounds/monkey.mp3' },
        { e: '🐔', n: 'Chicken', audio: 'https://www.google.com/logos/fnbx/animal_sounds/rooster.mp3' },
        { e: '🦆', n: 'Duck', audio: 'https://www.google.com/logos/fnbx/animal_sounds/duck.mp3' },
        { e: '🦉', n: 'Owl', audio: 'https://www.google.com/logos/fnbx/animal_sounds/owl.mp3' },
        { e: '🐝', n: 'Bee', audio: 'https://www.google.com/logos/fnbx/animal_sounds/bee.mp3' },
        { e: '🐑', n: 'Sheep', audio: 'https://www.google.com/logos/fnbx/animal_sounds/sheep.mp3' },
        { e: '🐴', n: 'Horse', audio: 'https://www.google.com/logos/fnbx/animal_sounds/horse.mp3' },
        { e: '🐘', n: 'Elephant', audio: 'https://www.google.com/logos/fnbx/animal_sounds/elephant.mp3' },
        { e: '🦃', n: 'Turkey', audio: 'https://www.google.com/logos/fnbx/animal_sounds/turkey.mp3' }
    ];

    const STORIES = [
        [
            { e: '🐇', t: 'Once upon a time, there was a fast rabbit.' },
            { e: '🐢', t: 'He raced a slow turtle.' },
            { e: '😴', t: 'The rabbit slept during the race.' },
            { e: '🏆', t: 'The turtle won! Slow and steady wins the race.' }
        ],
        [
            { e: '🦁', t: 'A big lion caught a tiny mouse.' },
            { e: '🐭', t: 'The mouse said, "Please let me go! I will help you one day."' },
            { e: '🕸️', t: 'Later, the lion was caught in a net.' },
            { e: '🦷', t: 'The mouse bit the net and freed the lion!' }
        ],
        [
            { e: '🐦', t: 'A thirsty crow found a pot of water.' },
            { e: '⬇️', t: 'The water was too low to drink.' },
            { e: '🪨', t: 'The crow dropped pebbles into the pot.' },
            { e: '💧', t: 'The water came up, and the crow drank happily!' }
        ],
        [
            { e: '🦊', t: 'A hungry fox saw some grapes high up.' },
            { e: '🦘', t: 'He jumped and jumped but could not reach them.' },
            { e: '🚶', t: 'He walked away saying, "They are probably sour anyway."' }
        ],
        [
            { e: '🐜', t: 'An ant worked hard all summer to save food.' },
            { e: '🦗', t: 'A grasshopper just sang and played.' },
            { e: '❄️', t: 'Winter came. The ant had food, but the grasshopper was hungry.' },
            { e: '🤝', t: 'The ant shared his food. Always prepare for the future!' }
        ]
    ];

    const SHAPES = [
        { n: 'Circle', c: '#ef4444', d: 'border-radius: 50%;' },
        { n: 'Square', c: '#3b82f6', d: 'border-radius: 10%;' },
        { n: 'Triangle', c: '#22c55e', d: 'clip-path: polygon(50% 0%, 0% 100%, 100% 100%); border-radius:0;' },
        { n: 'Star', c: '#eab308', d: 'clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); border-radius:0;' },
        { n: 'Heart', c: '#ec4899', e: '❤️' },
        { n: 'Rectangle', c: '#8b5cf6', d: 'border-radius: 10%; width: 140px;' },
        { n: 'Diamond', c: '#14b8a6', d: 'clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%); border-radius:0;' },
        { n: 'Oval', c: '#f97316', d: 'border-radius: 50%; height: 60px;' },
        { n: 'Pentagon', c: '#06b6d4', d: 'clip-path: polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%); border-radius:0;' }
    ];

    const COLOURS = [
        { n: 'Red', c: '#ef4444' }, { n: 'Blue', c: '#3b82f6' },
        { n: 'Green', c: '#22c55e' }, { n: 'Yellow', c: '#eab308' },
        { n: 'Purple', c: '#a855f7' }, { n: 'Orange', c: '#f97316' },
        { n: 'Pink', c: '#ec4899' }, { n: 'Brown', c: '#8b5cf6' },
        { n: 'Black', c: '#1e293b' }, { n: 'White', c: '#f8fafc', border: 'border:2px solid #cbd5e1;' }
    ];


    // ─── Parent Lock System ───
    window._elzParentLocked = false;

    window.toggleParentLock = function() {
        if (window._elzParentLocked) {
            document.getElementById('elz-lock-overlay').classList.add('show');
            document.getElementById('elz-lock-pass').value = '';
            document.getElementById('elz-lock-pass').focus();
        } else {
            window._elzParentLocked = true;
            updateLockUI();
            speak("Parent lock is now active.");
        }
    };

    window.attemptUnlock = function() {
        const input = document.getElementById('elz-lock-pass');
        const error = document.getElementById('elz-lock-error');
        if (input.value === LOCK_PASSWORD) {
            window._elzParentLocked = false;
            document.getElementById('elz-lock-overlay').classList.remove('show');
            error.style.display = 'none';
            updateLockUI();
        } else {
            input.classList.add('error');
            error.style.display = 'block';
            setTimeout(() => input.classList.remove('error'), 400);
            input.value = '';
            input.focus();
        }
    };

    document.addEventListener('keydown', e => {
        if (e.key === 'Enter' && document.getElementById('elz-lock-overlay')?.classList.contains('show')) {
            window.attemptUnlock();
        }
    });
    // ─── Aggressive Keyboard Lock ───
    window.addEventListener('keydown', function(e) {
        if (window._elzParentLocked) {
            // Block Escape, F11, and common close shortcuts
            if (e.key === 'Escape' || e.key === 'F11' || 
                (e.ctrlKey && ['w', 't', 'n', 'q'].includes(e.key.toLowerCase())) ||
                (e.metaKey && ['w', 't', 'n', 'q'].includes(e.key.toLowerCase()))) {
                e.preventDefault();
                e.stopPropagation();
            }
        }
    }, { capture: true });

    function updateLockUI() {
        const btn = document.getElementById('elz-lock-btn');
        const backBtn = document.getElementById('elz-back-btn');
        const profileBtn = document.getElementById('elz-profile-name-btn');
        
        if (window._elzParentLocked) {
            btn.innerHTML = '🔒 Locked';
            btn.classList.add('locked');
            if (backBtn) backBtn.style.display = 'none';
            document.querySelector('.sidebar')?.classList.add('elz-sidebar-locked');
            
            // Disable profile dropdown
            if (profileBtn) {
                profileBtn.disabled = true;
                profileBtn.style.opacity = '0.4';
                profileBtn.style.pointerEvents = 'none';
            }
            
            // Force Fullscreen
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => console.log(err));
            }
        } else {
            btn.innerHTML = '🔓 Parent Lock';
            btn.classList.remove('locked');
            if (backBtn) backBtn.style.display = 'flex';
            document.querySelector('.sidebar')?.classList.remove('elz-sidebar-locked');
            
            // Enable profile dropdown
            if (profileBtn) {
                profileBtn.disabled = false;
                profileBtn.style.opacity = '1';
                profileBtn.style.pointerEvents = 'auto';
            }
            
            // Exit Fullscreen
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(err => console.log(err));
            }
        }
    }

    window.toggleElzFullscreen = function() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => console.log(err));
        } else {
            document.exitFullscreen().catch(err => console.log(err));
        }
    };

    // ─── Indian Voice TTS ───
    let indianVoice = null;
    function loadIndianVoice() {
        const voices = speechSynthesis.getVoices();
        indianVoice = voices.find(v => v.lang === 'en-IN') ||
                      voices.find(v => v.lang.startsWith('en-IN')) ||
                      voices.find(v => v.lang === 'hi-IN') ||
                      voices.find(v => v.lang.startsWith('en'));
    }
    if (window.speechSynthesis) {
        speechSynthesis.onvoiceschanged = loadIndianVoice;
        loadIndianVoice();
    }

    function speak(text) {
        if (!window.speechSynthesis) return;
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 0.85;
        u.pitch = 1.15;
        if (indianVoice) u.voice = indianVoice;
        u.lang = 'en-IN';
        speechSynthesis.speak(u);
    }
    window.speak = speak;

    function shuffle(items) {
        const copy = [...items];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    // ─── Open / Close ───
    window.openEarlyLearn = function(grade) {
        currentGrade = grade;
        const data = window.ELZ_DATA?.[grade];
        if (!data) { alert("Content coming soon!"); return; }

        document.getElementById('dashboard-screen').style.display = 'none';
        document.querySelectorAll('.spa-page').forEach(p => p.style.display = 'none');
        const lz = document.getElementById('learn-zone-screen');
        if (lz) lz.style.display = 'none';

        const screen = document.getElementById('early-learn-screen');
        screen.style.display = 'block';

        document.getElementById('elz-grade-name').textContent = grade;
        document.getElementById('elz-mascot-icon').textContent = data.mascot || '🐱';

        currentActivityTab = 'learn';
        sessionStars = parseInt(localStorage.getItem(`elz_stars_${grade}`) || '0');
        document.getElementById('elz-total-stars').textContent = sessionStars;

        renderActivityGrid();
        speak(`Welcome to ${grade}! Let's learn!`);
    };

    window.closeEarlyLearn = function() {
        if (window._elzParentLocked) {
            document.getElementById('elz-lock-overlay').classList.add('show');
            document.getElementById('elz-lock-pass').value = '';
            document.getElementById('elz-lock-pass').focus();
            return;
        }
        document.getElementById('early-learn-screen').style.display = 'none';
        if (window.showScreen) window.showScreen('dashboard-screen');
    };

    // ─── Main Activity Grid (Cards) ───
    function renderActivityGrid() {
        const grid = document.getElementById('elz-subject-grid');
        grid.innerHTML = '';
        grid.style.display = 'grid';
        document.getElementById('elz-activity-view').style.display = 'none';

        const activities = window.ELZ_DATA[currentGrade].activities;
        const tabOrder = [
            { id: 'learn', label: 'Learn' },
            { id: 'practice', label: 'Practice' }
        ];
        const availableTabs = tabOrder.filter(tab => activities.some(act => (act.group || 'learn') === tab.id));
        if (!availableTabs.some(tab => tab.id === currentActivityTab)) {
            currentActivityTab = availableTabs[0]?.id || 'learn';
        }

        if (availableTabs.length > 1) {
            const tabs = document.createElement('div');
            tabs.className = 'elz-activity-tabs';
            tabs.innerHTML = availableTabs.map(tab => `
                <button class="elz-activity-tab ${tab.id === currentActivityTab ? 'active' : ''}" onclick="switchActivityTab('${tab.id}')">${tab.label}</button>
            `).join('');
            grid.appendChild(tabs);
        }

        activities.forEach((act, idx) => {
            if ((act.group || 'learn') !== currentActivityTab) return;
            const card = document.createElement('div');
            card.className = 'elz-subject-card';
            card.style.setProperty('--card-glow', window.ELZ_DATA[currentGrade].glow);
            card.style.setProperty('--card-border', act.color);
            card.innerHTML = `
                <span class="elz-subject-icon">${act.icon}</span>
                <h3 class="elz-subject-name">${act.label}</h3>
            `;
            card.onclick = () => openActivity(idx);
            grid.appendChild(card);
        });
    }

    window.switchActivityTab = function(tab) {
        currentActivityTab = tab;
        renderActivityGrid();
    };

    // ─── Open Activity ───
    function openActivity(idx) {
        currentActivity = window.ELZ_DATA[currentGrade].activities[idx];
        document.getElementById('elz-subject-grid').style.display = 'none';
        document.getElementById('elz-activity-view').style.display = 'block';
        
        // Start Tracking
        activityStartTime = Date.now();
        currentActivityLabel = currentActivity.label;
        
        renderActivityContent();
    }

    window.backToActivities = function() {
        if (activityStartTime > 0 && currentActivityLabel) {
            const timeSpent = Math.round((Date.now() - activityStartTime) / 1000); // in seconds
            saveTrackingData(currentActivityLabel, timeSpent);
            activityStartTime = 0;
            currentActivityLabel = null;
        }
        renderActivityGrid();
    };

    function renderActivityContent() {
        const c = document.getElementById('elz-activity-view');
        c.innerHTML = `
            <div class="elz-activity-header">
                <button class="elz-back-btn" onclick="backToActivities()">← Back</button>
                <h2 class="elz-activity-title"><span>${currentActivity.icon}</span> ${currentActivity.label}</h2>
            </div>
            <div id="elz-act-container" style="padding: 1rem 0;"></div>
        `;
        const container = document.getElementById('elz-act-container');

        switch (currentActivity.type) {
            case 'alphabets_grid': renderAlphabets(container); break;
            case 'animals_grid': renderAnimals(container); break;
            case 'story_random': renderStory(container); break;
            case 'counting_grid': renderCounting(container); break;
            case 'shapes_grid': renderShapes(container); break;
            case 'number_match': renderNumberMatch(container); break;
            case 'colours_game': renderColours(container); break;
            // LKG Specific
            case 'alphabet_lesson': renderAlphabetLesson(container); break;
            case 'number_recognition': renderNumberRecognition(container); break;
            case 'colours_shapes_lesson': renderColoursShapesLesson(container); break;
            case 'animal_sounds_names': renderAnimalSoundsNames(container); break;
            case 'body_parts_intro': renderBodyPartsIntro(container); break;
            case 'letter_matching': renderLetterMatching(container); break;
            case 'count_tap': renderCountTap(container); break;
            case 'colour_fill': renderColourFill(container); break;
            case 'shape_sorting': renderShapeSorting(container); break;
            case 'animal_sound_match': renderAnimalSoundMatch(container); break;
            case 'cvc_words': renderCVC(container); break;
            case 'skip_counting': renderSkipCounting(container); break;
            case 'body_parts': renderBodyParts(container); break;
            case 'patterns': renderPatterns(container); break;
            // UKG Specific
            case 'phonics_blends': renderPhonicsBlends(container); break;
            case 'addition_story': renderAdditionStory(container); break;
            case 'calendar_seasons': renderCalendarSeasons(container); break;
            case 'days_today': renderDaysToday(container); break;
            case 'months_today': renderMonthsToday(container); break;
            case 'community_helpers_lesson': renderCommunityHelpersLesson(container); break;
            case 'coding_logic_intro': renderCodingLogicIntro(container); break;
            case 'word_building': renderWordBuilding(container); break;
            case 'addition_visual_practice': renderAdditionVisualPractice(container); break;
            case 'sentence_completion': renderSentenceCompletion(container); break;
            case 'community_helper_quiz': renderCommunityHelperQuiz(container); break;
            case 'coding_path_game': renderCodingPathGame(container); break;
            case 'sight_words': renderSightWords(container); break;
            case 'addition_basic': renderBasicAddition(container); break;
            case 'solar_system': renderSolarSystem(container); break;
            case 'time_reading': renderTimeReading(container); break;
            default: container.innerHTML = `<p style="text-align:center;">Coming soon!</p>`;
        }
    }

    // ─── 1. ALPHABETS ───
    function renderAlphabets(container) {
        renderAlphabetLesson(container);
    }

    window.speakAlphabet = function(letter, word, emoji) {
        speak(`${letter} for ${word}`);
        // Add simple star reward for interacting
        addStar();
    };

    // ─── 2. ANIMALS ───
    function renderAnimals(container) {
        let html = `<div class="elz-grid-animals" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(100px, 1fr)); gap:1rem;">`;
        ANIMALS.forEach((a, i) => {
            html += `<div class="elz-grid-card" onclick="speakAnimal(${i})" style="background:rgba(255,255,255,0.1); border-radius:12px; padding:1.5rem; text-align:center; cursor:pointer; border:2px solid #fbbf24; transition:transform 0.2s;">
                <div style="font-size:3.5rem;">${a.e}</div>
                <div style="font-size:1.1rem; font-weight:bold; margin-top:0.5rem; color:#f1f5f9;">${a.n}</div>
            </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    }

    let animalAudioPlayer = null;
    window.speakAnimal = function(index) {
        const a = ANIMALS[index];
        if (a.audio) {
            // Stop previous audio
            if(window.speechSynthesis) window.speechSynthesis.cancel();
            if(animalAudioPlayer) animalAudioPlayer.pause();
            
            // Play only the sound, do not speak the name
            animalAudioPlayer = new Audio(a.audio);
            animalAudioPlayer.play().catch(e => console.log('Audio play failed:', e));
        }
        addStar();
    };

    // ─── 3. STORY RANDOM ───
    let currentStorySlide = 0;
    let currentStory = null;
    function renderStory(container) {
        currentStory = STORIES[Math.floor(Math.random() * STORIES.length)];
        currentStorySlide = 0;
        container.innerHTML = `<div id="story-frame" class="elz-card"></div>`;
        updateStorySlide();
    }

    function updateStorySlide() {
        const frame = document.getElementById('story-frame');
        const slide = currentStory[currentStorySlide];
        frame.innerHTML = `
            <div class="elz-story-slide" style="animation: fadeIn 0.5s;">
                <div class="elz-story-illustration" onclick="bounceIllustration()" style="font-size:6rem; cursor:pointer; transition:transform 0.3s;" id="story-illust">${slide.e}</div>
                <div class="elz-story-text" style="font-size:1.5rem; margin:2rem 0; text-align:center;">${slide.t}</div>
                <div class="elz-story-nav" style="display:flex; justify-content:center; gap:1rem; align-items:center;">
                    ${currentStorySlide > 0 ? `<button class="elz-story-btn secondary" onclick="prevStorySlide()">← Back</button>` : ''}
                    ${currentStorySlide < currentStory.length - 1 ? `<button class="elz-story-btn primary" onclick="nextStorySlide()">Next →</button>` : `<button class="elz-story-btn primary" onclick="finishStory()">Finish</button>`}
                    <button class="elz-story-btn secondary" style="margin-left: 2rem; border-radius:50%; width: 45px; height: 45px; padding:0;" onclick="toggleAutoRead()" id="btn-auto-read">▶️</button>
                </div>
            </div>
        `;
        speak(slide.t);
        if(window.storyAutoRead) {
            clearTimeout(window.storyTimer);
            window.storyTimer = setTimeout(() => {
                if(currentStorySlide < currentStory.length - 1) nextStorySlide();
                else finishStory();
            }, 4000);
        }
    }

    window.bounceIllustration = function() {
        const el = document.getElementById('story-illust');
        if(el) {
            el.style.transform = 'scale(1.3) rotate(10deg)';
            setTimeout(() => el.style.transform = 'scale(1) rotate(0deg)', 300);
            addStar(1, false);
        }
    };

    window.toggleAutoRead = function() {
        window.storyAutoRead = !window.storyAutoRead;
        const btn = document.getElementById('btn-auto-read');
        if(window.storyAutoRead) {
            btn.innerHTML = '⏸️';
            btn.style.background = 'rgba(34,197,94,0.3)';
            updateStorySlide(); // Trigger the timer
        } else {
            btn.innerHTML = '▶️';
            btn.style.background = 'rgba(255,255,255,0.1)';
            clearTimeout(window.storyTimer);
        }
    };

    window.prevStorySlide = function() { currentStorySlide--; updateStorySlide(); };
    window.nextStorySlide = function() { currentStorySlide++; updateStorySlide(); };
    window.finishStory = function() {
        speak("The end! That was a great story.");
        addStar(3);
        setTimeout(backToActivities, 2000);
    };

    // ─── 4. COUNTING 1-100 ───
    function renderCounting(container) {
        let html = `<div class="elz-grid-counting" style="display:grid; grid-template-columns:repeat(10, 1fr); gap:4px; max-height:none; overflow-y:visible;">`;
        for (let i = 1; i <= 100; i++) {
            // Make color vary slightly for a playful look
            const hue = (i * 13) % 360;
            html += `<div class="elz-grid-card" onclick="speakNumber(${i})" style="background:hsl(${hue}, 80%, 60%); border-radius:6px; padding:0.4rem 0; text-align:center; cursor:pointer; border:2px solid rgba(255,255,255,0.2); font-size:1.1rem; font-weight:bold; color:#fff; display:flex; align-items:center; justify-content:center; aspect-ratio: 1;">
                ${i}
            </div>`;
        }
        html += `</div>`;
        container.innerHTML = html;
        speak("Let's count from 1 to 100!");
    }

    window.speakNumber = function(num) {
        speak(num.toString());
        addStar(1, false); // Add star without animation spam
    };

    // ─── 5. SHAPES ───
    function renderShapes(container) {
        let html = `<div class="elz-grid-shapes" style="display:flex; flex-wrap:wrap; gap:2rem; justify-content:center;">`;
        SHAPES.forEach(s => {
            const shapeStyle = s.e ? `font-size:5rem;` : `width:80px; height:80px; background:${s.c}; ${s.d}`;
            html += `<div class="elz-grid-card" onclick="speakShape('${s.n}')" style="background:rgba(255,255,255,0.05); border-radius:16px; padding:1.5rem; text-align:center; cursor:pointer; border:2px solid rgba(255,255,255,0.1); transition:transform 0.3s; display:flex; flex-direction:column; align-items:center;">
                <div style="margin-bottom:1rem; display:flex; justify-content:center; align-items:center; min-height:80px;">
                    <div style="${shapeStyle}">${s.e || ''}</div>
                </div>
                <div style="font-size:1.3rem; font-weight:bold; color:${s.c};">${s.n}</div>
            </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    }

    window.speakShape = function(name) {
        speak(name);
        addStar();
    };

    // ─── 6. NUMBER MATCH ───
    function renderNumberMatch(container) {
        const num = Math.floor(Math.random() * 9) + 1; // 1 to 9
        const emojis = ['🍎','🚗','🎈','🧸','⭐','🐸','🍓','⚽'];
        const em = emojis[Math.floor(Math.random() * emojis.length)];

        let options = [num];
        while(options.length < 3) {
            let n = Math.floor(Math.random() * 9) + 1;
            if(!options.includes(n)) options.push(n);
        }
        options.sort(() => Math.random() - 0.5);

        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">Count the items and tap the number!</div>
                <div id="match-items" style="font-size:4rem; margin:2rem 0; display:flex; flex-wrap:wrap; justify-content:center; gap:0.5rem; min-height: 80px;">
                    ${Array(num).fill(`<span onclick="popItem(this)" style="cursor:pointer; display:inline-block; transition:transform 0.2s;">${em}</span>`).join('')}
                </div>
                <div class="elz-choices cols-3">
                    ${options.map(o => `<button class="elz-choice-btn" style="font-size: 2.5rem; padding: 1.5rem; border-radius: 20px;" onclick="checkNumberMatch(this, ${o}, ${num})">${o}</button>`).join('')}
                </div>
            </div>
        `;
        speak("Count the items!");
    }

    window.popItem = function(el) {
        el.style.transform = 'scale(1.4)';
        setTimeout(() => el.style.transform = 'scale(1)', 200);
        // Play a light pop sound via speech synthesis if we can't find a file
        let pop = new SpeechSynthesisUtterance("pop");
        pop.rate = 2; pop.pitch = 2; pop.volume = 0.5;
        if(window.speechSynthesis) window.speechSynthesis.speak(pop);
    };

    window.checkNumberMatch = function(btn, selected, correct) {
        if(selected === correct) {
            btn.style.background = '#22c55e';
            btn.style.transform = 'scale(1.1)';
            speak(`Correct! There are ${correct}.`);
            addStar(2);
            setTimeout(() => {
                const c = document.getElementById('elz-act-container');
                if(c) renderNumberMatch(c); // next question
            }, 1500);
        } else {
            btn.style.background = '#ef4444';
            btn.style.animation = 'elz-shake 0.4s ease';
            speak("Try again!");
            setTimeout(() => {
                btn.style.background = '';
                btn.style.animation = '';
            }, 800);
        }
    };

    // ─── 7. COLOURS GAME ───
    function renderColours(container) {
        let html = `<div class="elz-grid-colours" style="display:grid; grid-template-columns:repeat(5, 1fr); gap:1.5rem;">`;
        COLOURS.forEach(c => {
            html += `<div class="elz-grid-card" onclick="speakColour('${c.n}')" style="background:${c.c}; ${c.border || ''}; border-radius:16px; padding:2rem; text-align:center; cursor:pointer; box-shadow:0 8px 20px rgba(0,0,0,0.2); transition:transform 0.3s; display:flex; align-items:center; justify-content:center; aspect-ratio: 1;">
                <div style="font-size:1.5rem; font-weight:bold; color:${c.n === 'White' || c.n === 'Yellow' ? '#1e293b' : '#fff'}; text-shadow: 0 1px 2px rgba(0,0,0,0.1);">${c.n}</div>
            </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    }

    window.speakColour = function(name) {
        speak(name);
        addStar();
    };

    // ─── 8. LKG / UKG ADVANCED ───
    function renderCVC(container) {
        const wordBank = [
            {w:'CAT',e:'🐱'}, {w:'DOG',e:'🐶'}, {w:'SUN',e:'☀️'}, {w:'HAT',e:'🎩'}, {w:'BUG',e:'🐛'},
            {w:'BAT',e:'🏏'}, {w:'BUS',e:'🚌'}, {w:'PIG',e:'🐷'}, {w:'HEN',e:'🐔'}, {w:'FOX',e:'🦊'},
            {w:'CUP',e:'☕'}, {w:'PEN',e:'🖊️'}, {w:'JAM',e:'🍓'}, {w:'MAP',e:'🗺️'}, {w:'BOX',e:'📦'},
            {w:'BED',e:'🛏️'}, {w:'BAG',e:'🎒'}, {w:'CAP',e:'🧢'}, {w:'WEB',e:'🕸️'}, {w:'VAN',e:'🚐'}
        ];
        const words = shuffle(wordBank).slice(0, 8);
        let html = `<div style="display:flex; flex-wrap:wrap; gap:1.5rem; justify-content:center;">`;
        words.forEach(c => {
            html += `<div class="elz-grid-card" onclick="speak('${c.w}'); addStar();" style="background:rgba(255,255,255,0.1); border-radius:20px; padding:2rem; text-align:center; cursor:pointer;">
                <div style="font-size:4rem; margin-bottom:1rem;">${c.e}</div>
                <div style="font-size:2rem; font-weight:bold; letter-spacing:4px; color:#f472b6;">${c.w}</div>
            </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    }

    function renderSkipCounting(container) {
        const groups = [
            { label: 'Count by 2s', step: 2, max: 50, color: '#38bdf8' },
            { label: 'Count by 5s', step: 5, max: 100, color: '#22c55e' },
            { label: 'Count by 10s', step: 10, max: 100, color: '#f97316' }
        ];
        let html = `<div style="display:flex; flex-direction:column; gap:1.5rem;">`;
        groups.forEach(group => {
            html += `<div><div style="font-size:1.1rem; font-weight:900; color:#f1f5f9; margin-bottom:0.75rem; text-align:center;">${group.label}</div>
                <div style="display:flex; flex-wrap:wrap; gap:0.75rem; justify-content:center;">`;
            for (let i = group.step; i <= group.max; i += group.step) {
                html += `<div class="elz-grid-card" onclick="speak('${i}'); addStar();" style="background:${group.color}; border-radius:50%; width:70px; height:70px; display:flex; align-items:center; justify-content:center; color:#fff; font-size:1.5rem; font-weight:bold; cursor:pointer;">${i}</div>`;
            }
            html += `</div></div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
        speak("Let's practice skip counting.");
    }

    function renderBodyParts(container) {
        const parts = [
            {n:'Eyes',e:'👀'}, {n:'Nose',e:'👃'}, {n:'Ear',e:'👂'}, {n:'Mouth',e:'👄'}, {n:'Tongue',e:'👅'},
            {n:'Hand',e:'🖐️'}, {n:'Arm',e:'💪'}, {n:'Leg',e:'🦵'}, {n:'Foot',e:'🦶'}, {n:'Tooth',e:'🦷'},
            {n:'Brain',e:'🧠'}, {n:'Bone',e:'🦴'}, {n:'Heart',e:'❤️'}, {n:'Eye',e:'👁️'}, {n:'Head',e:'🙂'}
        ];
        let html = `<div style="display:flex; flex-wrap:wrap; gap:1.5rem; justify-content:center;">`;
        parts.forEach(p => {
            html += `<div class="elz-grid-card" onclick="speak('${p.n}'); addStar();" style="background:rgba(255,255,255,0.1); border-radius:20px; padding:2rem; text-align:center; cursor:pointer;">
                <div style="font-size:4rem; margin-bottom:1rem;">${p.e}</div>
                <div style="font-size:1.5rem; font-weight:bold; color:#fbbf24;">${p.n}</div>
            </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    }

    function renderPatterns(container) {
        const patternBank = [
            { sequence: ['🍎', '🍌', '🍎', '🍌', '🍎'], answer: '🍌', choices: ['🍌', '🍎', '🍇'] },
            { sequence: ['⭐', '🌙', '⭐', '🌙', '⭐'], answer: '🌙', choices: ['🌙', '⭐', '☀️'] },
            { sequence: ['🔴', '🔵', '🔴', '🔵', '🔴'], answer: '🔵', choices: ['🔵', '🔴', '🟢'] },
            { sequence: ['🐱', '🐶', '🐱', '🐶', '🐱'], answer: '🐶', choices: ['🐶', '🐱', '🐰'] },
            { sequence: ['🍓', '🍇', '🍍', '🍓', '🍇'], answer: '🍍', choices: ['🍍', '🍇', '🍓'] },
            { sequence: ['1', '2', '1', '2', '1'], answer: '2', choices: ['2', '1', '3'] },
            { sequence: ['A', 'B', 'A', 'B', 'A'], answer: 'B', choices: ['B', 'A', 'C'] },
            { sequence: ['⬛', '⬜', '⬛', '⬜', '⬛'], answer: '⬜', choices: ['⬜', '⬛', '🟨'] }
        ];
        const lastPattern = window._lastPatternIndex;
        const availablePatterns = patternBank
            .map((pattern, index) => ({ pattern, index }))
            .filter(item => item.index !== lastPattern);
        const picked = availablePatterns[Math.floor(Math.random() * availablePatterns.length)];
        window._lastPatternIndex = picked.index;
        const task = picked.pattern;
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <h3 style="font-size:2rem; margin-bottom:2rem;">${task.sequence.join(' ')} ?</h3>
                <div style="display:flex; justify-content:center; gap:2rem;">
                    ${shuffle(task.choices).map(choice => `<button class="elz-choice-btn" style="font-size:3rem; padding:1rem 2rem;" onclick="checkPattern(this, '${choice}', '${task.answer}')">${choice}</button>`).join('')}
                </div>
            </div>
        `;
        speak("What comes next?");
    }

    window.checkPattern = function(btn, selected, correct) {
        if (selected === correct) {
            btn.style.background = '#22c55e';
            speak('Correct.');
            addStar(3);
            setTimeout(() => renderPatterns(document.getElementById('elz-act-container')), 1200);
        } else {
            btn.style.background = '#ef4444';
            speak('Try again.');
            setTimeout(() => btn.style.background = '', 700);
        }
    };

    function renderSightWords(container) {
        const words = ['THE', 'AND', 'IS', 'YOU', 'THAT', 'IT', 'HE', 'WAS', 'FOR', 'ON'];
        let html = `<div style="display:flex; flex-wrap:wrap; gap:1rem; justify-content:center;">`;
        words.forEach(w => {
            html += `<div class="elz-grid-card" onclick="speak('${w}'); addStar();" style="background:#a855f7; border-radius:15px; padding:1.5rem 2.5rem; color:#fff; font-size:2rem; font-weight:bold; cursor:pointer;">${w}</div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    }

    function renderBasicAddition(container) {
        const a = Math.floor(Math.random() * 5) + 1;
        const b = Math.floor(Math.random() * 5) + 1;
        const ans = a + b;
        let options = [ans, ans+1, ans-1];
        options.sort(() => Math.random() - 0.5);

        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div style="font-size:4rem; font-weight:bold; margin-bottom:2rem; color:#38bdf8;">${a} + ${b} = ?</div>
                <div style="display:flex; justify-content:center; gap:1.5rem;">
                    ${options.map(o => `<button class="elz-choice-btn" style="font-size:2.5rem; padding:1rem 2rem; background:#4ade80;" onclick="if(${o}===${ans}){speak('Correct!'); addStar(2); setTimeout(()=>renderBasicAddition(document.getElementById('elz-act-container')), 1500);}else{speak('Try again');}">${o}</button>`).join('')}
                </div>
            </div>
        `;
        speak(`What is ${a} plus ${b}?`);
    }

    function renderSolarSystem(container) {
        const planets = [
            { n: 'Sun', style: 'background:radial-gradient(circle at 30% 30%, #fff7ad, #fbbf24 48%, #f97316); box-shadow:0 0 28px rgba(251,191,36,0.75);' },
            { n: 'Mercury', style: 'background:radial-gradient(circle at 35% 30%, #f3f4f6, #9ca3af 58%, #4b5563);' },
            { n: 'Venus', style: 'background:radial-gradient(circle at 35% 30%, #fde68a, #f59e0b 58%, #92400e);' },
            { n: 'Earth', style: 'background:radial-gradient(circle at 35% 30%, #93c5fd, #2563eb 45%, #14532d 46%, #16a34a 65%, #1e40af);' },
            { n: 'Mars', style: 'background:radial-gradient(circle at 35% 30%, #fecaca, #ef4444 55%, #7f1d1d);' },
            { n: 'Jupiter', style: 'background:linear-gradient(180deg, #fef3c7 0 18%, #b45309 18% 32%, #fde68a 32% 48%, #92400e 48% 62%, #fbbf24 62% 78%, #78350f 78%);' },
            { n: 'Saturn', style: 'background:radial-gradient(circle at 35% 30%, #fef3c7, #d97706 62%, #78350f);', ring: true },
            { n: 'Uranus', style: 'background:radial-gradient(circle at 35% 30%, #cffafe, #22d3ee 58%, #0e7490);' },
            { n: 'Neptune', style: 'background:radial-gradient(circle at 35% 30%, #bfdbfe, #2563eb 58%, #1e3a8a);' }
        ];
        let html = `<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(145px, 1fr)); gap:1rem;">`;
        planets.forEach(p => {
            html += `<div class="elz-grid-card" onclick="speak('${p.n}'); addStar();" style="background:rgba(255,255,255,0.05); border-radius:20px; padding:1.5rem; text-align:center; cursor:pointer;">
                <div style="height:86px; display:flex; align-items:center; justify-content:center; margin-bottom:1rem;">
                    <div style="width:74px; height:74px; border-radius:50%; position:relative; ${p.style}">
                        ${p.ring ? '<span style="position:absolute; width:118px; height:28px; border:6px solid rgba(253,230,138,0.8); border-left-color:rgba(253,230,138,0.35); border-right-color:rgba(253,230,138,0.35); border-radius:50%; left:50%; top:50%; transform:translate(-50%,-50%) rotate(-16deg);"></span>' : ''}
                    </div>
                </div>
                <div style="font-size:1.5rem; font-weight:bold; color:#f1f5f9;">${p.n}</div>
            </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    }

    function renderTimeReading(container) {
        const times = [
            { h: 1, m: 0 }, { h: 2, m: 30 }, { h: 3, m: 15 }, { h: 4, m: 45 },
            { h: 5, m: 0 }, { h: 6, m: 30 }, { h: 7, m: 15 }, { h: 8, m: 45 },
            { h: 9, m: 0 }, { h: 10, m: 30 }, { h: 11, m: 15 }, { h: 12, m: 0 }
        ];
        const lastTime = window._lastTimeReadingIndex;
        const choices = times.map((time, index) => ({ time, index })).filter(item => item.index !== lastTime);
        const picked = choices[Math.floor(Math.random() * choices.length)];
        window._lastTimeReadingIndex = picked.index;
        const { h, m } = picked.time;
        const displayTime = `${h}:${String(m).padStart(2, '0')}`;
        const minuteAngle = m * 6;
        const hourAngle = (h % 12) * 30 + (m * 0.5);
        const spokenMinute = m === 0 ? "o clock" : String(m).padStart(2, '0');
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div style="width:220px; height:220px; border-radius:50%; background:#f8fafc; border:10px solid #38bdf8; margin:0 auto 1.25rem; position:relative; box-shadow:0 18px 40px rgba(0,0,0,0.28), inset 0 0 0 4px #dbeafe;">
                    ${[12,1,2,3,4,5,6,7,8,9,10,11].map((num, i) => {
                        const angle = i * 30;
                        const x = 50 + 40 * Math.sin(angle * Math.PI / 180);
                        const y = 50 - 40 * Math.cos(angle * Math.PI / 180);
                        return `<span style="position:absolute; left:${x}%; top:${y}%; transform:translate(-50%,-50%); color:#0f172a; font-weight:900; font-size:1rem;">${num}</span>`;
                    }).join('')}
                    <div style="position:absolute; width:7px; height:58px; background:#0f172a; left:50%; top:50%; transform-origin:50% 100%; transform:translate(-50%,-100%) rotate(${hourAngle}deg); border-radius:8px;"></div>
                    <div style="position:absolute; width:5px; height:78px; background:#ef4444; left:50%; top:50%; transform-origin:50% 100%; transform:translate(-50%,-100%) rotate(${minuteAngle}deg); border-radius:8px;"></div>
                    <div style="position:absolute; width:16px; height:16px; background:#0f172a; border-radius:50%; left:50%; top:50%; transform:translate(-50%,-50%);"></div>
                </div>
                <h3 style="font-size:2rem; margin-bottom:2rem; color:#fbbf24;">${displayTime}</h3>
                <button class="elz-choice-btn" style="font-size:1.5rem; padding:1rem 2rem; background:#a855f7;" onclick="speak('${h} ${spokenMinute}'); addStar();">Tap to read</button>
            </div>
        `;
        speak(`What time is it? It is ${h} ${spokenMinute}.`);
    }

    // ─── LKG LEARN + PRACTICE ───
    function renderAlphabetLesson(container) {
        container.innerHTML = `
            <div class="elz-card elz-alphabet-card-wrap" style="text-align:center;">
                <div class="elz-question-text">Tap a letter and listen.</div>
                <div class="elz-alphabet-board">
                    ${ALPHABETS.map(a => `<button class="elz-choice-btn elz-alphabet-tile" onclick="speakAlphabet('${a.l}', '${a.w}', '${a.e}')">
                        <span class="elz-alpha-letter">${a.l}</span>
                        <span class="elz-alpha-emoji">${a.e}</span>
                        <span class="elz-alpha-word">${a.w}</span>
                    </button>`).join('')}
                </div>
            </div>
        `;
        speak("Tap a letter. Listen to its sound and word.");
    }

    function renderNumberRecognition(container) {
        const examples = ['🍌', '🍎', '⭐', '🧸', '🎈', '🌸', '🚗', '⚽', '🍓', '🪁'];
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">Tap a number to see objects appear.</div>
                <div style="display:grid; grid-template-columns:repeat(5, minmax(70px, 1fr)); gap:0.8rem; max-width:560px; margin:1rem auto;">
                    ${Array.from({ length: 10 }, (_, i) => `<button class="elz-choice-btn" onclick="showNumberObjects(${i + 1}, '${examples[i]}')" style="font-size:2rem; font-weight:900;">${i + 1}</button>`).join('')}
                </div>
                <div id="number-objects-stage" style="min-height:170px; display:flex; flex-wrap:wrap; justify-content:center; align-items:center; gap:0.5rem; font-size:3.5rem;"></div>
            </div>
        `;
        speak("Tap a number to count.");
    }

    window.showNumberObjects = function(num, emoji) {
        const stage = document.getElementById('number-objects-stage');
        if (!stage) return;
        stage.innerHTML = '';
        speak(`${num}. Count with me.`);
        for (let i = 1; i <= num; i++) {
            setTimeout(() => {
                const item = document.createElement('span');
                item.textContent = emoji;
                item.style.display = 'inline-block';
                item.style.transform = 'scale(0)';
                item.style.transition = 'transform 0.25s ease';
                stage.appendChild(item);
                requestAnimationFrame(() => item.style.transform = 'scale(1)');
                speak(String(i));
                if (i === num) addStar(1, false);
            }, i * 650);
        }
    };

    function renderColoursShapesLesson(container) {
        const lessons = [
            { colour: 'Red', shape: 'Circle', object: 'ball', emoji: '⚽', c: '#ef4444', d: 'border-radius:50%;' },
            { colour: 'Blue', shape: 'Square', object: 'window', emoji: '🪟', c: '#3b82f6', d: 'border-radius:10%;' },
            { colour: 'Yellow', shape: 'Triangle', object: 'slice of pizza', emoji: '🍕', c: '#eab308', d: 'clip-path:polygon(50% 0%,0% 100%,100% 100%); border-radius:0;' },
            { colour: 'Green', shape: 'Rectangle', object: 'book', emoji: '📗', c: '#22c55e', d: 'width:130px; border-radius:10%;' },
            { colour: 'Purple', shape: 'Star', object: 'star sticker', emoji: '⭐', c: '#a855f7', d: 'clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%); border-radius:0;' },
            { colour: 'Orange', shape: 'Oval', object: 'egg', emoji: '🥚', c: '#f97316', d: 'width:130px; height:80px; border-radius:50%;' },
            { colour: 'Pink', shape: 'Diamond', object: 'kite', emoji: '🪁', c: '#ec4899', d: 'clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%); border-radius:0;' },
            { colour: 'Black', shape: 'Pentagon', object: 'home sign', emoji: '🏠', c: '#1e293b', d: 'clip-path:polygon(50% 0%,100% 38%,82% 100%,18% 100%,0% 38%); border-radius:0;' },
            { colour: 'White', shape: 'Circle', object: 'moon', emoji: '🌕', c: '#f8fafc', d: 'border-radius:50%; border:3px solid #cbd5e1;' },
            { colour: 'Brown', shape: 'Square', object: 'chocolate', emoji: '🍫', c: '#92400e', d: 'border-radius:10%;' }
        ];
        container.innerHTML = `
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:1rem;">
                ${lessons.map((l, i) => `<button class="elz-grid-card" onclick="playColourShapeLesson(${i})" style="background:rgba(255,255,255,0.08); border:2px solid ${l.c}; border-radius:16px; padding:1.5rem; cursor:pointer;">
                    <div style="width:100px; height:100px; margin:0 auto 1rem; background:${l.c}; ${l.d}"></div>
                    <div style="font-size:1.4rem; font-weight:800; color:#f1f5f9;">${l.colour} ${l.shape}</div>
                    <div style="font-size:3rem; margin-top:0.5rem;">${l.emoji}</div>
                </button>`).join('')}
            </div>
        `;
        window._colourShapeLessons = lessons;
        speak("Tap a colour and shape.");
    }

    window.playColourShapeLesson = function(index) {
        const l = window._colourShapeLessons[index];
        speak(`This is a ${l.colour} ${l.shape}. This ${l.object} is like a ${l.shape}.`);
        addStar();
    };

    function renderAnimalSoundsNames(container) {
        const animals = ANIMALS;
        container.innerHTML = `
            <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:1rem;">
                ${animals.map((a, i) => `<button class="elz-grid-card" onclick="playAnimalLesson(${i})" style="background:rgba(255,255,255,0.08); border:2px solid #4ade80; border-radius:16px; padding:1.2rem; cursor:pointer;">
                    <div style="font-size:4rem;">${a.e}</div>
                    <div style="font-size:1.2rem; font-weight:800; color:#f1f5f9;">${a.n}</div>
                </button>`).join('')}
            </div>
        `;
        window._animalLessonItems = animals;
        speak("Tap an animal. Listen to its sound.");
    }

    window.playAnimalLesson = function(index) {
        const a = window._animalLessonItems[index];
        if (animalAudioPlayer) animalAudioPlayer.pause();
        if (a.audio) {
            animalAudioPlayer = new Audio(a.audio);
            animalAudioPlayer.play().catch(() => {});
        }
        addStar();
    };

    function renderBodyPartsIntro(container) {
        container.innerHTML = '';

        const card = document.createElement('div');
        card.className = 'elz-card elz-body-card';
        card.innerHTML = `
            <div class="elz-body-title">Learn: Body Parts</div>
            <div class="elz-body-subtitle">Tap a body part to learn its name!</div>
            <div class="elz-spoken-label" id="elzSpokenLabel">Tap me!</div>
            <div class="elz-human-stage" id="elzStage">
                <div class="elz-human" id="elzHumanFig">
                    <div class="fig-hair"></div>
                    <div class="fig-head"></div>
                    <div class="fig-left-ear"></div><div class="fig-right-ear"></div>
                    <div class="fig-left-eye"></div><div class="fig-right-eye"></div>
                    <div class="fig-nose"></div>
                    <div class="fig-mouth"></div>
                    <div class="fig-neck"></div>
                    <div class="fig-body"></div>
                    <div class="fig-left-arm"></div><div class="fig-right-arm"></div>
                    <div class="fig-left-hand"></div><div class="fig-right-hand"></div>
                    <div class="fig-left-leg"></div><div class="fig-right-leg"></div>
                    <div class="fig-left-knee"></div><div class="fig-right-knee"></div>
                    <div class="fig-left-foot"></div><div class="fig-right-foot"></div>
                    <button class="elz-body-hotspot hair" aria-label="Hair" onclick="window.tapBodyPart('Hair', this)"></button>
                    <button class="elz-body-hotspot eyes" aria-label="Eyes" onclick="window.tapBodyPart('Eyes', this)"></button>
                    <button class="elz-body-hotspot ears" aria-label="Ears" onclick="window.tapBodyPart('Ears', this)"></button>
                    <button class="elz-body-hotspot nose" aria-label="Nose" onclick="window.tapBodyPart('Nose', this)"></button>
                    <button class="elz-body-hotspot mouth" aria-label="Mouth" onclick="window.tapBodyPart('Mouth', this)"></button>
                    <button class="elz-body-hotspot neck" aria-label="Neck" onclick="window.tapBodyPart('Neck', this)"></button>
                    <button class="elz-body-hotspot body" aria-label="Body" onclick="window.tapBodyPart('Body', this)"></button>
                    <button class="elz-body-hotspot arms" aria-label="Arms" onclick="window.tapBodyPart('Arms', this)"></button>
                    <button class="elz-body-hotspot hands" aria-label="Hands" onclick="window.tapBodyPart('Hands', this)"></button>
                    <button class="elz-body-hotspot legs" aria-label="Legs" onclick="window.tapBodyPart('Legs', this)"></button>
                    <button class="elz-body-hotspot knees" aria-label="Knees" onclick="window.tapBodyPart('Knees', this)"></button>
                    <button class="elz-body-hotspot feet" aria-label="Feet" onclick="window.tapBodyPart('Feet', this)"></button>
                </div>
            </div>`;
        container.appendChild(card);

        window._lastBodyBtn = null;
        speak("Tap a body part.");
    }

    window.tapBodyPart = function(name, target) {
        if (window._lastBodyBtn) window._lastBodyBtn.classList.remove('active');
        target.classList.add('active');
        window._lastBodyBtn = target;
        const human = document.getElementById('elzHumanFig');
        if (human) {
            human.className = human.className.replace(/\s*active-[a-z]+/g, '');
            human.classList.add(`active-${name.toLowerCase()}`);
        }
        const label = document.getElementById('elzSpokenLabel');
        if (label) {
            label.textContent = name;
            label.classList.add('pop');
            setTimeout(() => label.classList.remove('pop'), 220);
        }
        speak(name);
        addStar();
    };

    function renderLetterMatching(container) {
        const item = ALPHABETS[Math.floor(Math.random() * 6) + 1];
        const choices = shuffle([item, ...ALPHABETS.filter(a => a.l !== item.l).slice(0, 8)].slice(0, 3));
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">Which picture starts with ${item.l}?</div>
                <div style="font-size:6rem; font-weight:900; color:#f472b6; margin:1rem 0;">${item.l}</div>
                <div class="elz-choices cols-3">
                    ${choices.map(c => `<button class="elz-choice-btn" onclick="checkLetterMatch(this, '${c.l}', '${item.l}', '${c.w}')" style="font-size:3.5rem;">${c.e}<div style="font-size:1.1rem; margin-top:0.5rem;">${c.w}</div></button>`).join('')}
                </div>
            </div>
        `;
        speak(`Find the picture that starts with ${item.l}. ${item.l} for ${item.w}.`);
    }

    window.checkLetterMatch = function(btn, selected, correct, word) {
        if (selected === correct) {
            btn.style.background = '#22c55e';
            speak('Correct.');
            addStar(3);
            setTimeout(() => renderLetterMatching(document.getElementById('elz-act-container')), 1400);
        } else {
            btn.style.background = '#ef4444';
            speak(`Try again. Listen for ${correct}.`);
            setTimeout(() => btn.style.background = '', 700);
        }
    };

    function renderCountTap(container) {
        const countChoices = [3, 4, 5, 6, 7];
        const lastCount = window._lastCountTapAnswer;
        const availableCounts = countChoices.filter(n => n !== lastCount);
        const count = availableCounts[Math.floor(Math.random() * availableCounts.length)];
        window._lastCountTapAnswer = count;
        const emoji = ['🍎', '⭐', '🎈', '🍌'][Math.floor(Math.random() * 4)];
        const options = shuffle([count, count + 1, count - 1]);
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">Tap each item, then choose the number.</div>
                <div id="count-tap-stage" style="display:flex; justify-content:center; flex-wrap:wrap; gap:0.7rem; margin:2rem 0; min-height:120px;">
                    ${Array.from({ length: count }, (_, i) => `<button onclick="tapCountItem(this)" style="font-size:3rem; background:rgba(255,255,255,0.08); border:2px solid rgba(255,255,255,0.2); border-radius:18px; padding:0.5rem; cursor:pointer;">${emoji}</button>`).join('')}
                </div>
                <div class="elz-choices cols-3">${options.map(o => `<button class="elz-choice-btn" onclick="checkCountTap(this, ${o}, ${count})" style="font-size:2.5rem;">${o}</button>`).join('')}</div>
            </div>
        `;
        window._countTapTotal = 0;
        speak(`How many ${emoji} are there? Tap them one by one.`);
    }

    window.tapCountItem = function(btn) {
        if (btn.dataset.tapped) return;
        btn.dataset.tapped = 'true';
        window._countTapTotal = (window._countTapTotal || 0) + 1;
        btn.style.transform = 'scale(1.2)';
        btn.style.background = '#38bdf8';
        speak(String(window._countTapTotal));
    };

    window.checkCountTap = function(btn, selected, correct) {
        if (selected === correct) {
            btn.style.background = '#22c55e';
            speak('Correct.');
            addStar(3);
            setTimeout(() => renderCountTap(document.getElementById('elz-act-container')), 1400);
        } else {
            speak("Count again and try once more.");
            btn.style.background = '#ef4444';
            setTimeout(() => btn.style.background = '', 700);
        }
    };

    function renderColourFill(container) {
        const tasks = [
            { object: 'Sun', emoji: '☀️', colour: 'Yellow', c: '#eab308' },
            { object: 'Leaf', emoji: '🍃', colour: 'Green', c: '#22c55e' },
            { object: 'Apple', emoji: '🍎', colour: 'Red', c: '#ef4444' },
            { object: 'Water drop', emoji: '💧', colour: 'Blue', c: '#3b82f6' },
            { object: 'Carrot', emoji: '🥕', colour: 'Orange', c: '#f97316' },
            { object: 'Flower', emoji: '🌸', colour: 'Pink', c: '#ec4899' },
            { object: 'Grapes', emoji: '🍇', colour: 'Purple', c: '#a855f7' },
            { object: 'Chocolate', emoji: '🍫', colour: 'Brown', c: '#8b5cf6' }
        ];
        const task = tasks[Math.floor(Math.random() * tasks.length)];
        const correctColour = COLOURS.find(c => c.n === task.colour);
        const colourChoices = shuffle([
            correctColour,
            ...shuffle(COLOURS.filter(c => c.n !== task.colour)).slice(0, 4)
        ].filter(Boolean));
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">Fill the ${task.object} with ${task.colour}.</div>
                <div id="fill-object" style="font-size:8rem; filter:grayscale(1); margin:1.5rem 0; transition:filter 0.3s, transform 0.3s;">${task.emoji}</div>
                <div class="elz-choices cols-3">
                    ${colourChoices.map(c => `<button class="elz-choice-btn" onclick="checkColourFill(this, '${c.n}', '${task.colour}')" style="background:${c.c}; color:${c.n === 'White' || c.n === 'Yellow' ? '#1e293b' : '#fff'}; ${c.border || ''}">${c.n}</button>`).join('')}
                </div>
            </div>
        `;
        speak(`Fill the ${task.object} with ${task.colour}.`);
    }

    window.checkColourFill = function(btn, selected, correct) {
        if (selected === correct) {
            const obj = document.getElementById('fill-object');
            obj.style.filter = 'grayscale(0)';
            obj.style.transform = 'scale(1.15)';
            speak(`Great. ${correct}.`);
            addStar(3);
            setTimeout(() => renderColourFill(document.getElementById('elz-act-container')), 1600);
        } else {
            btn.style.opacity = '0.45';
            speak(`Look for ${correct}.`);
        }
    };

    function renderShapeSorting(container) {
        const picks = SHAPES.slice(0, 5);
        container.innerHTML = `
            <div class="elz-card">
                <div class="elz-question-text" style="text-align:center;">Drag each shape into its matching hole.</div>
                <div style="display:flex; flex-wrap:wrap; gap:1rem; justify-content:center; margin:1.5rem 0;">
                    ${picks.map(s => `<div ondrop="dropShape(event, '${s.n}')" ondragover="event.preventDefault()" style="width:110px; height:110px; border:4px dashed ${s.c}; border-radius:18px; display:flex; align-items:center; justify-content:center; color:#94a3b8; font-weight:800; transition:all 0.25s ease;">${s.n}</div>`).join('')}
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:1rem; justify-content:center;">
                    ${shuffle(picks).map(s => `<div draggable="true" ondragstart="event.dataTransfer.setData('shape', '${s.n}')" style="width:86px; height:86px; background:${s.c}; ${s.d || ''}; cursor:grab; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:900;">${s.e || ''}</div>`).join('')}
                </div>
            </div>
        `;
        window._sortedShapes = 0;
        speak("Match the shapes.");
    }

    window.dropShape = function(event, target) {
        event.preventDefault();
        const shape = event.dataTransfer.getData('shape');
        if (shape === target) {
            const matchedShape = SHAPES.find(s => s.n === target);
            event.currentTarget.style.background = matchedShape?.c || '#22c55e';
            event.currentTarget.style.border = 'none';
            event.currentTarget.style.color = '#fff';
            event.currentTarget.style.clipPath = '';
            event.currentTarget.style.borderRadius = '18px';
            event.currentTarget.style.width = '110px';
            event.currentTarget.style.height = '110px';
            if (matchedShape?.d) event.currentTarget.style.cssText += matchedShape.d;
            event.currentTarget.textContent = matchedShape?.e || '';
            window._sortedShapes += 1;
            speak(`${target}. Correct.`);
            addStar(1, false);
            if (window._sortedShapes >= 5) {
                addStar(4);
                speak("All shapes sorted.");
            }
        } else {
            event.currentTarget.style.animation = 'elz-shake 0.4s ease';
            speak("Try the matching hole.");
            setTimeout(() => event.currentTarget.style.animation = '', 450);
        }
    };

    function renderAnimalSoundMatch(container) {
        const correct = ANIMALS[Math.floor(Math.random() * 6)];
        const choices = shuffle([correct, ...ANIMALS.filter(a => a.n !== correct.n).slice(6, 12)].slice(0, 3));
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">Listen and choose the animal.</div>
                <button class="elz-choice-btn" onclick="playCurrentAnimalSound()" style="font-size:1.4rem; margin:1rem auto; display:block;">🔊 Play Sound</button>
                <div class="elz-choices cols-3">
                    ${choices.map(a => `<button class="elz-choice-btn" onclick="checkAnimalSoundMatch(this, '${a.n}', '${correct.n}')" style="font-size:3.5rem;">${a.e}<div style="font-size:1.1rem;">${a.n}</div></button>`).join('')}
                </div>
            </div>
        `;
        window._currentAnimalSound = correct;
        setTimeout(window.playCurrentAnimalSound, 300);
    }

    window.playCurrentAnimalSound = function() {
        const a = window._currentAnimalSound;
        if (!a) return;
        if (animalAudioPlayer) animalAudioPlayer.pause();
        animalAudioPlayer = new Audio(a.audio);
        animalAudioPlayer.play().catch(() => speak(`Listen for ${a.n}.`));
    };

    window.checkAnimalSoundMatch = function(btn, selected, correct) {
        if (selected === correct) {
            btn.style.background = '#22c55e';
            speak(`Correct. This is a ${correct}.`);
            addStar(3);
            setTimeout(() => renderAnimalSoundMatch(document.getElementById('elz-act-container')), 1500);
        } else {
            btn.style.background = '#ef4444';
            speak("Listen again and try.");
            setTimeout(() => btn.style.background = '', 700);
        }
    };

    // ─── UKG LEARN + PRACTICE ───
    function renderPhonicsBlends(container) {
        const wordBank = [
            { w: 'CAT', e: '🐱' }, { w: 'SUN', e: '☀️' }, { w: 'DOG', e: '🐶' }, { w: 'BAT', e: '🏏' },
            { w: 'HAT', e: '🎩' }, { w: 'PIG', e: '🐷' }, { w: 'FOX', e: '🦊' }, { w: 'BUS', e: '🚌' },
            { w: 'CUP', e: '☕' }, { w: 'PEN', e: '🖊️' }, { w: 'BAG', e: '🎒' }, { w: 'CAP', e: '🧢' },
            { w: 'BOX', e: '📦' }, { w: 'BED', e: '🛏️' }, { w: 'VAN', e: '🚐' }, { w: 'HEN', e: '🐔' },
            { w: 'JAM', e: '🍓' }, { w: 'MAP', e: '🗺️' }, { w: 'WEB', e: '🕸️' }, { w: 'BUG', e: '🐛' }
        ];
        const words = shuffle(wordBank).slice(0, 6);
        container.innerHTML = `<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:1rem;">${words.map((word, i) => `
            <button class="elz-grid-card" onclick="playPhonicsBlend(${i})" style="background:rgba(255,255,255,0.08); border:2px solid #f472b6; border-radius:16px; padding:1.5rem; cursor:pointer;">
                <div style="font-size:4rem;">${word.e}</div>
                <div style="font-size:2rem; letter-spacing:0.35rem; font-weight:900; color:#f472b6;">${word.w}</div>
            </button>`).join('')}</div>`;
        window._phonicsWords = words;
        speak("Tap a word. Hear the sounds blend together.");
    }

    window.playPhonicsBlend = function(index) {
        const word = window._phonicsWords[index].w;
        speak(`${word.split('').join('. ')}. ${word}.`);
        addStar();
    };

    function renderAdditionStory(container) {
        const storyOptions = [
            { name: 'Riya', item: 'apples', icon: '🍎', a: 2, b: 2 },
            { name: 'Aarav', item: 'stars', icon: '⭐', a: 3, b: 2 },
            { name: 'Maya', item: 'flowers', icon: '🌸', a: 4, b: 1 },
            { name: 'Kabir', item: 'balls', icon: '⚽', a: 2, b: 3 },
            { name: 'Anika', item: 'books', icon: '📘', a: 1, b: 4 },
            { name: 'Ishaan', item: 'bananas', icon: '🍌', a: 3, b: 3 },
            { name: 'Tara', item: 'balloons', icon: '🎈', a: 5, b: 2 },
            { name: 'Neel', item: 'cars', icon: '🚗', a: 4, b: 3 }
        ];
        const story = storyOptions[Math.floor(Math.random() * storyOptions.length)];
        window._additionStory = story;
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div id="addition-story-text" class="elz-question-text">${story.name} has ${story.a} ${story.item}.</div>
                <div id="addition-story-stage" style="font-size:4rem; min-height:130px; margin:1rem 0;">${Array(story.a).fill(story.icon).join(' ')}</div>
                <button class="elz-choice-btn" onclick="nextAdditionStoryStep()" style="font-size:1.4rem;">Next</button>
            </div>
        `;
        window._additionStoryStep = 0;
        speak(`${story.name} has ${story.a} ${story.item}.`);
    }

    window.nextAdditionStoryStep = function() {
        const text = document.getElementById('addition-story-text');
        const stage = document.getElementById('addition-story-stage');
        const story = window._additionStory;
        if (!story) return;
        window._additionStoryStep += 1;
        if (window._additionStoryStep === 1) {
            text.textContent = `${story.name} gets ${story.b} more ${story.item}.`;
            stage.textContent = `${Array(story.a).fill(story.icon).join(' ')}   +   ${Array(story.b).fill(story.icon).join(' ')}`;
            speak(`${story.name} gets ${story.b} more ${story.item}.`);
        } else {
            const total = story.a + story.b;
            text.textContent = `${story.a} + ${story.b} = ${total}`;
            stage.textContent = Array(total).fill(story.icon).join(' ');
            speak(`${story.a} plus ${story.b} equals ${total}.`);
            addStar(3);
        }
    };

    function renderCalendarSeasons(container) {
        const days = ['Monday school', 'Tuesday park', 'Wednesday painting', 'Thursday music', 'Friday story', 'Saturday games', 'Sunday family'];
        const months = ['January winter', 'March spring', 'June summer', 'August rain', 'December snow'];
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">Tap a day or month.</div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:0.8rem; margin:1rem 0;">
                    ${days.map(d => `<button class="elz-choice-btn" onclick="speak('${d.replace(' ', '. ')}'); addStar();">${d.split(' ')[0]}</button>`).join('')}
                </div>
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:0.8rem; margin-top:1rem;">
                    ${months.map(m => `<button class="elz-choice-btn" onclick="speak('${m.replace(' ', '. ')}'); addStar();" style="background:#fbbf24; color:#1e293b;">${m.split(' ')[0]}</button>`).join('')}
                </div>
            </div>
        `;
        speak("Let's learn days, months, and seasons.");
    }

    function renderDaysToday(container) {
        const now = new Date();
        const dayName = now.toLocaleDateString(undefined, { weekday: 'long' });
        const dayFacts = {
            Sunday: 'Sunday is often a family and rest day.',
            Monday: 'Monday is the first school day of the week.',
            Tuesday: 'Tuesday comes after Monday.',
            Wednesday: 'Wednesday is the middle of the school week.',
            Thursday: 'Thursday comes before Friday.',
            Friday: 'Friday is the last school day for many children.',
            Saturday: 'Saturday is often a games and fun day.'
        };
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">Today is</div>
                <div style="font-size:4rem; margin:1rem 0;">📅</div>
                <div style="font-size:3rem; font-weight:900; color:#fbbf24; margin-bottom:1rem;">${dayName}</div>
                <button class="elz-choice-btn" onclick="speak('${dayName}. ${dayFacts[dayName]}'); addStar();" style="font-size:1.3rem;">Listen</button>
            </div>
        `;
        speak(`Today is ${dayName}.`);
    }

    function renderMonthsToday(container) {
        const now = new Date();
        const monthName = now.toLocaleDateString(undefined, { month: 'long' });
        const monthNumber = now.getMonth() + 1;
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">This month is</div>
                <div style="font-size:4rem; margin:1rem 0;">🗓️</div>
                <div style="font-size:3rem; font-weight:900; color:#fb923c; margin-bottom:0.5rem;">${monthName}</div>
                <div style="font-size:1.1rem; color:#94a3b8; margin-bottom:1rem;">Month number ${monthNumber}</div>
                <button class="elz-choice-btn" onclick="speak('${monthName}. It is month number ${monthNumber}.'); addStar();" style="font-size:1.3rem; background:#fb923c; color:#1e293b;">Listen</button>
            </div>
        `;
        speak(`This month is ${monthName}.`);
    }

    function renderCommunityHelpersLesson(container) {
        const helpers = [
            { n: 'Doctor', e: '👩‍⚕️', says: 'I help people feel better.' },
            { n: 'Teacher', e: '👩‍🏫', says: 'I help children learn.' },
            { n: 'Firefighter', e: '👨‍🚒', says: 'I help when there is a fire.' },
            { n: 'Police Officer', e: '👮', says: 'I help keep people safe.' },
            { n: 'Farmer', e: '🧑‍🌾', says: 'I grow food for everyone.' },
            { n: 'Chef', e: '🧑‍🍳', says: 'I cook tasty meals.' },
            { n: 'Pilot', e: '🧑‍✈️', says: 'I fly airplanes.' },
            { n: 'Scientist', e: '🧑‍🔬', says: 'I ask questions and do experiments.' },
            { n: 'Mechanic', e: '🧑‍🔧', says: 'I fix machines and vehicles.' },
            { n: 'Artist', e: '🧑‍🎨', says: 'I make pictures and beautiful things.' },
            { n: 'Judge', e: '🧑‍⚖️', says: 'I help people follow rules and be fair.' },
            { n: 'Construction Worker', e: '👷', says: 'I help build houses, roads, and bridges.' },
            { n: 'Dentist', e: '🦷', says: 'I help keep teeth clean and healthy.' },
            { n: 'Post Worker', e: '📮', says: 'I deliver letters and parcels.' },
            { n: 'Shopkeeper', e: '🏪', says: 'I help people buy things they need.' },
            { n: 'Bus Driver', e: '🚌', says: 'I drive people safely from place to place.' }
        ];
        container.innerHTML = `<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:1rem;">${helpers.map((h, i) => `
            <button class="elz-grid-card" onclick="playHelperLesson(${i})" style="background:rgba(255,255,255,0.08); border:2px solid #4ade80; border-radius:16px; padding:1.5rem; cursor:pointer;">
                <div style="font-size:4.5rem;">${h.e}</div>
                <div style="font-size:1.3rem; font-weight:900; color:#f1f5f9;">${h.n}</div>
            </button>`).join('')}</div>`;
        window._helperLessons = helpers;
        speak("Tap a community helper.");
    }

    window.playHelperLesson = function(index) {
        const h = window._helperLessons[index];
        speak(`I am a ${h.n}. ${h.says}`);
        addStar();
    };

    function renderCodingLogicIntro(container) {
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">Tap arrows to give instructions.</div>
                <div id="logic-board" style="position:relative; width:min(320px, 90vw); height:220px; margin:1.5rem auto; background:rgba(255,255,255,0.08); border-radius:18px;">
                    <div id="logic-friend" style="position:absolute; left:130px; top:80px; font-size:3rem; transition:left 0.25s, top 0.25s;">🙂</div>
                </div>
                <div style="display:flex; justify-content:center; gap:0.8rem; flex-wrap:wrap;">
                    ${['Left','Up','Down','Right'].map(d => `<button class="elz-choice-btn" onclick="moveLogicFriend('${d}')" style="min-width:90px;">${d}</button>`).join('')}
                </div>
            </div>
        `;
        window._logicPos = { x: 130, y: 80 };
        speak("We are giving instructions to our friend. Computers work the same way.");
    }

    window.moveLogicFriend = function(dir) {
        const pos = window._logicPos;
        if (dir === 'Left') pos.x = Math.max(10, pos.x - 40);
        if (dir === 'Right') pos.x = Math.min(260, pos.x + 40);
        if (dir === 'Up') pos.y = Math.max(10, pos.y - 40);
        if (dir === 'Down') pos.y = Math.min(160, pos.y + 40);
        const friend = document.getElementById('logic-friend');
        friend.style.left = `${pos.x}px`;
        friend.style.top = `${pos.y}px`;
        speak(dir);
        addStar(1, false);
    };

    function renderWordBuilding(container) {
        const wordBank = [
            { w: 'CAT', e: '🐱' }, { w: 'DOG', e: '🐶' }, { w: 'SUN', e: '☀️' }, { w: 'BAT', e: '🏏' },
            { w: 'HAT', e: '🎩' }, { w: 'PIG', e: '🐷' }, { w: 'FOX', e: '🦊' }, { w: 'BUS', e: '🚌' },
            { w: 'CUP', e: '☕' }, { w: 'PEN', e: '🖊️' }, { w: 'BAG', e: '🎒' }, { w: 'CAP', e: '🧢' }
        ];
        const lastWord = window._lastBuildWord;
        const choices = wordBank.filter(w => w.w !== lastWord);
        const target = choices[Math.floor(Math.random() * choices.length)];
        window._lastBuildWord = target.w;
        const extraLetters = shuffle('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(l => !target.w.includes(l))).slice(0, 3);
        const letters = shuffle([...target.w.split(''), ...extraLetters]);
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div style="font-size:5rem;">${target.e}</div>
                <div class="elz-question-text">Build the word ${target.w}.</div>
                <div id="word-slots" style="display:flex; justify-content:center; gap:0.7rem; margin:1rem 0;">
                    ${Array.from({ length: target.w.length }, (_, i) => `<div ondrop="dropWordLetter(event, ${i})" ondragover="event.preventDefault()" style="width:78px; height:78px; border:3px dashed #a855f7; border-radius:16px; display:flex; align-items:center; justify-content:center; font-size:2.5rem; font-weight:900;"></div>`).join('')}
                </div>
                <div style="display:flex; justify-content:center; gap:0.7rem; flex-wrap:wrap;">
                    ${letters.map(l => `<div draggable="true" ondragstart="event.dataTransfer.setData('letter', '${l}')" style="width:70px; height:70px; background:#a855f7; color:#fff; border-radius:14px; display:flex; align-items:center; justify-content:center; font-size:2rem; font-weight:900; cursor:grab;">${l}</div>`).join('')}
                </div>
            </div>
        `;
        window._wordSlots = Array(target.w.length).fill('');
        window._targetWord = target.w;
        speak(`Drag the letters to spell ${target.w}.`);
    }

    window.dropWordLetter = function(event, index) {
        event.preventDefault();
        const letter = event.dataTransfer.getData('letter');
        event.currentTarget.textContent = letter;
        window._wordSlots[index] = letter;
        const built = window._wordSlots.join('');
        if (window._wordSlots.every(Boolean)) {
            if (built === window._targetWord) {
                speak(`Correct. ${window._targetWord}.`);
                addStar(4);
                setTimeout(() => renderWordBuilding(document.getElementById('elz-act-container')), 1300);
            } else {
                speak(`Try again. Listen. ${window._targetWord}.`);
            }
        }
    };

    function renderAdditionVisualPractice(container) {
        const iconChoices = ['⭐', '🍎', '🎈', '🍌', '🌸', '⚽', '🚗', '📘'];
        const icon = iconChoices[Math.floor(Math.random() * iconChoices.length)];
        const a = Math.floor(Math.random() * 5) + 1;
        const b = Math.floor(Math.random() * 5) + 1;
        const ans = a + b;
        const options = shuffle([ans, ans + 1, Math.max(1, ans - 1)]);
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div style="font-size:3rem; color:#38bdf8; font-weight:900;">${a} + ${b} = ?</div>
                <div id="visual-stars" style="font-size:3rem; margin:1.5rem 0;">${Array(a).fill(icon).join(' ')} + ${Array(b).fill(icon).join(' ')}</div>
                <div class="elz-choices cols-3">${options.map(o => `<button class="elz-choice-btn" onclick="checkVisualAddition(this, ${o}, ${ans}, '${icon}')" style="font-size:2.4rem;">${o}</button>`).join('')}</div>
            </div>
        `;
        speak(`What is ${a} plus ${b}?`);
    }

    window.checkVisualAddition = function(btn, selected, correct, icon) {
        if (selected === correct) {
            document.getElementById('visual-stars').textContent = Array(correct).fill(icon).join(' ');
            btn.style.background = '#22c55e';
            speak('Correct.');
            addStar(3);
            setTimeout(() => renderAdditionVisualPractice(document.getElementById('elz-act-container')), 1300);
        } else {
            btn.style.background = '#ef4444';
            speak("Count again.");
            setTimeout(() => btn.style.background = '', 700);
        }
    };

    function renderSentenceCompletion(container) {
        const tasks = [
            { emoji: '👦🍛', text: 'The boy is ___ food.', answer: 'eating', choices: ['eating', 'sleeping', 'running'], hint: 'Look at the food.' },
            { emoji: '👧📖', text: 'The girl is ___ a book.', answer: 'reading', choices: ['reading', 'jumping', 'cooking'], hint: 'Look at the book.' },
            { emoji: '🐶🏃', text: 'The dog is ___.', answer: 'running', choices: ['running', 'reading', 'flying'], hint: 'Look at the dog.' },
            { emoji: '👶😴', text: 'The baby is ___.', answer: 'sleeping', choices: ['sleeping', 'driving', 'painting'], hint: 'Look at the baby.' },
            { emoji: '🧑‍🎨🎨', text: 'The artist is ___.', answer: 'painting', choices: ['painting', 'eating', 'swimming'], hint: 'Look at the colours.' },
            { emoji: '👩‍🍳🍲', text: 'The chef is ___.', answer: 'cooking', choices: ['cooking', 'sleeping', 'writing'], hint: 'Look at the pot.' }
        ];
        const lastSentence = window._lastSentenceAnswer;
        const available = tasks.filter(t => t.answer !== lastSentence);
        const task = available[Math.floor(Math.random() * available.length)];
        window._lastSentenceAnswer = task.answer;
        window._sentenceTask = task;
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div style="font-size:5rem;">${task.emoji}</div>
                <div class="elz-question-text">${task.text}</div>
                <div class="elz-choices cols-3">
                    ${shuffle(task.choices).map(w => `<button class="elz-choice-btn" onclick="checkSentenceWord(this, '${w}')" style="font-size:1.5rem;">${w}</button>`).join('')}
                </div>
            </div>
        `;
        speak(task.text.replace('___', 'blank'));
    }

    window.checkSentenceWord = function(btn, word) {
        const task = window._sentenceTask;
        if (task && word === task.answer) {
            btn.style.background = '#22c55e';
            speak('Correct.');
            addStar(3);
            setTimeout(() => renderSentenceCompletion(document.getElementById('elz-act-container')), 1300);
        } else {
            btn.style.background = '#ef4444';
            speak(task?.hint || "Look at the picture.");
            setTimeout(() => btn.style.background = '', 900);
        }
    };

    function renderCommunityHelperQuiz(container) {
        const helperQuestions = [
            {
                question: 'There is a fire in a building. Who do we call?',
                answer: 'Firefighter',
                choices: [
                    { n: 'Doctor', e: '👩‍⚕️' },
                    { n: 'Firefighter', e: '👨‍🚒' },
                    { n: 'Teacher', e: '👩‍🏫' }
                ],
                hint: 'Fire needs a firefighter.'
            },
            {
                question: 'You are sick and need medicine. Who helps you?',
                answer: 'Doctor',
                choices: [
                    { n: 'Doctor', e: '👩‍⚕️' },
                    { n: 'Chef', e: '🧑‍🍳' },
                    { n: 'Pilot', e: '🧑‍✈️' }
                ],
                hint: 'A doctor helps sick people.'
            },
            {
                question: 'You want to learn reading and numbers. Who helps you?',
                answer: 'Teacher',
                choices: [
                    { n: 'Mechanic', e: '🧑‍🔧' },
                    { n: 'Teacher', e: '👩‍🏫' },
                    { n: 'Farmer', e: '🧑‍🌾' }
                ],
                hint: 'A teacher helps children learn.'
            },
            {
                question: 'Who grows food for us?',
                answer: 'Farmer',
                choices: [
                    { n: 'Farmer', e: '🧑‍🌾' },
                    { n: 'Dentist', e: '🦷' },
                    { n: 'Police Officer', e: '👮' }
                ],
                hint: 'A farmer grows food.'
            },
            {
                question: 'Who cooks food in a kitchen?',
                answer: 'Chef',
                choices: [
                    { n: 'Chef', e: '🧑‍🍳' },
                    { n: 'Scientist', e: '🧑‍🔬' },
                    { n: 'Bus Driver', e: '🚌' }
                ],
                hint: 'A chef cooks food.'
            },
            {
                question: 'Who flies an airplane?',
                answer: 'Pilot',
                choices: [
                    { n: 'Post Worker', e: '📮' },
                    { n: 'Pilot', e: '🧑‍✈️' },
                    { n: 'Artist', e: '🧑‍🎨' }
                ],
                hint: 'A pilot flies an airplane.'
            },
            {
                question: 'Who fixes cars and machines?',
                answer: 'Mechanic',
                choices: [
                    { n: 'Mechanic', e: '🧑‍🔧' },
                    { n: 'Teacher', e: '👩‍🏫' },
                    { n: 'Chef', e: '🧑‍🍳' }
                ],
                hint: 'A mechanic fixes machines.'
            },
            {
                question: 'Who keeps our teeth healthy?',
                answer: 'Dentist',
                choices: [
                    { n: 'Dentist', e: '🦷' },
                    { n: 'Farmer', e: '🧑‍🌾' },
                    { n: 'Artist', e: '🧑‍🎨' }
                ],
                hint: 'A dentist helps with teeth.'
            }
        ];
        const lastHelperQuestion = window._lastHelperQuestion;
        const available = helperQuestions.filter(q => q.answer !== lastHelperQuestion);
        const task = available[Math.floor(Math.random() * available.length)];
        window._lastHelperQuestion = task.answer;
        window._helperQuizTask = task;
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">${task.question}</div>
                <div class="elz-choices cols-3">
                    ${shuffle(task.choices).map(h => `<button class="elz-choice-btn" onclick="checkHelperQuiz(this, '${h.n}')" style="font-size:3.5rem;">${h.e}<div style="font-size:1.1rem;">${h.n}</div></button>`).join('')}
                </div>
            </div>
        `;
        speak(task.question);
    }

    window.checkHelperQuiz = function(btn, name) {
        const task = window._helperQuizTask;
        if (task && name === task.answer) {
            btn.style.background = '#22c55e';
            speak('Correct.');
            addStar(3);
            setTimeout(() => renderCommunityHelperQuiz(document.getElementById('elz-act-container')), 1300);
        } else {
            btn.style.background = '#f59e0b';
            speak(task?.hint || 'Try another helper.');
            setTimeout(() => btn.style.background = '', 1200);
        }
    };

    function renderCodingPathGame(container) {
        const pathTasks = [
            { start: { x: 0, y: 0 }, star: { x: 3, y: 2 } },
            { start: { x: 3, y: 0 }, star: { x: 0, y: 3 } },
            { start: { x: 1, y: 3 }, star: { x: 3, y: 0 } },
            { start: { x: 2, y: 0 }, star: { x: 0, y: 2 } },
            { start: { x: 0, y: 3 }, star: { x: 2, y: 1 } },
            { start: { x: 3, y: 3 }, star: { x: 1, y: 0 } }
        ];
        const lastPath = window._lastPathIndex;
        const available = pathTasks.map((task, index) => ({ task, index })).filter(item => item.index !== lastPath);
        const picked = available[Math.floor(Math.random() * available.length)];
        window._lastPathIndex = picked.index;
        container.innerHTML = `
            <div class="elz-card" style="text-align:center;">
                <div class="elz-question-text">Move the friend to the star.</div>
                <div id="path-grid" style="display:grid; grid-template-columns:repeat(4, 64px); gap:6px; justify-content:center; margin:1rem auto;"></div>
                <div style="display:flex; justify-content:center; gap:0.7rem; flex-wrap:wrap;">
                    ${['Up','Down','Left','Right'].map(d => `<button class="elz-choice-btn" onclick="movePathFriend('${d}')" style="min-width:90px;">${d}</button>`).join('')}
                </div>
            </div>
        `;
        window._pathPos = { ...picked.task.start };
        window._pathStar = { ...picked.task.star };
        window._pathComplete = false;
        drawPathGrid();
        speak("Use arrows to move to the star.");
    }

    function drawPathGrid() {
        const grid = document.getElementById('path-grid');
        if (!grid) return;
        grid.innerHTML = '';
        for (let y = 0; y < 4; y++) {
            for (let x = 0; x < 4; x++) {
                const isFriend = window._pathPos.x === x && window._pathPos.y === y;
                const isStar = window._pathStar && x === window._pathStar.x && y === window._pathStar.y;
                grid.innerHTML += `<div style="width:64px; height:64px; border-radius:12px; background:rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:center; font-size:2rem; border:2px solid rgba(255,255,255,0.14);">${isFriend ? '🙂' : (isStar ? '⭐' : '')}</div>`;
            }
        }
    }

    window.movePathFriend = function(dir) {
        if (window._pathComplete) return;
        const p = window._pathPos;
        if (dir === 'Right') p.x = Math.min(3, p.x + 1);
        if (dir === 'Left') p.x = Math.max(0, p.x - 1);
        if (dir === 'Down') p.y = Math.min(3, p.y + 1);
        if (dir === 'Up') p.y = Math.max(0, p.y - 1);
        drawPathGrid();
        speak(dir);
        if (window._pathStar && p.x === window._pathStar.x && p.y === window._pathStar.y) {
            window._pathComplete = true;
            speak("You reached the star.");
            addStar(5);
            setTimeout(() => renderCodingPathGame(document.getElementById('elz-act-container')), 1500);
        }
    };

    // ─── Utilities ───
    function addStar(count = 1, animate = true) {
        sessionStars += count;
        localStorage.setItem(`elz_stars_${currentGrade}`, sessionStars);
        const el = document.getElementById('elz-total-stars');
        el.textContent = sessionStars;
        if(animate) {
            el.parentElement.style.animation = 'elz-reward-pop 0.3s ease';
            setTimeout(() => el.parentElement.style.animation = '', 300);
            if (window.confetti && count > 1) window.confetti({particleCount: 30, spread: 50});
        }
    }
    window.addStar = addStar;

    // ─── Mascot ───
    const mascotMsgs = [
        "You are doing amazing!", "Keep going, little star!",
        "Learning is so much fun!", "You are super smart!",
        "I believe in you!", "Great effort, champ!"
    ];
    window.speakMascot = function() {
        const msg = mascotMsgs[Math.floor(Math.random() * mascotMsgs.length)];
        speak(msg);
        const bubble = document.getElementById('elz-mascot-bubble');
        bubble.textContent = msg;
        bubble.classList.add('show');
        setTimeout(() => bubble.classList.remove('show'), 3000);
        const m = document.getElementById('elz-mascot-icon');
        m.classList.add('cheer');
        setTimeout(() => m.classList.remove('cheer'), 600);
    };

    // ─── Tracking & Profile ───
    function saveTrackingData(activityLabel, secondsSpent) {
        if(secondsSpent < 2) return; // ignore accidental clicks
        const userStr = localStorage.getItem('user');
        if(!userStr) return;
        const user = JSON.parse(userStr);
        const key = `elz_tracking_${user.username}`;
        let tracking = JSON.parse(localStorage.getItem(key) || '{}');
        
        const today = new Date().toISOString().slice(0,10);
        if(!tracking[today]) tracking[today] = {};
        
        tracking[today][activityLabel] = (tracking[today][activityLabel] || 0) + secondsSpent;
        localStorage.setItem(key, JSON.stringify(tracking));
    }

    window.openElzProfile = function() {
        // Stop timer if they are currently inside an activity and click profile
        if (activityStartTime > 0 && currentActivityLabel) {
            const timeSpent = Math.round((Date.now() - activityStartTime) / 1000);
            saveTrackingData(currentActivityLabel, timeSpent);
            activityStartTime = Date.now(); // reset timer for the same activity
        }

        const userStr = localStorage.getItem('user');
        if(!userStr) return;
        const user = JSON.parse(userStr);
        const tracking = JSON.parse(localStorage.getItem(`elz_tracking_${user.username}`) || '{}');

        let html = '';
        const dates = Object.keys(tracking).sort().reverse();
        
        if (dates.length === 0) {
            html = `<p style="text-align:center;">No activity recorded yet. Let's start learning!</p>`;
        } else {
            dates.forEach(date => {
                html += `<div style="background:rgba(255,255,255,0.05); padding:1rem; border-radius:12px; margin-bottom:1rem;">
                            <h3 style="color:#fbbf24; border-bottom:1px solid rgba(255,255,255,0.1); padding-bottom:0.5rem; margin-bottom:0.5rem; font-size:1.1rem;">${new Date(date).toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'})}</h3>
                            <ul style="list-style:none; padding:0; margin:0;">`;
                let totalSec = 0;
                for (const [act, sec] of Object.entries(tracking[date])) {
                    const m = Math.floor(sec / 60);
                    const s = sec % 60;
                    const timeStr = m > 0 ? `${m}m ${s}s` : `${s}s`;
                    html += `<li style="display:flex; justify-content:space-between; margin-bottom:0.3rem;">
                                <span>${act}</span>
                                <span style="font-weight:bold; color:#a855f7;">${timeStr}</span>
                             </li>`;
                    totalSec += sec;
                }
                const tm = Math.floor(totalSec/60);
                const ts = totalSec % 60;
                html += `</ul><div style="text-align:right; margin-top:0.5rem; font-size:0.9rem; color:#4ade80;">Total: ${tm}m ${ts}s</div></div>`;
            });
        }
        
        document.getElementById('elz-stats-container').innerHTML = html;
        document.getElementById('elz-profile-modal').style.display = 'flex';
    };

    window.openElzEditProfile = function() {
        const userStr = localStorage.getItem('user');
        if(!userStr) return;
        const user = JSON.parse(userStr);
        document.getElementById('elz-edit-name').value = user.username || '';
        document.getElementById('elz-edit-profile-modal').style.display = 'flex';
    };

    window.saveElzProfile = async function() {
        const newName = document.getElementById('elz-edit-name').value.trim();
        const oldPwd = document.getElementById('elz-edit-old-pwd').value;
        const newPwd = document.getElementById('elz-edit-new-pwd').value;
        const msgEl = document.getElementById('elz-edit-msg');
        
        if(!newName) return;
        msgEl.textContent = '';
        msgEl.style.color = '#ef4444';
        
        try {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            if(!userStr) return;
            const user = JSON.parse(userStr);
            
            // First update profile
            const profileRes = await fetch('/api/user/profile', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                body: JSON.stringify({ username: newName, userClass: user.userClass })
            });
            
            if(!profileRes.ok) throw new Error("Failed to update name");
            
            // If password update requested
            if (oldPwd || newPwd) {
                if (!oldPwd || !newPwd) {
                    msgEl.textContent = "Both current and new passwords are required to change password.";
                    return;
                }
                const pwdRes = await fetch('/api/user/change-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
                    body: JSON.stringify({ currentPassword: oldPwd, newPassword: newPwd })
                });
                
                const pwdData = await pwdRes.json();
                if(!pwdRes.ok) {
                    msgEl.textContent = pwdData.msg || "Failed to update password";
                    return;
                }
            }
            
            // Success
            user.username = newName;
            localStorage.setItem('user', JSON.stringify(user));
            document.getElementById('elz-display-name').textContent = newName;
            
            msgEl.style.color = '#4ade80';
            msgEl.textContent = "✓ Saved!";
            
            setTimeout(() => {
                document.getElementById('elz-edit-profile-modal').style.display = 'none';
                document.getElementById('elz-edit-old-pwd').value = '';
                document.getElementById('elz-edit-new-pwd').value = '';
                msgEl.textContent = '';
            }, 1000);
            
        } catch(e) {
            console.log("Failed to sync profile to server:", e);
            msgEl.textContent = "Error saving profile.";
        }
    };

})();
