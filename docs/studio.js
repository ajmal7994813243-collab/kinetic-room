'use strict';
const $ = id => document.getElementById(id), main = $('main'), dialog = $('dialog');
const paths = { studio: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16m10-16v16M3 9h4m-4 6h4m10-6h4m-4 6h4"/>', frame: '<rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 5-3v10l-5-3M6 14l3-3 4 4"/>', spark: '<path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2zM20 2v4m-2-2h4"/>', folder: '<path d="M3 7V5h7l2 3h9v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z"/>', image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.3"/><path d="m3 17 5-5 4 4 3-3 6 6"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 4m0 2v.1"/>', panel: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M9 5v14"/>', sliders: '<path d="M3 7h7m4 0h7M3 17h11m4 0h3"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>', play: '<path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none"/>', pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>', prev: '<path d="m14 6-6 6 6 6"/>', next: '<path d="m10 6 6 6-6 6"/>', plus: '<path d="M12 4v16M4 12h16"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>', save: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>', upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>' };
function ic(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (paths[name] || '') + '</svg>'; }
document.querySelectorAll('[data-icon]').forEach(e => e.innerHTML = ic(e.dataset.icon));
const scenes = [
    { id: 'dune', name: 'Dune passage', category: 'Landscape', desc: 'A solitary figure crosses a sunlit ridge in a sea of burnt-orange dunes.', motion: 'Push in' },
    { id: 'forest', name: 'After the rain', category: 'Environment', desc: 'A slow camera drift through layers of mist in a midnight-green forest.', motion: 'Pan right' },
    { id: 'ice', name: 'Glacial drift', category: 'Landscape', desc: 'Cold blue ice rises from an alpine basin. The camera glides across the ridgeline.', motion: 'Pan left' },
    { id: 'amber', name: 'Amber hour', category: 'Product', desc: 'An amber object catches a slice of warm studio light against a dark backdrop.', motion: 'Push in' },
    { id: 'sculpture', name: 'Soft matter', category: 'Abstract', desc: 'A sculptural pink form turns luminous under soft gallery lighting.', motion: 'Pull out' }
];
const modes = { video: ['Text to video', 'Direct a scene with words', 'film'], animate: ['Image to video', 'Bring a still frame to life', 'frame'], still: ['Text to image', 'Create a new visual', 'image'] };
const art = s => window.EMBEDDED_ART?.[s.id] || 'art/' + s.id + '.webp';
const escapeHTML = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pause = ms => new Promise(r => setTimeout(r, ms));
let feature = 0, page = '', mode = 'video', frame = 0, tick = 0, playing = false, start = 0, currentImg = null, drawSeq = 0, busy = false, connected = false, hasServer = false, assetRows = [], urls = [], sceneIndex = 0, upload = null, toastTimer, activeOutput = null, filter = 'all', query = '';
const state = { prompt: '', title: '', seconds: 5, ratio: '16:9', camera: 'Push in', engine: 'local' };
let dbPromise;
function db() { return dbPromise ||= new Promise((resolve, reject) => { const q = indexedDB.open('kinetic-room-assets', 1); q.onupgradeneeded = () => q.result.createObjectStore('assets', { keyPath: 'id' }); q.onsuccess = () => resolve(q.result); q.onerror = () => reject(q.error); }); }
async function records(action, arg) { const d = await db(); return new Promise((resolve, reject) => { const tx = d.transaction('assets', action === 'getAll' ? 'readonly' : 'readwrite'); const q = tx.objectStore('assets')[action](...(arg === undefined ? [] : [arg])); tx.oncomplete = () => resolve(q.result); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error || new Error('Storage unavailable')); }); }
function notice(msg) { $('toast').textContent = msg; $('toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('show'), 4200); }
function show(html) { $('dialogBody').innerHTML = html; if (!dialog.open)
    dialog.showModal(); }
function close() { dialog.close(); }
dialog.addEventListener('close', () => { $('dialogBody').innerHTML = ''; });
dialog.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target === dialog)
    close(); });
function mediaURL(blob) { const u = URL.createObjectURL(blob); urls.push(u); return u; }
function clearURLs() { urls.forEach(URL.revokeObjectURL); urls = []; }
function heading(t, action = '') { return '<div class="intro"><h1>' + t + '</h1>' + action + '</div>'; }
function button(label, action, icon = '', kind = 'btn') { return '<button class="' + kind + '" data-action="' + action + '">' + (icon ? ic(icon) : '') + label + '</button>'; }
function route() { const target = location.hash.slice(1).split('/'); if (page === 'film' && Film.locked) {history.replaceState(null,'','#film');return} if (page === 'film') Film.leave(); if (busy && page === 'generate') {
    history.replaceState(null, '', '#generate/' + mode);
    return;
} stop(); clearURLs(); currentImg = null; page = ['generate', 'library', 'film'].includes(target[0]) ? target[0] : 'studio'; if (page === 'generate' && modes[target[1]] && mode !== target[1]) {
    mode = target[1];
    activeOutput = null;
} $('crumb').textContent = { studio: 'Studio', film: 'Film builder', generate: 'Generator', library: 'Asset library' }[page]; document.querySelectorAll('[data-nav]').forEach(a => { a.classList.toggle('current', a.dataset.nav === page); if (a.dataset.nav === page)
    a.setAttribute('aria-current', 'page');
else
    a.removeAttribute('aria-current'); }); if (page === 'studio')
    studio();
else if (page === 'film') Film.open();
else if (page === 'library')
    library();
else
    editor(); window.scrollTo(0, 0); }
function hero() { const s = scenes[feature]; return '<img class="heroimg" src="' + art(s) + '" alt=""><div class="veil"></div><span class="eyebrow"><i class="pip"></i>Featured motion study</span><div class="heroInfo"><h2>' + s.name + '</h2><p>' + s.category + ' study &nbsp; / &nbsp; 5 seconds</p>' + button('Play study', 'watch', 'play', 'btn lightbtn') + '</div><div class="heroNav"><span class="serial">0' + (feature + 1) + ' / 05</span><button data-action="prev" aria-label="Previous study">' + ic('prev') + '</button><button data-action="next" aria-label="Next study">' + ic('next') + '</button></div>'; }
function sceneCard(s) { return '<button class="shot" data-scene="' + s.id + '"><div class="thumb"><img src="' + art(s) + '" alt="" loading="lazy"><span class="tag">' + s.category + '</span></div><div class="shotinfo"><strong>' + s.name + '</strong><small>Motion study · 5s</small></div></button>'; }
function studio() { main.innerHTML = heading('Creative studio', '<div class="row"><a class="btn" href="#generate">Create a shot</a><a class="btn primary" href="#film">Create a film</a></div>') + '<section class="hero" aria-label="Featured study">' + hero() + '</section><div class="sectionHead"><h2>Creation tools</h2></div><section class="toolsGrid">' + Object.entries(modes).map(([k, [name, desc, icon]]) => '<a href="#generate/' + k + '" class="toolCard"><span class="tileicon">' + ic(icon) + '</span><span><b>' + name + '</b><small>' + desc + '</small></span></a>').join('') + '</section><div class="sectionHead"><h2>Scene studies</h2><a class="textbtn" href="#library">View library</a></div><section class="gallery">' + scenes.slice(1).map(sceneCard).join('') + '</section>'; }
function sceneDialog(i) { const s = scenes[i]; show('<h2>' + s.name + '</h2><div class="studyWindow"><img id="studyImg" src="' + art(s) + '" alt="' + s.name + '"></div><p>' + s.desc + '</p><div class="row">' + button('Replay', 'replay', 'play') + button('Use in generator', 'use-scene:' + i, 'plus', 'btn primary') + '</div>'); $('studyImg').dataset.move = s.motion; playStudy(); }
function playStudy() { let el = $('studyImg'); if (!el)
    return; el.getAnimations().forEach(a => a.cancel()); const moves = { 'Push in': ['scale(1)', 'scale(1.18)'], 'Pull out': ['scale(1.18)', 'scale(1)'], 'Pan left': ['scale(1.16) translateX(6%)', 'scale(1.16) translateX(-6%)'], 'Pan right': ['scale(1.16) translateX(-6%)', 'scale(1.16) translateX(6%)'] }; el.animate(moves[el.dataset.move].map(transform => ({ transform })), { duration: 5000, fill: 'forwards', easing: 'ease-in-out' }); }
function useScene(i) { sceneIndex = i; upload = null; state.prompt = scenes[i].desc; state.title = scenes[i].name; state.camera = scenes[i].motion; activeOutput = null; close(); if (location.hash === '#generate/animate')
    editor();
else
    location.hash = 'generate/animate'; }
async function library() { main.innerHTML = heading('Asset library') + '<div class="sectionHead wrap"><div class="tabs" style="margin:0">' + [['all', 'All assets'], ['saved', 'My exports'], ['studies', 'Scene studies']].map(([k, v]) => '<button data-filter="' + k + '" class="' + (k === filter ? 'on' : '') + '">' + v + '</button>').join('') + '</div><input id="search" class="search" type="search" placeholder="Search assets" aria-label="Search assets"></div><section id="results" class="gallery"></section>'; const initial = $('results'); $('search').value = query; $('search').oninput = e => { query = e.target.value; renderResults(); }; try {
    assetRows = (await records('getAll')).sort((a, b) => b.time - a.time);
}
catch {
    notice('Browser storage is unavailable. Downloads still work.');
} if ($('results') === initial)
    renderResults(); }
function renderResults() { if (!$('results'))
    return; clearURLs(); let q = query.trim().toLowerCase(); const rows = filter === 'studies' ? [] : assetRows.filter(a => (a.name + ' ' + a.kind).toLowerCase().includes(q)); const ss = filter === 'saved' ? [] : scenes.filter(s => (s.name + ' ' + s.category).toLowerCase().includes(q)); $('results').innerHTML = rows.map(a => '<button class="shot" data-asset="' + a.id + '"><div class="thumb">' + (a.poster ? '<img src="' + mediaURL(a.poster) + '" alt="">' : a.blob.type.startsWith('image') ? '<img src="' + mediaURL(a.blob) + '" alt="">' : '<video preload="metadata" muted src="' + mediaURL(a.blob) + '"></video>') + '<span class="tag">' + escapeHTML(a.kind) + '</span></div><div class="shotinfo"><strong>' + escapeHTML(a.name) + '</strong><small>' + escapeHTML(a.ratio) + ' · ' + new Date(a.time).toLocaleDateString() + '</small></div></button>').join('') + ss.map(sceneCard).join(''); if (!rows.length && !ss.length)
    $('results').innerHTML = '<p class="empty">No matching assets. Saved exports appear here.</p>'; }
function assetDialog(id) { const a = assetRows.find(x => x.id === id); if (!a)
    return; const u = mediaURL(a.blob); show('<h2>' + escapeHTML(a.name) + '</h2>' + (a.blob.type.startsWith('video') ? '<video src="' + u + '" controls playsinline></video>' : '<img src="' + u + '" alt="Saved frame">') + '<p>' + escapeHTML(a.prompt || a.kind) + '</p><div class="row">' + button('Download', 'download:' + id, 'save', 'btn primary') + button('Delete', 'confirm:' + id) + '</div>'); }
function download(a) { const link = document.createElement('a'), u = URL.createObjectURL(a.blob); link.href = u; const ext = { 'image/png': 'png', 'image/webp': 'webp', 'image/jpeg': 'jpg', 'video/mp4': 'mp4' }[a.blob.type.split(';')[0]] || (a.blob.type.startsWith('video') ? 'webm' : 'png'); link.download = (a.name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'Shot') + '.' + ext; link.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
function opts(arr, v) { return arr.map(x => '<option ' + (String(v) === String(x) ? 'selected' : '') + '>' + escapeHTML(x) + '</option>').join(''); }
function editor() {
    stop();
    clearURLs();
    currentImg = null;
    const local = state.engine === 'local';
    if(!local && state.seconds>10) state.seconds=10;
    main.innerHTML = heading('Shot generator') + '<div class="tabs">' + Object.entries(modes).map(([k, [n]]) => '<button data-mode="' + k + '" class="' + (mode === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div><div class="editor"><section class="box" id="controls"><label class="field">Engine<select id="engine"><option value="local" ' + (local ? 'selected' : '') + '>Local camera preview</option><option value="ai" ' + (!local ? 'selected' : '') + '>Runway AI</option></select></label><label class="field">Shot name<input id="shotName" maxlength="80" placeholder="Untitled shot" value="' + escapeHTML(state.title) + '"></label><label class="field">Scene direction<textarea id="prompt" maxlength="1000" placeholder="Describe your subject, the light, and how the camera moves…">' + escapeHTML(state.prompt) + '</textarea></label>' + ((local || mode === 'animate') ? '<div class="field">Starting frame<div class="chips">' + scenes.map((s, i) => '<button class="swatchbtn ' + (!upload && i === sceneIndex ? 'on' : '') + '" data-frame="' + i + '" aria-label="' + s.name + '"><img class="swatch" src="' + art(s) + '" alt=""></button>').join('') + '<label class="btn filelabel">' + ic('upload') + 'Upload<input id="file" type="file" accept="image/png,image/jpeg,image/webp" aria-label="Upload starting frame"></label></div>' + (upload ? '<span>' + escapeHTML(upload.name) + '</span>' : '') + '</div>' : '') + '<div class="split"><label class="field">Aspect ratio<select id="ratio">' + opts(mode === 'video' && !local ? ['16:9', '9:16'] : ['16:9', '9:16', '1:1'], state.ratio) + '</select></label>' + (mode !== 'still' ? '<label class="field">Duration<select id="dur">' + opts((local ? [5,10,15,30,60,90,120] : [5,10]).map(n=>n+' seconds'), state.seconds + ' seconds') + '</select></label>' : '') + '</div>' + (local && mode !== 'still' ? '<label class="field">Camera movement<select id="cam">' + opts(['Push in', 'Pull out', 'Pan left', 'Pan right', 'Locked off'], state.camera) + '</select></label>' : '') + '<p class="hint">' + (local ? 'Local mode animates or crops the selected frame. Scene direction is saved with your shot.' : connected ? 'AI generation sends your prompt and any selected starting frame to Runway and uses your credits.' : 'Connect your Runway API key in Engine settings to generate with AI.') + '</p>' + button(local ? (mode === 'still' ? 'Export frame' : 'Export motion preview') : (connected ? 'Generate with Runway' : 'Set up AI engine'), 'render', local ? 'save' : 'spark', 'btn primary') + '<p class="hint" id="status" role="status"></p></section><section class="box viewbox"><div class="monitor" id="monitor"><canvas id="canvas" aria-label="Shot preview"></canvas></div><div class="transport" id="transport"><button class="circle" id="play" aria-label="Play preview">' + ic('play') + '</button><input id="scrub" aria-label="Preview position" type="range" min="0" max="1000" value="0"><span id="clock">0.0s</span></div><div class="previewCap"><span id="monitorLabel">Framing preview</span><span id="dims"></span></div><div id="outActions"></div></section></div>';
    $('shotName').oninput = e => state.title = e.target.value;
    $('prompt').oninput = e => state.prompt = e.target.value;
    $('engine').onchange = e => { state.engine = e.target.value; activeOutput = null; editor(); };
    state.ratio = $('ratio').value;
    $('ratio').onchange = e => { state.ratio = e.target.value; activeOutput = null; editor(); };
    if ($('dur'))
        $('dur').onchange = e => { state.seconds = parseInt(e.target.value, 10); activeOutput = null; editor(); };
    if ($('cam'))
        $('cam').onchange = e => { state.camera = e.target.value; activeOutput = null; editor(); };
    if ($('file'))
        $('file').onchange = loadUpload;
    $('play').onclick = toggle;
    $('scrub').oninput = e => { stop(); frame = +e.target.value / 1000; draw(); };
    $('transport').hidden = mode === 'still' || (!local && mode !== 'animate');
    if (activeOutput)
        showOutput();
    else
        loadFrame();
    offerResume();
}
function stop() { cancelAnimationFrame(tick); playing = false; if ($('play')) {
    $('play').innerHTML = ic('play');
    $('play').setAttribute('aria-label', 'Play preview');
} }
function toggle() { if (playing) {
    stop();
    return;
} if (!currentImg)
    return; if (frame >= 1)
    frame = 0; start = performance.now() - frame * state.seconds * 1000; playing = true; $('play').innerHTML = ic('pause'); $('play').setAttribute('aria-label', 'Pause preview'); function step(t) { frame = Math.min(1, (t - start) / (state.seconds * 1000)); draw(); if (frame < 1)
    tick = requestAnimationFrame(step);
else
    stop(); } tick = requestAnimationFrame(step); }
function img(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not open this image.')); i.src = src; }); }
async function loadFrame() { stop(); const seq = ++drawSeq; frame = 0; currentImg = null; let src = upload ? mediaURL(upload) : art(scenes[sceneIndex]); try {
    const image = await img(src);
    if (seq !== drawSeq || !$('canvas'))
        return;
    currentImg = image;
    draw();
    if (state.engine === 'ai' && mode !== 'animate') {
        $('monitorLabel').textContent = 'Composition reference · excluded from AI prompt';
    }
}
catch (e) {
    notice(e.message);
} }
function draw() { const c = $('canvas'); if (!c || !currentImg)
    return; const [w, h] = state.ratio === '1:1' ? [960, 960] : state.ratio === '9:16' ? [720, 1280] : [1280, 720]; if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
} const cam = mode === 'still' ? 'Locked off' : state.camera; const scale = cam === 'Push in' ? 1 + .17 * frame : cam === 'Pull out' ? 1.17 - .17 * frame : cam.startsWith('Pan') ? 1.15 : 1; const k = Math.max(w / currentImg.width, h / currentImg.height) * scale; const iw = currentImg.width * k, ih = currentImg.height * k; const shift = cam === 'Pan left' ? 1 - frame : cam === 'Pan right' ? frame : .5; const ctx = c.getContext('2d'); ctx.drawImage(currentImg, (w - iw) * shift, (h - ih) / 2, iw, ih); $('scrub').value = Math.round(frame * 1000); $('clock').textContent = (frame * state.seconds).toFixed(1) + 's'; $('dims').textContent = w + ' × ' + h; }
async function loadUpload(e) { const f = e.target.files[0]; if (!f)
    return; if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type) || f.size > 20e6) {
    notice('Choose a PNG, JPEG or WebP under 20 MB.');
    return;
} let u = URL.createObjectURL(f); try {
    await img(u);
    upload = f;
    activeOutput = null;
    editor();
}
catch (err) {
    notice(err.message);
}
finally {
    URL.revokeObjectURL(u);
} }
const canvasBlob = (c, t = 'image/png', q) => new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('Could not export the frame.')), t, q));
function setStatus(msg) { if ($('status'))
    $('status').textContent = msg; }
function lock(on) { busy = on; document.querySelectorAll('#controls button,#controls select,#controls input,#controls textarea,.tabs button,.transport button,.transport input,#engineButton,#help').forEach(e => e.disabled = on); }
async function capture() { stop(); frame = 0; draw(); const canvas = $('canvas'), poster = await canvasBlob(canvas, 'image/jpeg', .8); if (mode === 'still')
    return { blob: await canvasBlob(canvas), poster }; if (!window.MediaRecorder || !canvas.captureStream)
    throw new Error('Video export needs a browser with canvas recording support, such as Chrome or Edge.'); const type = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t)); if (!type)
    throw new Error('Your browser has no supported export codec.'); const stream = canvas.captureStream(30), rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 4500000 }), parts = []; return new Promise((resolve, reject) => { let raf, timer; const cleanup = () => { cancelAnimationFrame(raf); clearTimeout(timer); stream.getTracks().forEach(t => t.stop()); }; rec.ondataavailable = e => { if (e.data.size)
    parts.push(e.data); }; rec.onstop = () => { cleanup(); resolve({ blob: new Blob(parts, { type: rec.mimeType }), poster }); }; rec.onerror = () => { cleanup(); reject(new Error('The browser could not record this clip.')); }; try {
    rec.start();
    const t0 = performance.now();
    function step(t) { frame = Math.min(1, (t - t0) / (state.seconds * 1000)); draw(); setStatus('Recording preview · ' + Math.round(frame * 100) + '%'); if (frame < 1)
        raf = requestAnimationFrame(step); }
    raf = requestAnimationFrame(step);
    timer = setTimeout(() => { frame = 1; draw(); rec.stop(); }, state.seconds * 1000);
}
catch (e) {
    cleanup();
    reject(e);
} }); }
async function api(path, body) { const opts = body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }; const r = await fetch('/api/' + path, { ...opts, cache: 'no-store' }); const data = await r.json(); if (!r.ok)
    throw new Error(data.error || 'Request failed'); return data; }
async function checkEngine() { if (!['localhost','127.0.0.1'].includes(location.hostname))
    return; try {
    const d = await api('engine');
    hasServer = d.service === 'kinetic-room';
    connected = hasServer && d.connected;
}
catch { } }
function settings() { if (busy)
    return; show('<h2>Engine settings</h2><p>Local camera previews run on this device.</p>' + (hasServer ? '<p>Runway AI is <b>' + (connected ? 'connected' : 'disconnected') + '</b>. Your key stays in the local server’s memory for this session.</p><form id="keyForm"><label class="field">Runway API key<input type="password" id="key" autocomplete="off" required placeholder="Paste your key"></label><div class="row"><button class="btn primary" type="submit">' + (connected ? 'Replace key' : 'Connect Runway') + '</button>' + (connected ? button('Disconnect', 'disconnect') : '') + '</div></form>' : '<p>For AI generation, <a class="download-desktop" href="https://github.com/ajmal7994813243-collab/kinetic-room/archive/refs/heads/main.zip">download the desktop package</a>, extract it, and open <b>Start-Kinetic-Room.cmd</b>. Return to Engine settings in the studio window to connect your Runway API key.</p>') + '<p id="keyStatus" role="status"></p>'); if ($('keyForm'))
    $('keyForm').onsubmit = async (e) => { e.preventDefault(); const key = $('key').value.trim(); $('key').value = ''; $('keyStatus').textContent = 'Checking connection…'; try {
        const r = await api('engine', { key });
        connected = r.connected;
        close();
        if (page === 'generate')
            editor();
        notice('Runway engine connected.');
    }
    catch (err) {
        $('keyStatus').textContent = err.message;
    } }; }
function toData(blob) { return new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => reject(new Error('Could not read the starting frame.')); r.readAsDataURL(blob); }); }
function taskStore(value) { try {
    if (value)
        localStorage.setItem('kinetic-pending', JSON.stringify(value));
    else
        localStorage.removeItem('kinetic-pending');
}
catch { } }
async function completeTask(p) { for (let n = 0; n < 180; n++) {
    const r = await api('task/' + encodeURIComponent(p.id));
    if (r.status === 'SUCCEEDED') {
        setStatus('Downloading generation…');
        const response = await fetch('/api/media/' + encodeURIComponent(p.id));
        if (!response.ok)
            throw new Error('The result could not be downloaded. Use Resume generation to retry.');
        return { ...p.record, blob: await response.blob() };
    }
    if (['FAILED', 'CANCELLED', 'CANCELED'].includes(r.status)) {
        taskStore(null);
        throw new Error(r.failure || 'Runway ended the job without a result.');
    }
    setStatus('Runway · ' + String(r.status || 'processing').toLowerCase() + (r.progress != null ? ' · ' + Math.round(r.progress * 100) + '%' : ''));
    await pause(5000);
} throw new Error('The task is still processing. Use Resume generation to check it again.'); }
function pending() { try {
    return JSON.parse(localStorage.getItem('kinetic-pending'));
}
catch {
    return null;
} }
async function render(resume = false) {
    if (busy)
        return;
    const local = state.engine === 'local' && !resume;
    if (!local && !connected) {
        settings();
        return;
    }
    if (!resume && !local && pending()) {
        notice('Resume your previous generation before starting another one.');
        offerResume();
        return;
    }
    if (!resume && !local && !state.prompt.trim()) {
        notice('Enter a scene direction first.');
        $('prompt').focus();
        return;
    }
    if (local && !currentImg) {
        notice('Wait for the starting frame to load.');
        return;
    }
    if (!local && !resume && !window.confirm('Generate this ' + (mode === 'still' ? 'image' : state.seconds + '-second video') + ' using your Runway API credits?'))
        return;
    lock(true);
    stop();
    let row;
    try {
        const base = { id: crypto.randomUUID(), time: Date.now(), name: state.title.trim() || ((local ? scenes[sceneIndex].name : state.prompt.slice(0, 45)) + ' · ' + (mode === 'still' ? 'still' : 'shot')), prompt: state.prompt, ratio: state.ratio, kind: local ? (mode === 'still' ? 'Frame' : 'Camera preview') : (mode === 'still' ? 'AI image' : 'AI video') };
        if (local) {
            setStatus('Preparing export…');
            row = { ...base, ...await capture() };
        }
        else {
            let p = resume ? pending() : null;
            if (!p) {
                setStatus('Submitting to Runway…');
                let image;
                if (mode === 'animate') {
                    frame = 0;
                    draw();
                    if (!currentImg)
                        throw new Error('Wait for the starting frame to load.');
                    image = await toData(await canvasBlob($('canvas'), 'image/jpeg', .85));
                }
                const task = await api('generate', { mode, prompt: state.prompt, ratio: state.ratio, duration: state.seconds, image });
                p = { id: task.id, record: base };
                taskStore(p);
            }
            row = await completeTask(p);
        }
        activeOutput = row;
        try {
            await records('put', row);
            taskStore(local ? pending() : null);
            setStatus('Saved to your asset library.');
        }
        catch {
            setStatus('Browser storage is full or unavailable. Download this export now.');
        }
        showOutput();
    }
    catch (e) {
        setStatus(e.message);
    }
    finally {
        lock(false);
        offerResume();
    }
}
function offerResume() { document.getElementById('resumeButton')?.remove(); if (pending() && $('controls') && hasServer) {
    const b = document.createElement('button');
    b.id = 'resumeButton';
    b.className = 'btn';
    b.textContent = 'Resume generation';
    b.onclick = () => render(true);
    $('controls').append(b);
} }
function showOutput() { if (!activeOutput || !$('monitor'))
    return; const a = activeOutput, u = mediaURL(a.blob); $('monitor').innerHTML = a.blob.type.startsWith('video') ? '<video src="' + u + '" controls playsinline></video>' : '<img src="' + u + '" alt="Exported frame">'; $('transport').hidden = true; $('dims').textContent = a.ratio; $('monitorLabel').textContent = a.kind; $('outActions').innerHTML = '<div class="row" style="padding:0 15px 16px">' + button('Download', 'download-now', 'save', 'btn primary') + button('Edit shot', 'edit') + '</div>'; const renderButton = document.querySelector('[data-action="render"]'); if (renderButton) {
    renderButton.dataset.action = 'edit';
    renderButton.innerHTML = ic('frame') + 'Edit shot';
} }
main.addEventListener('click', e => { const t = e.target.closest('button'); if (!t || busy)
    return; if (t.dataset.scene) {
    sceneDialog(scenes.findIndex(s => s.id === t.dataset.scene));
    return;
} if (t.dataset.asset) {
    assetDialog(t.dataset.asset);
    return;
} if (t.dataset.mode) {
    activeOutput = null;
    location.hash = 'generate/' + t.dataset.mode;
    return;
} if (t.dataset.frame !== undefined) {
    upload = null;
    sceneIndex = +t.dataset.frame;
    activeOutput = null;
    editor();
    return;
} if (t.dataset.filter) {
    filter = t.dataset.filter;
    library();
    return;
} switch (t.dataset.action) {
    case 'prev':
    case 'next':
        feature = (feature + (t.dataset.action === 'next' ? 1 : scenes.length - 1)) % scenes.length;
        document.querySelector('.hero').innerHTML = hero();
        break;
    case 'watch':
        sceneDialog(feature);
        break;
    case 'render':
        render();
        break;
    case 'download-now':
        download(activeOutput);
        break;
    case 'edit':
        activeOutput = null;
        editor();
        break;
} });
dialog.addEventListener('click', async (e) => { const t = e.target.closest('[data-action]'); if (!t)
    return; const [op, id] = t.dataset.action.split(':'); if (op === 'replay')
    playStudy(); if (op === 'use-scene')
    useScene(+id); if (op === 'download')
    download(assetRows.find(a => a.id === id)); if (op === 'confirm')
    show('<h2>Delete this export?</h2><p>This removes the saved copy from this browser.</p><div class="row">' + button('Delete export', 'delete:' + id, '', 'btn primary') + '<button class="btn" data-close>Cancel</button></div>'); if (op === 'delete') {
    try {
        await records('delete', id);
        close();
        library();
    }
    catch {
        notice('Could not delete this export.');
    }
} if (op === 'disconnect') {
    e.preventDefault();
    try {
        await api('engine', { key: '' });
        connected = false;
        close();
        if (page === 'generate')
            editor();
        notice('Runway disconnected.');
    }
    catch (err) {
        notice(err.message);
    }
} });
$('help').onclick = () => show('<h2>Studio guide</h2><p><b>Make a two-minute film.</b> Film builder combines timed scenes, clips, captions and recorded narration. The Malayalam exam reel template includes a question, countdown and answer reveal.</p><p><b>Start from a study.</b> Play any scene in the studio, then choose Use in generator to load its frame and camera direction.</p><p><b>Make a local preview.</b> Pick a frame or upload your own. Set the aspect ratio, duration and camera movement, then export the shot.</p><p><b>Generate with AI.</b> Connect Runway in Engine settings in the desktop package. In Generator, select Runway AI and describe the shot.</p><p><b>Keep your work.</b> Exports are saved in this browser’s Asset library. Download a copy to keep or share it.</p>');
$('engineButton').onclick = settings;
window.addEventListener('hashchange', route);
window.addEventListener('beforeunload', e => { if (busy || Film.locked) {
    e.preventDefault();
    e.returnValue = '';
} });
route();
checkEngine().then(() => { if (page === 'generate' && !busy) {
    offerResume();
    if (state.engine === 'ai')
        editor();
} });
