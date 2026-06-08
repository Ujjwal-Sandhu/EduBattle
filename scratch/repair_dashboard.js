const fs = require('fs');
const path = '/Users/priyavartjakhar/Edubattle/Edu/client/dashboard.html';
let content = fs.readFileSync(path, 'utf8');

// Fix the mangled section in lz-topic-view/page-connect
const mangledRegex = /<button class="btn-action alt" onclick="hi.*?<\/div>nt-size:0.9rem; pointer-events:none;">🔍<\/span>/s;
const fixedContent = `                        <button class="btn-action alt" onclick="hideTopicView()">← Back to Subjects</button>
                    </div>
                </div>
                <div id="lz-content-area"
                    style="min-height:400px; background:rgba(0,0,0,0.3); border-radius:10px; padding:1.5rem;"></div>
            </div>
        </main>
    </div>


    <!-- ══════════════════════════════════════════════
         CONNECT PAGE
    ══════════════════════════════════════════════ -->
    <div id="page-connect" class="spa-page" style="display:none;">
        <header class="topbar">
            <div class="topbar-left">
                <h2 style="margin:0; font-size:1rem; font-weight:700; display:flex; align-items:center; gap:0.5rem;"><i
                        data-lucide="users" style="width:18px;height:18px;"></i> Connect</h2>
            </div>
        </header>

        <main class="dashboard-main">

            <!-- Hero -->
            <div class="page-hero"
                style="background:linear-gradient(135deg,rgba(147,51,234,0.13),rgba(236,72,153,0.07)); border:1px solid rgba(147,51,234,0.22);">
                <div class="page-hero-icon"><i data-lucide="handshake"></i></div>
                <div>
                    <h2 class="page-hero-title">Find Battle Partners</h2>
                    <p class="page-hero-sub">Discover students from your class, challenge them to duels, and grow your
                        network.</p>
                </div>
            </div>

            <!-- Search + Filter bar -->
            <div style="display:flex; align-items:center; gap:0.75rem; margin-top:1.5rem; flex-wrap:wrap;">
                <!-- Search -->
                <div style="position:relative; flex:1; min-width:220px; max-width:420px;">
                    <span
                        style="position:absolute; left:0.85rem; top:50%; transform:translateY(-50%); color:var(--text-muted); font-size:0.9rem; pointer-events:none;">🔍</span>`;

content = content.replace(mangledRegex, fixedContent);

// Remove class filters from connect-filter-panel
const filterRegex = /<div\s+style="font-size:0.7rem; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var\(--text-muted\); margin-bottom:0.65rem;">\s+Class<\/div>\s+<div style="display:flex; flex-direction:column; gap:0.3rem;" id="connect-class-filters">.*?<\/div>/s;
content = content.replace(filterRegex, '<div style="display:none; flex-direction:column; gap:0.3rem;" id="connect-class-filters"></div>');

fs.writeFileSync(path, content);
console.log('File repaired successfully');
