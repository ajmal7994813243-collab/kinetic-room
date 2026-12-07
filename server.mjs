import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { spawn } from 'node:child_process';
const port = Number(process.env.PORT || 4862), origin = 'http://127.0.0.1:' + port;
const root = new URL('./docs/', import.meta.url);
const types = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'application/javascript', webp: 'image/webp' };
const videoRatios = { '16:9': '1280:720', '9:16': '720:1280', '1:1': '960:960' };
const imageRatios = { '16:9': '1920:1080', '9:16': '1080:1920', '1:1': '1024:1024' };
let key = process.env.RUNWAYML_API_SECRET || '';
function fail(code, message) { return Object.assign(new Error(message), { code }); }
function send(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
async function input(req) { if (!(req.headers['content-type'] || '').startsWith('application/json'))
    throw fail(415, 'JSON required.'); const chunks = []; let n = 0; for await (const c of req) {
    n += c.length;
    if (n > 5000000)
        throw fail(413, 'Starting frame too large.');
    chunks.push(c);
} try {
    return JSON.parse(Buffer.concat(chunks));
}
catch {
    throw fail(400, 'Invalid request.');
} }
async function runway(path, body, auth = key) { if (!auth)
    throw fail(409, 'Connect Runway in Engine settings.'); let r; try {
    r = await fetch('https://api.dev.runwayml.com/v1/' + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + auth, 'X-Runway-Version': '2024-11-06', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(45000) });
}
catch {
    throw fail(502, 'Runway could not be reached. For a submitted generation, check your Runway account before retrying.');
} const data = await r.json().catch(() => ({})); if (!r.ok)
    throw fail(r.status, [401, 403].includes(r.status) ? 'Runway rejected this key or its permissions.' : r.status === 429 ? 'Runway rate limit reached. Try again shortly.' : r.status === 402 ? 'Your Runway API account needs credits.' : (typeof data.error === 'string' ? data.error.slice(0, 180) : 'Runway returned HTTP ' + r.status)); return data; }
function payload(v) { if (!v || !['still', 'animate', 'video'].includes(v.mode) || typeof v.prompt !== 'string' || !v.prompt.trim() || [...v.prompt].length > 1000 || !Object.hasOwn(videoRatios, v.ratio))
    throw fail(400, 'Check the prompt, mode and aspect ratio.'); if (v.mode === 'still')
    return ['text_to_image', { model: 'gen4_image', promptText: v.prompt, ratio: imageRatios[v.ratio] }]; if (![5, 10].includes(v.duration) || (v.mode === 'video' && v.ratio === '1:1'))
    throw fail(400, 'Unsupported video settings.'); const body = { model: 'gen4.5', promptText: v.prompt, ratio: videoRatios[v.ratio], duration: v.duration }; if (v.mode === 'animate') {
    if (typeof v.image !== 'string' || !/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/.test(v.image))
        throw fail(400, 'A JPEG starting frame is required.');
    body.promptImage = v.image;
} return [v.mode === 'video' ? 'text_to_video' : 'image_to_video', body]; }
const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
        const host = req.headers.host;
        if (host !== '127.0.0.1:' + port && host !== 'localhost:' + port)
            throw fail(403, 'Open the local studio address.');
        const p = new URL(req.url, origin).pathname;
        if (p.startsWith('/api/')) {
            if (req.headers['sec-fetch-site'] === 'cross-site' || (req.method === 'POST' && req.headers.origin !== 'http://' + host))
                throw fail(403, 'Open the studio in this browser.');
            if (p === '/api/engine' && req.method === 'GET')
                return send(res, 200, { service: 'kinetic-room', connected: Boolean(key) });
            if (p === '/api/engine' && req.method === 'POST') {
                const v = await input(req);
                if (typeof v.key !== 'string' || v.key.length > 1500 || /[\r\n]/.test(v.key))
                    throw fail(400, 'Invalid key.');
                const next = v.key.trim();
                if (next)
                    await runway('organization', null, next);
                key = next;
                return send(res, 200, { connected: !!key });
            }
            if (p === '/api/generate' && req.method === 'POST') {
                const [endpoint, body] = payload(await input(req));
                const result = await runway(endpoint, body);
                if (!result.id)
                    throw fail(502, 'Runway returned no job ID. Check your provider history.');
                return send(res, 200, { id: result.id });
            }
            const match = p.match(/^\/api\/(task|media)\/([a-zA-Z0-9_-]{8,100})$/);
            if (match && req.method === 'GET') {
                const task = await runway('tasks/' + match[2]);
                if (match[1] === 'task')
                    return send(res, 200, { status: task.status, progress: task.progress, failure: task.failure });
                if (task.status !== 'SUCCEEDED' || !task.output?.[0])
                    throw fail(409, 'Output is not ready.');
                const url = new URL(task.output[0]);
                if (url.protocol !== 'https:')
                    throw fail(502, 'Invalid media response.');
                const media = await fetch(url, { signal: AbortSignal.timeout(120000) });
                if (!media.ok || !media.body)
                    throw fail(502, 'Could not retrieve the generated asset.');
                const type = media.headers.get('Content-Type')?.split(';')[0];
                res.writeHead(200, { 'Content-Type': type?.startsWith('image/') || type?.startsWith('video/') ? type : (/\.(png|jpg|jpeg|webp)$/i.test(url.pathname) ? 'image/' + (url.pathname.endsWith('.png') ? 'png' : 'jpeg') : 'video/mp4'), 'Cache-Control': 'no-store' });
                Readable.fromWeb(media.body).on('error', () => res.destroy()).pipe(res);
                return;
            }
            throw fail(404, 'Unknown action.');
        }
        if (req.method !== 'GET' && req.method !== 'HEAD')
            throw fail(405, 'Method not supported.');
        const name = p === '/' ? 'index.html' : p.slice(1);
        if (!/^(index\.html|(film|reel|voice-worker)\.js|studio\.(css|js)|art\/(dune|forest|ice|amber|sculpture)\.webp)$/.test(name))
            throw fail(404, 'File not found.');
        const bytes = await readFile(new URL(name, root));
        res.writeHead(200, { 'Content-Type': types[name.split('.').pop()] });
        res.end(req.method === 'HEAD' ? undefined : bytes);
    }
    catch (e) {
        if (!res.headersSent)
            send(res, Number.isInteger(e.code) ? e.code : 500, { error: Number.isInteger(e.code) ? e.message : 'The local studio could not finish the request.' });
        else
            res.destroy();
    }
});
server.on('error', err => { console.error(err.code === 'EADDRINUSE' ? 'This port is already in use. If Kinetic Room is running, open ' + origin : 'Could not start the studio.'); process.exitCode = 1; });
server.listen(port, '127.0.0.1', () => { console.log('Kinetic Room is open at ' + origin + '\nKeep this window open while using the studio.'); if (process.argv.includes('--open') && process.platform === 'win32') {
    const child = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', origin], { detached: true, stdio: 'ignore' });
    child.on('error', () => console.log('Open the address above in your browser.'));
    child.unref();
} });
