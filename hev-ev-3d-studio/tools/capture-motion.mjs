#!/usr/bin/env node
/**
 * HEV vs EV 구동계 3D 스튜디오 — 실시간 모션 캡처 (숏폼 9:16)
 * ---------------------------------------------------------------------------
 * v1(capture-short.mjs)은 스틸 키프레임을 붙여 만든 슬라이드에 가까웠다.
 * 이 도구는 **화면을 실시간으로 녹화**한다(스틸 프레임 합성 금지):
 *
 *   1) 라이브 스튜디오를 Playwright(Chromium)로 열고 UI만 숨긴다.
 *   2) 스튜디오의 자체 rAF 루프(=계속 도는 실시간 렌더)를 그대로 둔 채,
 *      페이지 안에서 스토리보드에 따라 카메라·분해·동력흐름을 매 프레임 갱신한다.
 *   3) CPU(SwiftShader) 렌더러가 초당 1프레임 남짓밖에 못 그리므로
 *      스튜디오 clock 을 SLOWMO 배 느리게 돌려(슬로모션 재생) 한 프레임도
 *      건너뛰지 않고 담는다. 녹화는 canvas.captureStream() + MediaRecorder 로
 *      실제 화면을 그대로 받는다.
 *   4) ffmpeg 로 SLOWMO 만큼 되감아 30fps CFR H.264 로 만들고, 캡션 PNG(1080×1920
 *      알파)를 시간대별로 얹고 CC0 BGM 을 깐다.
 *
 *   node tools/capture-motion.mjs motion [options]
 *
 * 옵션
 *   --out <mp4>          결과 영상 (기본 downloads/hev-ev-3d-content/<date>-v2/hev-ev-3d-short-v2.mp4)
 *   --raw <webm>         녹화 원본 보관 경로
 *   --music <mp3>        BGM (CC0)
 *   --music-start <sec>  BGM 시작 지점
 *   --url <url> | --serve <dir>   라이브 대신 로컬 서브
 *   --width 540 --height 960      렌더 해상도(CSS px). 실제 캔버스 픽셀 = width×dpr
 *   --dpr 1
 *   --out-width 1080 --out-height 1920
 *   --fps 30 --crf 18
 *   --slowmo 30          화면 속 시간을 30배 늘려 녹화(=렌더 1fps → 결과 30fps)
 *   --duration <sec>     스토리 길이 강제(스토리보드 비율 유지)
 *   --storyboard <json>  샷 목록 교체
 *   --only 0,2           특정 샷만(테스트)
 *   --no-captions        캡션 오버레이 생략
 *   --report-dir <dir>   미리보기 프레임·모션 증거 저장 위치
 *   --skip-encode        녹화 원본만
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_DIR = path.resolve(__dirname, '..');
const DEFAULT_URL = 'https://hwani27.github.io/hwani-gallery/hev-ev-3d-studio/';

/* ---------------------------------------------------------------------------
 * 1. 스토리보드 — 스토리 초(영상 시간) 기준. 30fps 기준 1프레임 = 1/30초.
 *    cam 키프레임은 샷 안에서 이징 보간한다. x·z 는 베이 기준 로컬 좌표.
 * ------------------------------------------------------------------------- */
function defaultStoryboard() {
  return {
    fps: 30,
    render: { width: 540, height: 960, dpr: 1 },   // 캔버스 540×960 → 결과에서 1080×1920 로 확대
    out: { width: 1080, height: 1920 },
    shots: [
      {
        id: 'hook', start: 0, dur: 3.2, mode: 'compare', flow: null, explode: 0,
        cam: [
          { t: 0, x: 0, y: 1.05, z: 0, theta: 1.75, phi: 1.06, r: 15.4 },
          { t: 3.2, x: 0, y: 1.05, z: 0, theta: 0.45, phi: 1.02, r: 12.2 },
        ],
        caption: {
          kicker: 'POWERTRAIN LAB · 3D TEARDOWN',
          title: 'HEV vs EV,<br>밑을 열어봤다',
          sub: '같은 SUV, 완전히 다른 구동계',
        },
      },
      {
        id: 'hev-engine', start: 3.2, dur: 3.0, mode: 'hev', flow: null, explode: 0,
        cam: [
          { t: 0, x: -0.30, y: 0.72, z: 0.95, theta: 0.15, phi: 1.02, r: 4.4 },
          { t: 3.0, x: -0.30, y: 0.70, z: 0.95, theta: 1.35, phi: 0.93, r: 3.3 },
        ],
        caption: {
          kicker: '01 · HEV 직병렬 하이브리드',
          title: '엔진 + 모터,<br>주유로 달린다',
          sub: '1.6 T-GDi 터보 · TMED 구동모터',
        },
      },
      {
        id: 'ev-battery', start: 6.2, dur: 3.2, mode: 'ev', flow: null, explode: 0,
        cam: [
          { t: 0, x: 0.05, y: 0.42, z: 0.2, theta: 2.95, phi: 1.46, r: 6.0 },
          { t: 3.2, x: 0.05, y: 0.48, z: 0.2, theta: 1.55, phi: 1.16, r: 4.2 },
        ],
        caption: {
          kicker: '02 · EV 순수 전기 (E-GMP)',
          title: '배터리 + e-Axle,<br>플러그로 달린다',
          sub: '84.0 kWh 스케이트보드 팩 · 800 V',
        },
      },
      {
        id: 'explode', start: 9.4, dur: 4.6, mode: 'compare', flow: null, explode: 0,
        explodeFrom: 0, explodeTo: 1, explodeAt: [0.4, 3.8],
        cam: [
          { t: 0, x: 0, y: 1.0, z: 0, theta: 1.5, phi: 1.04, r: 14.6 },
          { t: 4.6, x: 0, y: 1.05, z: 0, theta: 0.25, phi: 1.0, r: 13.0 },
        ],
        caption: {
          kicker: '03 · 분해 뷰',
          title: '0% → 100%<br>부품을 모두 벌리면',
          sub: '엔진 · 모터 · 변속기 · 배터리 · e-Axle',
        },
      },
      {
        id: 'flow', start: 14.0, dur: 3.0, mode: 'ev', flow: 'ev-drive', explode: 0,
        cam: [
          { t: 0, x: 0.15, y: 0.6, z: 0.15, theta: 0.25, phi: 1.2, r: 7.6 },
          { t: 3.0, x: 0.15, y: 0.62, z: 0.15, theta: 1.45, phi: 1.08, r: 6.2 },
        ],
        caption: {
          kicker: '04 · 동력 흐름',
          title: '배터리 → e-Axle → 바퀴',
          sub: '모터 단독으로 차를 움직입니다',
        },
      },
      {
        id: 'end', start: 17.0, dur: 2.4, mode: 'compare', flow: null, explode: 0.28,
        cam: [
          { t: 0, x: 0, y: 1.0, z: 0, theta: 0.95, phi: 1.03, r: 14.6 },
          { t: 2.4, x: 0, y: 1.0, z: 0, theta: 0.35, phi: 1.01, r: 13.8 },
        ],
        caption: {
          kicker: 'POWERTRAIN LAB · 3D 분해 스튜디오',
          title: '직접 <em>돌려보기</em>',
          sub: 'hwani27.github.io/hwani-gallery/hev-ev-3d-studio/',
        },
      },
    ],
  };
}

/* ---------------------------------------------------------------------------
 * 2. CLI
 * ------------------------------------------------------------------------- */
function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[key] = true;
      else { out[key] = next; i++; }
    } else out._.push(a);
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
const mode = args._[0] || 'motion';
if (args.help || args.h || mode === 'help') {
  console.log(`HEV vs EV 3D 스튜디오 · 실시간 모션 캡처
  node tools/capture-motion.mjs motion [--out <mp4>] [--raw <webm>] [--music <mp3>] [--music-start <sec>]
        [--url <url> | --serve <dir>] [--width 540] [--height 960] [--dpr 1]
        [--out-width 1080] [--out-height 1920] [--fps 30] [--crf 18] [--slowmo 30]
        [--duration <sec>] [--storyboard <json>] [--only 0,2] [--no-captions]
        [--report-dir <dir>] [--skip-encode] [--no-inspect]
  node tools/capture-motion.mjs assemble --chunks <dir> --out <mp4> [--music <mp3>] [--music-start <sec>]
        [--report-dir <dir>] [--crf 18] [--fps 30]
  env: CHROME_BIN · PLAYWRIGHT_MODULE · LD_LIBRARY_PATH`);
  process.exit(0);
}

const CHROME_ARGS = [
  '--no-sandbox',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist', '--hide-scrollbars', '--disable-dev-shm-usage',
  '--force-color-profile=srgb', '--mute-audio',
];

/* ---------------------------------------------------------------------------
 * 3. 공용 유틸
 * ------------------------------------------------------------------------- */
async function loadPlaywright() {
  const candidates = [];
  if (process.env.PLAYWRIGHT_MODULE) candidates.push(process.env.PLAYWRIGHT_MODULE);
  candidates.push('playwright', 'playwright-core');
  for (const c of candidates) {
    try {
      let target = c;
      if (c.startsWith('/') || c.startsWith('.')) {
        target = path.resolve(c);
        if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.js');
        target = pathToFileURL(target).href;
      }
      const mod = await import(target);
      return mod.chromium ? mod : (mod.default || mod);
    } catch (e) { /* next */ }
  }
  throw new Error('Playwright 를 찾을 수 없습니다. PLAYWRIGHT_MODULE 로 playwright-core 경로를 지정하세요.');
}

function startStaticServer(rootDir) {
  const MIME = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png',
    '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm',
  };
  const uploads = new Map();
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      try {
        if (req.method === 'POST' && req.url === '/__raw') {
          const chunks = [];
          req.on('data', d => chunks.push(d));
          req.on('end', () => { uploads.set('raw', Buffer.concat(chunks)); res.writeHead(200, { 'Access-Control-Allow-Origin': '*' }); res.end('ok'); });
          return;
        }
        const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
        const fp = path.join(rootDir, path.normalize(u).replace(/^([/\\])+/, ''));
        if (!fp.startsWith(rootDir)) { res.writeHead(403); res.end(); return; }
        let target = fp;
        if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, 'index.html');
        if (!fs.existsSync(target)) { res.writeHead(404); res.end('not found'); return; }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream' });
        fs.createReadStream(target).pipe(res);
      } catch (e) { res.writeHead(500); res.end(String(e)); }
    });
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/`, uploads }));
  });
}

function run(cmd) {
  const p = spawnSync(cmd[0], cmd.slice(1), { encoding: 'utf8', maxBuffer: 1024 * 1024 * 128 });
  if (p.status !== 0) throw new Error(`${cmd[0]} 실패(exit ${p.status}): ${cmd.slice(0, 8).join(' ')}\n${(p.stderr || '').slice(-3000)}`);
  return p;
}

/* ---------------------------------------------------------------------------
 * 4. 브라우저
 * ------------------------------------------------------------------------- */
async function openStudio({ url, width, height, dpr }) {
  const pw = await loadPlaywright();
  const launchOpts = { headless: true, args: CHROME_ARGS };
  if (process.env.CHROME_BIN) launchOpts.executablePath = process.env.CHROME_BIN;
  const browser = await pw.chromium.launch(launchOpts);
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try { await page.goto(url, { waitUntil: 'load', timeout: 90000 }); lastErr = null; break; }
    catch (e) { lastErr = e; await page.waitForTimeout(800); }
  }
  if (lastErr) throw lastErr;
  await page.waitForFunction(() => window.__studio && window.__studio.ready === true, null, { timeout: 180000 });
  return { browser, ctx, page, errors };
}

/* ---------------------------------------------------------------------------
 * 5. 페이지 안 모션 드라이버
 * ------------------------------------------------------------------------- */
const HIDE_CSS = `
.capture-frame,.topbar,.panel-left,.panel-detail,.partbar,.stats-chip,#toast,#loader,.walk-hud{display:none!important}
html,body{background:#05070a!important;overflow:hidden!important}
`;

/** 스튜디오 상태를 스토리보드에 맞춰 매 프레임 갱신하는 드라이버를 심는다. */
async function installMotionDriver(page, sb, slowmo) {
  await page.evaluate(([sb, slowmo]) => {
    const st = window.__studio;
    const s = st.studio;
    st.capture(true);

    // 렌더러가 CPU(SwiftShader)라 초당 1프레임 남짓 → 시뮬레이션 시간을 30fps 고정 스텝으로
    // 두고(≈1/27 배 슬로모션) 실제 화면을 끊김 없이 녹화한다. 프레임을 따로 렌더해 붙이지 않는다.
    s.time = 0;
    const dtMax = 1 / sb.fps;
    s.clock.getDelta = () => dtMax;

    const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    const lerp = (a, b, t) => a + (b - a) * t;
    const bayX = m => (m === 'hev' ? -2.55 : m === 'ev' ? 2.55 : 0);
    // 카메라는 **선형**으로 보간한다 — 이징을 쓰면 샷 끝에서 속도가 0 이 되어
    // 몇 프레임이 완전히 정지한다(사용자 지적: 정지화면 금지). 상수 속도면 컷 직전까지 계속 움직인다.
    const easing = t => Math.max(0, Math.min(1, t));

    function camAt(shot, localT) {
      const cams = shot.cam;
      if (cams.length === 1) return cams[0];
      let i = 0;
      while (i < cams.length - 2 && localT >= cams[i + 1].t) i++;
      const a = cams[i], b = cams[i + 1];
      const k = easing((localT - a.t) / Math.max(1e-6, b.t - a.t));
      return {
        x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k),
        theta: lerp(a.theta, b.theta, k), phi: lerp(a.phi, b.phi, k), r: lerp(a.r, b.r, k),
      };
    }

    function explodeAt(shot, localT) {
      if (shot.explodeFrom === undefined) return shot.explode || 0;
      const [t0, t1] = shot.explodeAt || [0, shot.dur];
      if (localT <= t0) return shot.explodeFrom;
      if (localT >= t1) return shot.explodeTo;
      return lerp(shot.explodeFrom, shot.explodeTo, easing((localT - t0) / (t1 - t0)));
    }

    window.__motion = {
      shots: sb.shots,
      state: { shotId: null, frames: 0, story: 0 },
      logs: [],
      apply() {
        const story = s.time;
        let shot = this.shots[0];
        for (const sh of this.shots) if (story >= sh.start - 1e-6) shot = sh;
        const localT = story - shot.start;
        if (shot.id !== this.state.shotId) {
          s.setMode(shot.mode, true);
          if (shot.flow) { s.setFlow(shot.flow, true); }
          else { if (s.flowGroup) s.flowGroup.visible = false; s.flowId = null; s._flowDirty = false; }
          s.explodeTarget = explodeAt(shot, 0); s.explodeValue = s.explodeTarget;
          const c0 = camAt(shot, 0);
          s.camGoal(bayX(shot.mode) + c0.x, c0.y, c0.theta, c0.phi, c0.r, true);
          s.cam.goal.z = c0.z;
          s.cam.target.copy(s.cam.goal);
          this.state.shotId = shot.id;
          this.state.shotStart = story;
          this.logs.push({ shot: shot.id, story: +story.toFixed(3) });
        }
        const c = camAt(shot, localT);
        const ex = explodeAt(shot, localT);
        if (shot.flow && s.flowGroup) s.flowGroup.visible = true;
        s.explodeTarget = ex;
        s.cam.goal.set(bayX(shot.mode) + c.x, c.y, c.z);
        s._baseY = c.y; s._baseR = c.r;
        // 미세 드리프트 — 어떤 샷에서도 화면이 완전히 멈추지 않게(핸드헬드 느낌)
        const driftT = 0.014 * Math.sin(story * 1.7), driftP = 0.010 * Math.sin(story * 1.13 + 1.2);
        s.cam.gTheta = c.theta + driftT; s.cam.gPhi = c.phi + driftP; s.cam.gRadius = c.r * (1 + 0.004 * Math.sin(story * 0.87));
        this.state.frames++;
        this.state.story = story;
        this.state.shot = shot.id;
        return { story: +story.toFixed(3), shot: shot.id, ex: +ex.toFixed(3), theta: +c.theta.toFixed(3), r: +c.r.toFixed(2) };
      },
    };

    // rAF 틱: 스튜디오 루프가 한 프레임 그린 뒤 상태를 다음 프레임용으로 갱신
    let running = true;
    window.__motionStop = () => { running = false; };
    const tick = () => { if (!running) return; window.__motion.apply(); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, [sb, slowmo]);
}

/* ---------------------------------------------------------------------------
 * 6. 캡션 PNG (1080×1920 알파) — 영상에 얹어 글씨를 또렷하게
 * ------------------------------------------------------------------------- */
const CAPTION_CSS = `
html,body{margin:0;background:transparent;overflow:hidden}
#cap{position:fixed;inset:0;color:#eef2f7;
  font-family:'Pretendard','Noto Sans CJK KR','Noto Sans KR','Malgun Gothic',sans-serif;
  -webkit-font-smoothing:antialiased}
#cap *{box-sizing:border-box;margin:0;padding:0}
#cap .scrim-top{position:absolute;left:0;right:0;top:0;height:420px;
  background:linear-gradient(180deg,rgba(4,7,10,.92) 0%,rgba(4,7,10,.62) 55%,rgba(4,7,10,0) 100%)}
#cap .scrim-bot{position:absolute;left:0;right:0;bottom:0;height:520px;
  background:linear-gradient(0deg,rgba(4,7,10,.96) 0%,rgba(4,7,10,.72) 45%,rgba(4,7,10,0) 100%)}
#cap .top{position:absolute;left:64px;right:64px;top:96px}
#cap .kick{display:inline-flex;align-items:center;gap:14px;font-weight:800;font-size:26px;line-height:1;
  letter-spacing:.05em;padding:16px 24px;border-radius:999px;border:2px solid rgba(69,224,255,.5);
  background:rgba(69,224,255,.13);color:#6ee7ff}
#cap .kick.amber{border-color:rgba(255,163,60,.55);background:rgba(255,163,60,.14);color:#ffb45e}
#cap .kick i{width:12px;height:12px;border-radius:50%;background:currentColor;display:block}
#cap .bot{position:absolute;left:64px;right:64px;bottom:150px}
#cap h1{font-weight:900;font-size:88px;line-height:1.13;letter-spacing:-.045em;color:#f7fafd;
  text-shadow:0 6px 30px rgba(0,0,0,.85);word-break:keep-all}
#cap h1 em{font-style:normal;color:#45e0ff}
#cap .sub{margin-top:22px;font-weight:600;font-size:34px;line-height:1.35;color:#cbd6e5;
  letter-spacing:-.01em;word-break:keep-all;text-shadow:0 4px 18px rgba(0,0,0,.8)}
#cap .bar{position:absolute;left:64px;bottom:96px;display:flex;align-items:center;gap:18px;
  font-weight:800;font-size:24px;letter-spacing:.1em;color:rgba(255,255,255,.55)}
#cap .bar u{display:block;width:120px;height:5px;background:#45e0ff;border-radius:3px}
`;

function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function captionHtml(cap) {
  const amber = cap.kicker && (cap.kicker.includes('HEV'));
  return '<div class="scrim-top"></div><div class="scrim-bot"></div>' +
    '<div class="top"><span class="kick' + (amber ? ' amber' : '') + '"><i></i>' + esc(cap.kicker) + '</span></div>' +
    '<div class="bot"><h1>' + cap.title + '</h1>' + (cap.sub ? '<div class="sub">' + cap.sub + '</div>' : '') + '</div>' +
    '<div class="bar"><u></u>POWERTRAIN LAB · 아빠의 차고와 일기</div>';
}

async function renderCaptions(page, shots, outW, outH, dir) {
  fs.mkdirSync(dir, { recursive: true });
  await page.setViewportSize({ width: outW, height: outH });
  await page.setContent('<!doctype html><html><head><meta charset="utf-8"><style>' + CAPTION_CSS + '</style></head><body><div id="cap"></div></body></html>');
  const files = [];
  for (const shot of shots) {
    if (!shot.caption) { files.push(null); continue; }
    await page.evaluate((h) => { document.getElementById('cap').innerHTML = h; }, captionHtml(shot.caption));
    const f = path.join(dir, 'cap_' + shot.id + '.png');
    await page.screenshot({ path: f, omitBackground: true, type: 'png' });
    files.push(f);
  }
  return files;
}

/* ---------------------------------------------------------------------------
 * 7. 녹화 (실시간)
 * ------------------------------------------------------------------------- */
async function recordMotion(cfg) {
  let server = null;
  let url = cfg.url || DEFAULT_URL;
  if (cfg.serve) {
    server = await startStaticServer(path.resolve(cfg.serve));
    url = server.url;
  }
  const { browser, page, errors } = await openStudio({
    url, width: cfg.render.width, height: cfg.render.height, dpr: cfg.render.dpr,
  });
  console.log(`[studio] ${url} · render ${cfg.render.width}×${cfg.render.height}@${cfg.render.dpr} → out ${cfg.out.width}×${cfg.out.height}`);
  let result = null;
  try {
    await page.addStyleTag({ content: HIDE_CSS });
    // 모델·재질 준비 대기: 첫 프레임에 삼각형이 실제로 그려질 때까지
    await page.waitForFunction(() => {
      const s = window.__studio && window.__studio.studio;
      return s && s.renderer && s.renderer.info.render.triangles > 50000;
    }, null, { timeout: 180000 });
    await page.evaluate(() => { try { window.__studio.studio.renderer.toneMappingExposure = 1.08; } catch (e) {} });
    await page.waitForTimeout(600);

    const total = cfg.total;
    await installMotionDriver(page, cfg.storyboard, cfg.slowmo);

    // 렌더 실측 fps(참고용): 5초 동안 그려진 프레임 수
    const fpsProbe = await page.evaluate(() => new Promise(res => {
      let n = 0; const t0 = performance.now(); const s = window.__studio.studio;
      const orig = s.renderer.render.bind(s.renderer);
      s.renderer.render = (a, b, c) => { n++; return orig(a, b, c); };
      setTimeout(() => { s.renderer.render = orig; res({ n, sec: (performance.now() - t0) / 1000 }); }, 5000);
    }));
    const renderFps = +(fpsProbe.n / fpsProbe.sec).toFixed(2);
    console.log(`[render] 실측 ${fpsProbe.n}프레임/${fpsProbe.sec.toFixed(1)}s = ${renderFps} fps (CPU 렌더) · slowmo ${cfg.slowmo}×`);

    const rec = await page.evaluate(async ([total, port, isLocal]) => {
      const s = window.__studio.studio;
      const canvas = s.renderer.domElement;
      // captureStream(0) + requestFrame(): 실제로 그려진 프레임을 그때그때 넘긴다.
      // (기본 captureStream() 은 느린 렌더에서 프레임을 빠뜨려 정지 구간이 생겼다)
      const stream = canvas.captureStream(0);
      const track = stream.getVideoTracks()[0];
      const origRender = s.renderer.render.bind(s.renderer);
      s.renderer.render = (a, b, c) => { const r = origRender(a, b, c); try { track.requestFrame(); } catch (e) {} return r; };
      const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
      const chunks = [];
      const mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 16_000_000 });
      mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      const done = new Promise(r => (mr.onstop = r));
      s.time = 0;                       // 스토리 시계 리셋(녹화 시작 = 스토리 0초)
      window.__motion.state.frames = 0;
      window.__motion.state.shotId = null;
      window.__motion.logs.length = 0;
      mr.start(1000);
      const t0 = performance.now();
      const samples = [];
      // 스토리가 끝날 때까지 실시간 녹화 (프레임 수는 렌더러 속도에 맡긴다)
      await new Promise(res => {
        const wait = () => {
          const st = window.__motion.state;
          if (samples.length < 40 || samples.length % 20 === 0) samples.push({ story: +st.story.toFixed(2), frames: st.frames });
          if (st.story >= total - 1e-6) return res();
          setTimeout(wait, 120);
        };
        wait();
      });
      mr.stop();
      await done;
      const blob = new Blob(chunks, { type: 'video/webm' });
      const buf = await blob.arrayBuffer();
      if (isLocal) await fetch(`http://127.0.0.1:${port}/__raw`, { method: 'POST', body: new Uint8Array(buf) });
      return {
        mime, size: blob.size, wallSec: (performance.now() - t0) / 1000,
        frames: window.__motion.state.frames, story: window.__motion.state.story,
        shots: window.__motion.logs,
      };
    }, [total, server ? server.srv.address().port : 0, !!server]);

    const raw = path.resolve(cfg.raw);
    fs.mkdirSync(path.dirname(raw), { recursive: true });
    if (server && server.uploads.get('raw')) fs.writeFileSync(raw, server.uploads.get('raw'));
    else if (server) throw new Error('녹화 원본 업로드 실패');

    result = { ...rec, renderFps, raw, url };
    console.log(`[record] ${rec.frames}프레임 · 스토리 ${rec.story.toFixed(2)}s · 벽시계 ${rec.wallSec.toFixed(1)}s · ${(rec.size / 1048576).toFixed(2)}MB · ${rec.mime}`);
    if (errors.length) console.log('[page errors]', errors.slice(0, 4));
  } finally {
    await browser.close().catch(() => {});
    if (server) server.srv.close();
  }
  return result;
}

/* ---------------------------------------------------------------------------
 * 8. 자막 합성 + 인코딩
 * ------------------------------------------------------------------------- */
function buildFilter(cfg, captionFiles, storyDur) {
  const { width: OW, height: OH } = cfg.out;
  return `[0:v]scale=${OW}:${OH}:flags=lanczos,unsharp=3:3:0.35,format=yuv420p[vout]`;
}

async function encode(cfg, rec, captionFiles) {
  const storyDur = rec.frames / cfg.fps;
  const out = path.resolve(cfg.out_dir_file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const work = path.resolve(cfg.work);
  fs.mkdirSync(work, { recursive: true });

  const inputs = ['-y', '-i', rec.raw];
  for (const c of captionFiles) {
    if (c) inputs.push('-loop', '1', '-t', storyDur.toFixed(3), '-i', c);
  }

  // 캡션 인덱스 재매핑: 0=영상, 이후 파일 순서대로 (null 제외)
  const capMap = [];
  let n = 1;
  for (const c of captionFiles) { if (c) { capMap.push(n); n++; } else capMap.push(null); }
  const orderedCaps = captionFiles.filter(Boolean);

  const parts = [];
  // 1) 먼저 목표 해상도로 확대(캡처는 540×960) — 그 다음 캡션을 원본 크기(1080×1920)로 얹는다
  parts.push(`[0:v]setpts=N/(${cfg.fps}*TB),scale=${cfg.out.width}:${cfg.out.height}:flags=lanczos,unsharp=3:3:0.35[base]`);
  let chain = 'base';
  let oi = 0;
  cfg.shots.forEach((shot, i) => {
    if (!capMap[i]) return;
    const inputIdx = capMap[i];
    const start = Math.max(0, shot.start);
    const end = Math.min(storyDur, shot.start + shot.dur);
    const fin = Math.min(0.3, (end - start) / 3), fout = Math.min(0.3, (end - start) / 3);
    oi++;
    parts.push(`[${inputIdx}:v]format=rgba,fade=t=in:st=${start.toFixed(3)}:d=${fin.toFixed(3)}:alpha=1,fade=t=out:st=${(end - fout).toFixed(3)}:d=${fout.toFixed(3)}:alpha=1[c${oi}]`);
    parts.push(`[${chain}][c${oi}]overlay=0:0:enable='between(t,${start.toFixed(3)},${(end + 0.001).toFixed(3)})'[v${oi}]`);
    chain = `v${oi}`;
  });
  parts.push(`[${chain}]format=yuv420p[vout]`);

  const silent = path.join(work, 'video-silent.mp4');
  const wantFrames = Math.round(cfg.total * cfg.fps);
  run(['ffmpeg', ...inputs, '-filter_complex', parts.join(';'),
    '-map', '[vout]', '-r', String(cfg.fps), '-fps_mode', 'cfr', '-frames:v', String(wantFrames),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(cfg.crf),
    '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-an', silent]);

  if (cfg.music) {
    const music = path.resolve(cfg.music);
    const start = Number(cfg.musicStart || 0);
    const p = run(['ffmpeg', '-y', '-ss', String(start), '-t', storyDur.toFixed(3), '-i', music,
      '-af', 'loudnorm=I=-15:TP=-2.0:LRA=11:print_format=json', '-f', 'null', '-']);
    const txt = p.stderr;
    const meas = JSON.parse(txt.slice(txt.lastIndexOf('{'), txt.lastIndexOf('}') + 1));
    const fadeSt = Math.max(0, storyDur - 0.9).toFixed(3);
    const af = `loudnorm=I=-15:TP=-2.0:LRA=11:measured_I=${meas.input_i}:measured_TP=${meas.input_tp}:measured_LRA=${meas.input_lra}:measured_thresh=${meas.input_thresh}:offset=${meas.target_offset}:linear=true,afade=t=in:st=0:d=0.15,afade=t=out:st=${fadeSt}:d=0.8`;
    run(['ffmpeg', '-y', '-i', silent, '-ss', String(start), '-t', storyDur.toFixed(3), '-i', music,
      '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-t', storyDur.toFixed(3), '-movflags', '+faststart', out]);
  } else {
    fs.copyFileSync(silent, out);
  }
  return { out, storyDur: +storyDur.toFixed(3) };
}

/* ---------------------------------------------------------------------------
 * 9. 검수 — ffprobe + 미리보기 프레임 + 모션 증거
 * ------------------------------------------------------------------------- */
function inspect(cfg, out, storyDur) {
  const probe = run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0',
    '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_read_frames,avg_frame_rate:format=duration,size',
    '-of', 'default=nw=1', out]).stdout;
  const audio = run(['ffprobe', '-v', 'error', '-select_streams', 'a:0',
    '-show_entries', 'stream=codec_name,sample_rate,channels', '-of', 'default=nw=1', out]).stdout;
  console.log('[ffprobe]', probe.trim().replace(/\n/g, ' '));
  console.log('[audio]', (audio.trim() || '(none)').replace(/\n/g, ' '));

  const reportDir = path.resolve(cfg.reportDir);
  const framesDir = path.join(reportDir, 'preview-frames');
  fs.mkdirSync(framesDir, { recursive: true });
  const marks = [];
  const n = 10;
  for (let i = 0; i < n; i++) marks.push(+(storyDur * (i + 0.5) / n).toFixed(2));
  for (let i = 0; i < marks.length; i++) {
    const f = path.join(framesDir, `${String(i + 1).padStart(2, '0')}_t${marks[i].toFixed(1)}s.png`);
    run(['ffmpeg', '-y', '-v', 'error', '-ss', String(marks[i]), '-i', out, '-frames:v', '1', '-vcodec', 'png', f]);
  }

  // 모션 증거 1) 연속 프레임 평균 차이 (tblend difference + signalstats YAVG)
  const diffOut = run(['ffmpeg', '-v', 'error', '-i', out, '-vf',
    "tblend=all_mode=difference,signalstats,metadata=mode=print:file=-", '-f', 'null', '-']).stdout;
  const yavg = [];
  for (const m of diffOut.matchAll(/lavfi\.signalstats\.YAVG=([0-9.]+)/g)) yavg.push(parseFloat(m[1]));
  const mean = yavg.length ? yavg.reduce((a, b) => a + b, 0) / yavg.length : 0;
  const min = yavg.length ? Math.min(...yavg) : 0;
  const identical = yavg.filter(v => v < 0.001).length;
  const tiny = yavg.filter(v => v < 0.02).length;

  // 모션 증거 2) 중복 프레임 비율 (mpdecimate)
  const dedup = run(['ffmpeg', '-v', 'error', '-i', out, '-vf', 'mpdecimate=hi=32:lo=12:frac=0.15',
    '-f', 'null', '-']).stderr;

  const summary = {
    out, storyDur, fps: cfg.fps, out_size: `${cfg.out.width}×${cfg.out.height}`,
    render: `${cfg.render.width}×${cfg.render.height}@${cfg.render.dpr}`,
    slowmo: cfg.slowmo,
    consecutiveFrameDiff: {
      meanYAvg: +mean.toFixed(3), minYAvg: +min.toFixed(3),
      framesMeasured: yavg.length, identicalFrames: identical, nearStaticFrames: tiny,
      perFrame: yavg.map(v => +v.toFixed(2)),
    },
    previewFrames: marks.map((t, i) => path.join(framesDir, `${String(i + 1).padStart(2, '0')}_t${t.toFixed(1)}s.png`)),
  };
  fs.writeFileSync(path.join(reportDir, 'motion-report.json'), JSON.stringify(summary, null, 2));
  console.log(`[motion] 연속 프레임 평균 차이 ${mean.toFixed(2)} (최소 ${min.toFixed(3)}, 완전 동일 프레임 ${identical}/${yavg.length}, 거의 정지 ${tiny})`);
  return summary;
}

/* ---------------------------------------------------------------------------
 * 10. 실행
 * ------------------------------------------------------------------------- */
const sb = (() => {
  const base = defaultStoryboard();
  if (!args.storyboard) return base;
  const custom = JSON.parse(fs.readFileSync(path.resolve(args.storyboard), 'utf8'));
  return { ...base, ...custom, shots: custom.shots || base.shots };
})();

if (args.width) sb.render.width = Number(args.width);
if (args.height) sb.render.height = Number(args.height);
if (args.dpr) sb.render.dpr = Number(args.dpr);
if (args['out-width']) sb.out.width = Number(args['out-width']);
if (args['out-height']) sb.out.height = Number(args['out-height']);

if (args.only) {
  const pick = String(args.only).split(',').map(Number);
  const shots = sb.shots.filter((_, i) => pick.includes(i));
  let t = 0;
  for (const s of shots) { s.start = t; t += s.dur; }
  sb.shots = shots;
}
if (args.duration) {
  const cur = sb.shots.reduce((a, s) => Math.max(a, s.start + s.dur), 0);
  const k = Number(args.duration) / cur;
  let t = 0;
  for (const s of sb.shots) {
    const d = s.dur * k;
    s.start = t; s.dur = d; t += d;
    s.cam = s.cam.map(c => ({ ...c, t: c.t * k }));
    if (s.explodeAt) s.explodeAt = s.explodeAt.map(x => x * k);
  }
}

const total = sb.shots.reduce((a, s) => Math.max(a, s.start + s.dur), 0);
const stamp = new Date().toISOString().slice(0, 10);
const outFile = args.out
  ? path.resolve(args.out)
  : path.resolve('downloads/hev-ev-3d-content', `${stamp}-v2`, 'hev-ev-3d-short-v2.mp4');
const rawFile = args.raw
  ? path.resolve(args.raw)
  : path.resolve(path.dirname(outFile), '.motion-raw', 'motion-raw.webm');
const reportDir = args['report-dir'] ? path.resolve(args['report-dir']) : path.dirname(outFile);

const cfg = {
  url: args.url, serve: args.serve,
  render: sb.render, out: sb.out,
  fps: Number(args.fps || sb.fps || 30),
  crf: Number(args.crf || 18),
  slowmo: Number(args.slowmo || 30),
  storyboard: sb, shots: sb.shots, total,
  raw: rawFile, work: path.join(path.dirname(outFile), '.motion-work'),
  music: args.music, musicStart: args['music-start'],
  reportDir,
  out_dir_file: outFile,
  noCaptions: !!args['no-captions'],
  skipEncode: !!args['skip-encode'],
  noInspect: !!args['no-inspect'],
};

/* ---------------------------------------------------------------------------
 * 11. 샷별로 나눠 녹화한 조각(mp4)을 이어 붙이고 BGM 을 깐다.
 *     (한 번의 녹화가 셸 시간 제한을 넘을 때: 샷 경계 = 컷 지점이라 이음매가 없다)
 * ------------------------------------------------------------------------- */
async function assemble() {
  const dir = path.resolve(args.chunks);
  const fps = Number(args.fps || 30);
  const files = fs.readdirSync(dir).filter(f => /\.mp4$/i.test(f)).sort();
  if (!files.length) throw new Error('조각 mp4 가 없습니다: ' + dir);
  const out = path.resolve(args.out || path.join(dir, 'assembled.mp4'));
  const work = path.join(dir, '.assemble');
  fs.mkdirSync(work, { recursive: true });
  const list = path.join(work, 'list.txt');
  fs.writeFileSync(list, files.map(f => `file '${path.join(dir, f).replace(/'/g, "'\\''")}'`).join('\n') + '\n');
  const silent = path.join(work, 'video-silent.mp4');
  run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', silent]);
  let videoFile = silent;
  if (args.reencode) {
    const small = path.join(work, 'video-small.mp4');
    run(['ffmpeg', '-y', '-v', 'error', '-i', silent, '-c:v', 'libx264', '-preset', 'slower', '-crf', String(args.reencode),
      '-pix_fmt', 'yuv420p', '-r', String(fps), '-fps_mode', 'cfr', '-an', small]);
    videoFile = small;
  }
  const dur = Number(run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', videoFile]).stdout.trim());
  if (args.music) {
    const start = Number(args['music-start'] || 0);
    const music = path.resolve(args.music);
    const p = run(['ffmpeg', '-y', '-ss', String(start), '-t', dur.toFixed(3), '-i', music,
      '-af', 'loudnorm=I=-15:TP=-2.0:LRA=11:print_format=json', '-f', 'null', '-']);
    const t = p.stderr;
    const meas = JSON.parse(t.slice(t.lastIndexOf('{'), t.lastIndexOf('}') + 1));
    const fadeSt = Math.max(0, dur - 0.9).toFixed(3);
    const af = `loudnorm=I=-15:TP=-2.0:LRA=11:measured_I=${meas.input_i}:measured_TP=${meas.input_tp}:measured_LRA=${meas.input_lra}:measured_thresh=${meas.input_thresh}:offset=${meas.target_offset}:linear=true,afade=t=in:st=0:d=0.15,afade=t=out:st=${fadeSt}:d=0.8`;
    run(['ffmpeg', '-y', '-i', videoFile, '-ss', String(start), '-t', dur.toFixed(3), '-i', music,
      '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-t', dur.toFixed(3), '-movflags', '+faststart', out]);
  } else {
    fs.copyFileSync(videoFile, out);
  }
  console.log(`[assemble] ${files.length}조각 → ${out} · ${dur.toFixed(2)}s`);
  const cfgA = { ...cfg, out: sb.out, fps, reportDir: args['report-dir'] ? path.resolve(args['report-dir']) : path.dirname(out) };
  inspect(cfgA, out, dur);
  console.log(`[done] ${out} · ${(fs.statSync(out).size / 1048576).toFixed(2)} MB · ${dur.toFixed(2)}s`);
}

try {
  if (mode === 'assemble') {
    await assemble();
    process.exit(0);
  }
  console.log(`[story] ${sb.shots.length}샷 · ${total.toFixed(2)}s · ${cfg.fps}fps → ${Math.round(total * cfg.fps)}프레임 목표`);
  const rec = await recordMotion(cfg);
  const expected = Math.round(rec.story * cfg.fps);
  console.log(`[check] 스토리 ${rec.story.toFixed(2)}s · 프레임 ${rec.frames} (기대 ${expected}) · 실효 ${(rec.frames / rec.story).toFixed(1)} fps`);
  if (cfg.skipEncode) process.exit(0);

  // 캡션 PNG
  let captionFiles = sb.shots.map(() => null);
  if (!cfg.noCaptions) {
    const pw = await loadPlaywright();
    const launchOpts = { headless: true, args: CHROME_ARGS };
    if (process.env.CHROME_BIN) launchOpts.executablePath = process.env.CHROME_BIN;
    const b = await pw.chromium.launch(launchOpts);
    const ctx = await b.newContext({ viewport: { width: sb.out.width, height: sb.out.height }, deviceScaleFactor: 1 });
    const capPage = await ctx.newPage();
    captionFiles = await renderCaptions(capPage, sb.shots, sb.out.width, sb.out.height, path.join(cfg.work, 'captions'));
    await b.close();
    console.log('[captions]', captionFiles.filter(Boolean).length, '장');
  }

  const enc = await encode(cfg, rec, captionFiles);
  let summary = null;
  if (!cfg.noInspect) summary = inspect(cfg, enc.out, enc.storyDur);
  fs.writeFileSync(path.join(cfg.work, 'capture-meta.json'), JSON.stringify({
    generatedAt: new Date().toISOString(), url: rec.url, renderFps: rec.renderFps,
    raw: { file: rec.raw, sizeMB: +(rec.size / 1048576).toFixed(2), mime: rec.mime, wallSec: +rec.wallSec.toFixed(1) },
    story: rec.story, frames: rec.frames, fps: cfg.fps, slowmo: cfg.slowmo,
    shots: rec.shots, output: enc.out, summary,
  }, null, 2));
  console.log(`[done] ${enc.out} · ${(fs.statSync(enc.out).size / 1048576).toFixed(2)} MB · ${enc.storyDur}s`);
} catch (e) {
  console.error('[오류]', (e && e.stack) || e);
  process.exit(1);
}
