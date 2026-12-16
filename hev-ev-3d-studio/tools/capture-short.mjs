#!/usr/bin/env node
/**
 * HEV vs EV 구동계 3D 분해 스튜디오 — 숏폼(9:16) · 블로그 스틸 캡처 도구
 * ---------------------------------------------------------------------------
 * 라이브 스튜디오(또는 로컬 서버)를 Playwright(Chromium)로 열어, 스튜디오의
 * `window.__studio` API 로 상태를 조종하고 1080×1920 프레임을 모아 ffmpeg 로
 * H.264 + AAC MP4(15~25초)로 인코딩한다. 캡션은 DOM 오버레이로 합성하고
 * (글씨 확대·축소 없음 → 흔들림 없음), CC0 BGM 을 붙일 수 있다.
 *
 * 사용법은 같은 폴더의 README.md 참고.
 *
 *   node tools/capture-short.mjs video  [options]
 *   node tools/capture-short.mjs stills [options]
 *
 * 의존성: Node 18+, ffmpeg/ffprobe, Playwright(playwright 또는 playwright-core)
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_DIR = path.resolve(__dirname, '..');
const DEFAULT_URL = 'https://hwani27.github.io/hwani-gallery/hev-ev-3d-studio/';
const DEFAULT_SERIES = 'POWERTRAIN LAB · R&D STUDIO';

/* ----------------------------------------------------------------------------
 * 1. 기본 스토리보드 (영상 9:16 · 11마디 ≈ 21.45초)
 *    BGM 123.05 BPM(박 0.4876초 · 마디 1.9504초) 기준.
 *    샷마다: mode(hev|ev|compare), flow, explode(0~1),
 *    frames(캡처 키프레임 수), timeStep(동력 흐름 위상 이동), thetaStep(궤도 회전).
 * -------------------------------------------------------------------------- */
const BAR = 1.9504;

function defaultStoryboard() {
  return {
    fps: 30,
    width: 540, height: 960, dpr: 2,          // 1080×1920 출력 (CSS 폭 540 ≤ 860 → 모바일 레이아웃)
    transition: 'cut',                         // 고정 프레임 하드컷 (줌인/아웃 없음)
    shots: [
      {
        id: 'hook', duration: BAR,
        config: { mode: 'compare', flow: 'ev-drive', explode: 0, theta: -0.30 },
        frames: 1,
        caption: {
          kicker: 'POWERTRAIN LAB · 3D TEARDOWN', kickerColor: 'cyan', tag: 'HOOK',
          title: 'HEV vs EV,<br><em>뭐가 다를까?</em>',
          sub: '같은 SUV 밑, 완전히 다른 구동계',
          stats: [
            { k: 'HEV', v: '엔진 + 모터', c: 'hev' },
            { k: 'EV', v: '배터리 + e-Axle', c: 'ev' },
            { k: '3D', v: '16종 부품', c: 'ok' },
          ],
        },
      },
      {
        id: 'hev', duration: BAR,
        config: { mode: 'hev', flow: 'hev-boost', explode: 0, theta: 0.78, radiusMul: 0.95 },
        frames: 1,
        caption: {
          kicker: '01 · HEV 직병렬 하이브리드', kickerColor: 'amber', tag: 'HEV',
          title: '엔진 + 모터,<br><em class="hev">주유로 달린다</em>',
          sub: '1.6 T-GDi 터보 + TMED 구동모터 · 6단 자동변속기',
          stats: [
            { k: '시스템 출력', v: '230 PS', c: 'hev' },
            { k: '배터리', v: '1.49 kWh', c: 'hev' },
            { k: '복합연비', v: '18.0 km/L', c: 'hev' },
          ],
        },
      },
      {
        id: 'ev', duration: BAR,
        config: { mode: 'ev', flow: 'ev-drive', explode: 0, theta: 0.78, radiusMul: 0.95 },
        frames: 1,
        caption: {
          kicker: '02 · EV 순수 전기 (E-GMP)', kickerColor: 'cyan', tag: 'EV',
          title: '배터리 + e-Axle,<br><em>플러그로 달린다</em>',
          sub: '84.0 kWh 스케이트보드 팩 · 800 V 아키텍처',
          stats: [
            { k: '시스템 출력', v: '325 PS', c: 'ev' },
            { k: '배터리', v: '84.0 kWh', c: 'ev' },
            { k: '1회 충전', v: '485 km', c: 'ev' },
          ],
        },
      },
      {
        id: 'compare', duration: BAR,
        config: { mode: 'compare', flow: 'ev-drive', explode: 0, theta: 0.9 },
        frames: 1,
        caption: {
          kicker: '03 · 나란히 비교', kickerColor: 'cyan', tag: 'VS',
          title: '같은 SUV,<br>밑은 완전 딴판',
          sub: '출력 · 주행거리 · 충전 시간까지 한눈에',
          stats: [
            { k: '출력', v: '230 vs 325 PS', c: 'cmp' },
            { k: '주행거리', v: '900 vs 485 km', c: 'cmp' },
            { k: '충전·주유', v: '3분 vs 18분', c: 'cmp' },
          ],
        },
      },
      {
        id: 'explode', duration: BAR * 2,
        config: { mode: 'compare', flow: 'ev-drive', explode: 0, theta: 0.9 },
        frames: 6, loop: false,
        explodeFrom: 0, explodeTo: 1.0,
        explodeEase: 'inout',
        caption: {
          kicker: '04 · 분해 뷰 0% → 100%', kickerColor: 'cyan', tag: 'EXPLODE',
          title: '0% → 100%,<br>부품을 모두 벌리면',
          sub: '엔진 · 모터 · 변속기 · 배터리 · e-Axle 16종',
          counter: { label: '분해율', values: ['0%', '8%', '32%', '68%', '92%', '100%'] },
        },
      },
      {
        id: 'flow-ev', duration: BAR,
        config: { mode: 'ev', flow: 'ev-drive', explode: 0, theta: 0.86, radiusMul: 0.95 },
        frames: 6, timeStep: 1.19,
        caption: {
          kicker: '05 · 동력 흐름 ① EV 주행', kickerColor: 'cyan', tag: 'FLOW',
          title: '배터리 → e-Axle → 바퀴',
          sub: '모터 단독으로 차를 움직입니다',
          stats: [
            { k: '리어 e-Axle', v: '168 kW', c: 'ev' },
            { k: '휠 토크', v: '350 N·m', c: 'ev' },
            { k: '모터 효율', v: '97 %', c: 'ev' },
          ],
        },
      },
      {
        id: 'flow-regen', duration: BAR,
        config: { mode: 'hev', flow: 'hev-regen', explode: 0, theta: 0.86, radiusMul: 0.95 },
        frames: 6, timeStep: 1.19,
        caption: {
          kicker: '06 · 동력 흐름 ② HEV 회생제동', kickerColor: 'amber', tag: 'FLOW',
          title: '바퀴 → 모터 → HPCU → 배터리',
          sub: '감속 에너지로 배터리를 채웁니다',
          stats: [
            { k: '발전', v: '44.2 kW', c: 'hev' },
            { k: '변환', v: '3상 AC → DC', c: 'hev' },
            { k: '배터리 충전', v: '40 kW', c: 'hev' },
          ],
        },
      },
      {
        id: 'flow-boost', duration: BAR,
        config: { mode: 'hev', flow: 'hev-boost', explode: 0, theta: 0.86, radiusMul: 0.95 },
        frames: 6, timeStep: 1.13,
        caption: {
          kicker: '07 · 동력 흐름 ③ 엔진+모터 가속', kickerColor: 'amber', tag: 'FLOW',
          title: '180 PS + 44.2 kW<br>= <em class="hev">230 PS</em>',
          sub: '엔진과 모터가 힘을 합쳐 바퀴로',
          stats: [
            { k: '엔진', v: '180 PS', c: 'hev' },
            { k: '구동모터', v: '44.2 kW', c: 'hev' },
            { k: '합산', v: '230 PS', c: 'ok' },
          ],
        },
      },
      {
        id: 'end', duration: BAR * 2,
        config: { mode: 'compare', flow: 'ev-drive', explode: 0.3, theta: 0.72 },
        frames: 1,
        caption: {
          kicker: 'POWERTRAIN LAB · 3D 분해 스튜디오', kickerColor: 'cyan', tag: 'FREE',
          title: '직접 <em>돌려보기</em>',
          sub: '분해 · 동력 흐름 · 부품 상세 · 1인칭 걷기까지',
          link: {
            url: 'hwani27.github.io/hwani-gallery/hev-ev-3d-studio/',
            note: '설치 없이 브라우저에서 바로 · 무료',
          },
          footer: ['POWERTRAIN LAB', '아빠의 차고와 일기'],
        },
      },
    ],
  };
}

/* ----------------------------------------------------------------------------
 * 2. 블로그 스틸 (16:9 PNG)
 * -------------------------------------------------------------------------- */
function defaultStills() {
  return {
    width: 1600, height: 900, dpr: 1,
    items: [
      {
        file: '01_compare_base.png',
        config: { mode: 'compare', flow: 'ev-drive', explode: 0, labels: true },
        caption: {
          kicker: 'POWERTRAIN LAB · 3D 분해 스튜디오',
          title: 'HEV vs EV 구동계, 나란히',
          sub: '같은 SUV 밑, 정반대 구조 — 왼쪽 직병렬 하이브리드(HEV) · 오른쪽 순수 전기(E-GMP)',
          meta: '분해 0% · 동력 흐름 EV 주행',
        },
      },
      {
        file: '02_compare_explode76.png',
        config: { mode: 'compare', flow: 'ev-drive', explode: 76, labels: true },
        caption: {
          kicker: '분해 뷰 76%',
          title: '16종 부품이 제자리에서 벌어지면 보이는 것',
          sub: '엔진·모터·HPCU·배터리·변속기·e-Axle 이 결합 관계를 드러내며 분해됩니다',
          meta: '나란히 · 분해 76%',
        },
      },
      {
        file: '03_ev_drive_flow.png',
        config: { mode: 'ev', flow: 'ev-drive', explode: 0, labels: false },
        caption: {
          kicker: '동력 흐름 ① · EV 주행',
          title: '배터리 → 리어 e-Axle → 바퀴',
          sub: '모터 단독으로 차를 움직입니다 · 168 kW · 350 N·m · 모터 효율 97%',
          meta: 'EV 84.0 kWh · 485 km · 800 V',
        },
      },
      {
        file: '04_hev_boost_flow.png',
        config: { mode: 'hev', flow: 'hev-boost', explode: 0, labels: false },
        caption: {
          kicker: '동력 흐름 ② · 엔진+모터 가속',
          title: '180 PS + 44.2 kW = 230 PS',
          sub: '엔진 → 변속기 88% · 배터리 → HPCU → 모터 58% · 합산 230 PS가 바퀴로',
          meta: 'HEV 1.6 T-GDi 터보 + TMED · 1.49 kWh',
        },
      },
      {
        file: '05_hev_regen_flow.png',
        config: { mode: 'hev', flow: 'hev-regen', explode: 0, labels: false },
        caption: {
          kicker: '동력 흐름 ③ · HEV 회생제동',
          title: '바퀴 → 모터 → HPCU → 배터리',
          sub: '감속 에너지로 44.2 kW 발전, 40 kW를 1.49 kWh 배터리에 충전',
          meta: '바퀴 → 모터 발전 62% · HPCU → 배터리 55%',
        },
      },
      {
        file: '06_ev_charge_flow.png',
        config: { mode: 'ev', flow: 'ev-charge', explode: 0, labels: false },
        caption: {
          kicker: '동력 흐름 ④ · 급속 충전',
          title: '350 kW · 800 V 급속 충전',
          sub: '충전기 → 포트 → 배터리 · 10→80% 18분 · 58.8 kWh 충전',
          meta: 'EV 84.0 kWh · ICCU 통합 충전 제어',
        },
      },
    ],
  };
}

/* ----------------------------------------------------------------------------
 * 3. CLI 파싱
 * -------------------------------------------------------------------------- */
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
const mode = args._[0] || 'video';
if (args.help || args.h) {
  console.log(`HEV vs EV 3D 스튜디오 캡처 도구
  node tools/capture-short.mjs video  [--out <mp4>] [--music <mp3>] [--music-start <sec>]
                                      [--url <url> | --serve <dir>] [--storyboard <json>]
                                      [--work <dir>] [--fps 30] [--crf 19] [--keep-frames] [--resume]
  node tools/capture-short.mjs stills [--out-dir <dir>] [--url <url> | --serve <dir>]
                                      [--width 1600] [--height 900] [--only 04,05]
  env: CHROME_BIN(Chromium 실행 파일) · PLAYWRIGHT_MODULE(playwright-core 경로) · LD_LIBRARY_PATH`);
  process.exit(0);
}

const CHROME_ARGS = [
  '--no-sandbox',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist', '--hide-scrollbars', '--disable-dev-shm-usage',
  '--force-color-profile=srgb',
];

/* ----------------------------------------------------------------------------
 * 4. 공용 유틸 — Playwright 로드, 로컬 정적 서버, ffmpeg
 * -------------------------------------------------------------------------- */
async function loadPlaywright() {
  const candidates = [];
  if (process.env.PLAYWRIGHT_MODULE) candidates.push(process.env.PLAYWRIGHT_MODULE);
  candidates.push('playwright', 'playwright-core');
  for (const c of candidates) {
    try {
      const spec = (c.startsWith('/') || c.startsWith('.')) ? pathToFileURL(path.resolve(c)).href : c;
      const mod = await import(spec);
      return mod.chromium ? mod : (mod.default || mod);
    } catch (e) { /* next */ }
  }
  throw new Error('Playwright 를 찾을 수 없습니다. `npm i playwright` 후 다시 실행하거나 PLAYWRIGHT_MODULE 로 playwright-core 경로를 지정하세요.');
}

function startStaticServer(rootDir) {
  const MIME = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png',
    '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm',
  };
  return new Promise((resolve, reject) => {
    const srv = http.createServer((req, res) => {
      try {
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
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/` }));
  });
}

function run(cmd, opts = {}) {
  const p = spawnSync(cmd[0], cmd.slice(1), { encoding: 'utf8', maxBuffer: 1024 * 1024 * 64, ...opts });
  if (p.status !== 0) {
    const err = new Error(`${cmd[0]} 실패(exit ${p.status}): ${cmd.slice(0, 6).join(' ')}\n${(p.stderr || '').slice(-2000)}`);
    throw err;
  }
  return p;
}

function runAsync(cmd) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd[0], cmd.slice(1), { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', d => { err += d; });
    p.on('error', reject);
    p.on('close', code => code === 0 ? resolve(err) : reject(new Error(`${cmd[0]} 실패(exit ${code})\n${err.slice(-2000)}`)));
  });
}

/* ----------------------------------------------------------------------------
 * 5. 브라우저 열기 + 스튜디오 준비
 * -------------------------------------------------------------------------- */
async function openStudio({ url, viewport, dpr }) {
  const pw = await loadPlaywright();
  const launchOpts = { headless: true, args: CHROME_ARGS };
  if (process.env.CHROME_BIN) launchOpts.executablePath = process.env.CHROME_BIN;
  const browser = await pw.chromium.launch(launchOpts);
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: dpr });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e).slice(0, 300)));
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 90000 });
      lastErr = null;
      break;
    } catch (e) { lastErr = e; await page.waitForTimeout(800); }
  }
  if (lastErr) throw lastErr;
  await page.waitForFunction(() => window.__studio && window.__studio.ready === true, null, { timeout: 120000 });
  return { browser, ctx, page, errors };
}

async function screenshotWithRetry(page, file, opts = {}) {
  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.screenshot({ path: file, type: 'jpeg', quality: opts.quality || 95, timeout: opts.timeout || 90000 });
      return;
    } catch (e) {
      lastErr = e;
      await page.waitForTimeout(400);
    }
  }
  throw lastErr;
}

/* ----------------------------------------------------------------------------
 * 6. 영상 모드 — 캡션 CSS · 인페이지 헬퍼 · 프레임 캡처
 * -------------------------------------------------------------------------- */
const VIDEO_CSS = `
body.is-capture .capture-frame{display:none!important}
#toast,#loader{display:none!important}
#shortcap{position:fixed;inset:0;z-index:90;pointer-events:none;overflow:hidden;color:#eef2f7;
  font-family:'Pretendard','Pretendard Variable','Noto Sans CJK KR','Noto Sans KR','Malgun Gothic',sans-serif;
  -webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
#shortcap *{box-sizing:border-box;margin:0;padding:0}
#shortcap .scrim-top{position:absolute;left:0;right:0;top:0;height:300px;
  background:linear-gradient(180deg,rgba(5,8,12,.95) 0%,rgba(5,8,12,.78) 40%,rgba(5,8,12,0) 100%)}
#shortcap .scrim-bot{position:absolute;left:0;right:0;bottom:0;height:330px;
  background:linear-gradient(0deg,rgba(5,8,12,.97) 0%,rgba(5,8,12,.82) 42%,rgba(5,8,12,0) 100%)}
#shortcap .top{position:absolute;left:24px;right:24px;top:28px}
#shortcap .meta-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
#shortcap .kick{display:inline-flex;align-items:center;gap:7px;font-weight:800;font-size:12.5px;line-height:1;
  letter-spacing:.06em;padding:8px 12px;border-radius:999px;border:1px solid rgba(69,224,255,.5);
  background:rgba(69,224,255,.13);color:#6ee7ff;white-space:nowrap}
#shortcap .kick.amber{border-color:rgba(255,163,60,.55);background:rgba(255,163,60,.14);color:#ffb45e}
#shortcap .kick.red{border-color:rgba(255,51,85,.6);background:rgba(255,51,85,.18);color:#ff6b83}
#shortcap .kick i{width:6px;height:6px;border-radius:50%;background:currentColor;display:block}
#shortcap .tag{font-weight:800;font-size:11px;letter-spacing:.16em;color:rgba(255,255,255,.52);white-space:nowrap}
#shortcap h1{margin-top:15px;font-weight:900;font-size:42px;line-height:1.14;letter-spacing:-.035em;
  color:#f5f8fc;text-shadow:0 3px 18px rgba(0,0,0,.7);word-break:keep-all}
#shortcap h1 em{font-style:normal;color:#45e0ff}
#shortcap h1 em.hev{color:#ffa33c}
#shortcap .sub{margin-top:10px;font-weight:600;font-size:16.5px;line-height:1.36;color:#c9d4e3;
  letter-spacing:-.01em;word-break:keep-all;text-shadow:0 2px 10px rgba(0,0,0,.65)}
#shortcap .bot{position:absolute;left:24px;right:24px;bottom:30px}
#shortcap .stats{display:flex;gap:7px}
#shortcap .stat{flex:1 1 0;min-width:0;padding:9px 10px 10px;border-radius:11px;
  background:rgba(11,15,22,.86);border:1px solid rgba(255,255,255,.14)}
#shortcap .stat .k{font-weight:700;font-size:10.5px;line-height:1.2;color:#8f9cb0;white-space:nowrap;letter-spacing:.01em}
#shortcap .stat .v{margin-top:5px;font-weight:900;font-size:18px;line-height:1.1;color:#f5f8fc;
  letter-spacing:-.025em;white-space:nowrap}
#shortcap .stat.hev .v{color:#ffa33c}
#shortcap .stat.ev .v{color:#45e0ff}
#shortcap .stat.ok .v{color:#5fe0a0}
#shortcap .stat.cmp .v{color:#dfe6ff}
#shortcap .counter{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;
  padding:12px 15px 13px;border-radius:13px;background:rgba(11,15,22,.86);border:1px solid rgba(255,255,255,.14)}
#shortcap .counter .k{font-weight:800;font-size:12px;letter-spacing:.12em;color:#8f9cb0;padding-bottom:4px}
#shortcap .counter .v{font-weight:900;font-size:36px;line-height:1;color:#45e0ff;letter-spacing:-.03em;min-width:112px;text-align:right}
#shortcap .counter .bar{flex:1 1 auto;height:4px;border-radius:2px;background:rgba(255,255,255,.14);margin-bottom:7px;overflow:hidden}
#shortcap .counter .bar u{display:block;height:100%;background:#45e0ff;border-radius:2px}
#shortcap .link{padding:13px 15px 14px;border-radius:13px;background:rgba(11,15,22,.88);
  border:1px solid rgba(69,224,255,.5)}
#shortcap .link .lk-lbl{font-weight:800;font-size:10.5px;letter-spacing:.14em;color:#6ee7ff;margin-bottom:5px}
#shortcap .link .u{font-weight:800;font-size:16px;line-height:1.25;color:#eaf9ff;letter-spacing:-.02em;word-break:break-all}
#shortcap .link .n{margin-top:5px;font-weight:600;font-size:12.5px;color:#c9d4e3}
#shortcap .foot{display:flex;justify-content:space-between;gap:10px;margin-top:10px;
  font-weight:700;font-size:10.5px;letter-spacing:.06em;color:rgba(255,255,255,.55)}
#shortcap .foot .r{text-align:right}
`;

function esc(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function captionHtml(cap, series) {
  cap = cap || {};
  const kc = cap.kickerColor === 'amber' ? 'kick amber' : cap.kickerColor === 'red' ? 'kick red' : 'kick';
  let h = '';
  h += '<div class="scrim-top"></div><div class="scrim-bot"></div>';
  h += '<div class="top">';
  const kick = cap.kicker || series;
  h += '<div class="meta-row"><span class="' + kc + '"><i></i>' + esc(kick) + '</span>' +
       (cap.tag ? '<span class="tag">' + esc(cap.tag) + '</span>' : '') + '</div>';
  if (cap.title) h += '<h1>' + cap.title + '</h1>';          // 제목은 <em> 강조 HTML 허용
  if (cap.sub) h += '<div class="sub">' + cap.sub + '</div>';
  h += '</div>';
  h += '<div class="bot">';
  if (cap.counter) {
    h += '<div class="counter"><div><div class="k">' + esc(cap.counter.label || '분해율') + '</div></div>' +
         '<div class="bar"><u id="sc-bar" style="width:0%"></u></div>' +
         '<div class="v" id="sc-pct">' + esc(cap.counter.values ? cap.counter.values[0] : '0%') + '</div></div>';
  }
  if (cap.stats && cap.stats.length) {
    h += '<div class="stats">';
    for (const s of cap.stats) {
      h += '<div class="stat ' + esc(s.c || '') + '"><div class="k">' + esc(s.k) + '</div><div class="v">' + esc(s.v) + '</div></div>';
    }
    h += '</div>';
  }
  if (cap.link) {
    h += '<div class="link"><div class="lk-lbl">' + esc(cap.link.label || '직접 돌려보기') + '</div>' +
         '<div class="u">' + esc(cap.link.url) + '</div>' +
         (cap.link.note ? '<div class="n">' + esc(cap.link.note) + '</div>' : '') + '</div>';
  }
  const foot = cap.footer;
  if (foot) {
    h += '<div class="foot"><span>' + esc(foot[0] || '') + '</span><span class="r">' + esc(foot[1] || '') + '</span></div>';
  }
  h += '</div>';
  return h;
}

/** 페이지 안에 캡처 헬퍼를 설치한다(스튜디오 rAF 정지 + 결정적 상태 적용). */
async function installVideoHelpers(page) {
  await page.evaluate(() => {
    const st = window.__studio;
    st.capture(true);                        // 스튜디오 UI 숨김(캡처 프레임은 CSS로 추가 숨김)
    window.requestAnimationFrame = () => 0;  // rAF 루프 정지 → update(dt)를 직접 호출해 결정적 프레임 생성
    const s = st.studio;
    window.__capFlowId = null;
    window.__cap = {
      apply(o) {
        const mode = o.mode || 'compare';
        s.setMode(mode, true);
        const flowId = o.flow || null;
        if (flowId) s.setFlow(flowId, true);   // silent: 모드를 바꾸지 않는다
        s.camTargetForMode(true);
        if (o.radiusMul) { s._baseR *= o.radiusMul; s.cam.gRadius *= o.radiusMul; s.cam.radius = s.cam.gRadius; }
        if (o.theta !== undefined) { s.cam.gTheta = o.theta; s.cam.theta = o.theta; }
        if (o.phi !== undefined) { s.cam.gPhi = o.phi; s.cam.phi = o.phi; }
        const ex = Math.max(0, Math.min(1, o.explode || 0));
        s.explodeTarget = ex; s.explodeValue = ex;
        s.applyExplode();                       // 부품 위치 먼저 반영
        s.time = o.time || 0;
        // 흐름은 같은 시나리오일 때 다시 만들지 않는다 — rebuildFlow()의 랜덤 phase가
        // 키프레임마다 바뀌면 입자 이동이 끊겨 보이기 때문. 다른 시나리오면 지금 부품 위치로 재구축.
        if (flowId && (window.__capFlowId !== flowId || !s.flowGroup)) {
          s.rebuildFlow();
          window.__capFlowId = flowId;
        } else if (flowId && s.flowGroup) {
          const f = window.STUDIO_DATA.flows[flowId];
          const hidden = f && ((f.bay === 'hev' && s.mode === 'ev') || (f.bay === 'ev' && s.mode === 'hev'));
          s.flowGroup.visible = !hidden;
        }
        s._flowDirty = false;
        s.cam.target.y = s.cam.goal.y;
        s.cam.radius = s.cam.gRadius;
        s.update(0.0001);
        s._flowDirty = false;
        s.applyExplode();
        s.updateFlow(0);
        s.renderer.render(s.scene, s.camera);
        return { explode: Math.round(s.explodeValue * 100), mode: s.mode, flow: s.flowId, time: +s.time.toFixed(3) };
      }
    };
  });
}

function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

async function captureVideo(cfg) {
  const out = path.resolve(cfg.out);
  const work = path.resolve(cfg.work || (path.dirname(out) + '/.capture-work'));
  const framesDir = path.join(work, 'frames');
  fs.mkdirSync(framesDir, { recursive: true });
  fs.mkdirSync(path.dirname(out), { recursive: true });

  let server = null;
  let url = cfg.url || DEFAULT_URL;
  if (cfg.serve) {
    server = await startStaticServer(path.resolve(cfg.serve));
    url = server.url;
  }
  const { browser, page, errors } = await openStudio({
    url, viewport: { width: cfg.width, height: cfg.height }, dpr: cfg.dpr,
  });
  console.log(`[studio] ${url} · viewport ${cfg.width}×${cfg.height}@${cfg.dpr} → ${cfg.width * cfg.dpr}×${cfg.height * cfg.dpr}`);
  const captured = [];
  try {
    await installVideoHelpers(page);
    await page.addStyleTag({ content: VIDEO_CSS });
    await page.evaluate(() => new Promise(r => setTimeout(r, 250)));
    await page.evaluate((series) => {
      const d = document.createElement('div'); d.id = 'shortcap'; d.dataset.series = series;
      document.body.appendChild(d);
    }, cfg.series || DEFAULT_SERIES);

    let totalFrames = 0;
    for (let si = 0; si < cfg.storyboard.shots.length; si++) {
      const shot = cfg.storyboard.shots[si];
      const n = Math.max(1, shot.frames || 1);
      const html = captionHtml(shot.caption, cfg.series || DEFAULT_SERIES);
      await page.evaluate((h) => { document.getElementById('shortcap').innerHTML = h; }, html);
      const files = [];
      for (let k = 0; k < n; k++) {
        const f = n > 1 ? k / (n - 1) : 0;
        let ex = shot.config.explode || 0;
        if (n > 1 && shot.explodeFrom !== undefined && shot.explodeTo !== undefined) {
          const e = shot.explodeEase === 'inout' ? easeInOut(f) : f;
          ex = shot.explodeFrom + (shot.explodeTo - shot.explodeFrom) * e;
        }
        const o = {
          mode: shot.config.mode, flow: shot.config.flow, explode: ex,
          theta: (shot.config.theta !== undefined ? shot.config.theta : 0.9) + (shot.thetaStep || 0) * k,
          phi: shot.config.phi,
          radiusMul: shot.config.radiusMul,
          time: (shot.config.time || 0) + (shot.timeStep || 0) * k,
        };
        const file = path.join(framesDir, `${String(si).padStart(2, '0')}_${shot.id}_${String(k).padStart(2, '0')}.jpg`);
        if (cfg.resume && fs.existsSync(file) && fs.statSync(file).size > 30000) {
          files.push(file); totalFrames++;
          console.log(`  [${si + 1}/${cfg.storyboard.shots.length}] ${shot.id} frame ${k + 1}/${n} · (resume: skip, exists)`);
          continue;
        }
        const st = await page.evaluate((obj) => window.__cap.apply(obj), o);
        if (shot.caption && shot.caption.counter && shot.caption.counter.values) {
          const pct2 = shot.caption.counter.values[Math.min(k, shot.caption.counter.values.length - 1)];
          await page.evaluate(([txt]) => {
            const el = document.getElementById('sc-pct'); if (el) el.textContent = txt;
            const bar = document.getElementById('sc-bar'); if (bar) bar.style.width = txt;
          }, [pct2]);
        }
        await page.evaluate(() => new Promise(r => setTimeout(r, 50)));
        await screenshotWithRetry(page, file, { quality: 95 });
        files.push(file);
        totalFrames++;
        console.log(`  [${si + 1}/${cfg.storyboard.shots.length}] ${shot.id} frame ${k + 1}/${n} · ${st.mode} ex${st.explode}% flow=${st.flow} t=${st.time}`);
      }
      captured.push({ shot, files });
    }
    console.log(`[capture] ${totalFrames} frames → ${framesDir}`);
    if (errors.length) console.log('[page errors]', errors.slice(0, 5));
  } finally {
    await browser.close().catch(() => {});
    if (server) server.srv.close();
  }

  /* ---------- ffmpeg: concat 타임라인 ---------- */
  const fps = cfg.fps;
  const entries = []; // { file, duration }
  const marks = [0];
  let acc = 0;
  for (const { shot, files } of captured) {
    const dur = shot.duration;
    acc += dur;
    marks.push(acc);
    if (files.length === 1) {
      entries.push({ file: files[0], duration: dur });
    } else if (shot.loop === false) {
      for (let k = 0; k < files.length; k++) entries.push({ file: files[k], duration: dur / files.length });
    } else {
      const playFps = shot.playFps || 8;
      const count = Math.max(files.length, Math.round(dur * playFps));
      for (let k = 0; k < count; k++) entries.push({ file: files[k % files.length], duration: dur / count });
    }
  }
  const total = acc;
  const listFile = path.join(work, 'concat.txt');
  let listTxt = '';
  for (const e of entries) listTxt += `file '${e.file.replace(/'/g, "'\\''")}'\nduration ${e.duration.toFixed(5)}\n`;
  listTxt += `file '${entries[entries.length - 1].file.replace(/'/g, "'\\''")}'\n`;
  fs.writeFileSync(listFile, listTxt, 'utf8');

  const tempVideo = path.join(work, 'video.mp4');
  const totalFramesOut = Math.round(total * fps);
  run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', listFile,
    '-vf', `fps=${fps},scale=${cfg.width * cfg.dpr}:${cfg.height * cfg.dpr}:flags=lanczos:in_range=full:out_range=limited,format=yuv420p`,
    '-frames:v', String(totalFramesOut), '-c:v', 'libx264', '-preset', 'medium', '-crf', String(cfg.crf),
    '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-r', String(fps), '-fps_mode', 'cfr', '-an', tempVideo]);

  if (cfg.music) {
    const music = path.resolve(cfg.music);
    const start = Number(cfg.musicStart || 0);
    // 1패스: 음량 측정 → 선형 loudnorm (-15 LUFS / TP -2 dB) + 끝 페이드아웃
    const p = run(['ffmpeg', '-y', '-ss', String(start), '-t', total.toFixed(3), '-i', music,
      '-af', 'loudnorm=I=-15:TP=-2.0:LRA=11:print_format=json', '-f', 'null', '-']);
    const txt = p.stderr; const meas = JSON.parse(txt.slice(txt.lastIndexOf('{'), txt.lastIndexOf('}') + 1));
    const fadeSt = Math.max(0, total - 0.7).toFixed(3);
    const af = `loudnorm=I=-15:TP=-2.0:LRA=11:measured_I=${meas.input_i}:measured_TP=${meas.input_tp}:measured_LRA=${meas.input_lra}:measured_thresh=${meas.input_thresh}:offset=${meas.target_offset}:linear=true,afade=t=in:st=0:d=0.12,afade=t=out:st=${fadeSt}:d=0.6`;
    run(['ffmpeg', '-y', '-i', tempVideo, '-ss', String(start), '-t', total.toFixed(3), '-i', music,
      '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-t', total.toFixed(3), '-movflags', '+faststart', out]);
  } else {
    fs.copyFileSync(tempVideo, out);
  }

  /* ---------- 검증 ---------- */
  const probe = run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0',
    '-show_entries', 'stream=codec_name,width,height,r_frame_rate,nb_read_frames,pix_fmt:format=duration,size',
    '-of', 'default=nw=1', out]).stdout;
  const audio = run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=codec_name,sample_rate,channels', '-of', 'default=nw=1', out]).stdout;
  console.log('[ffprobe]', probe.trim().replace(/\n/g, ' '));
  console.log('[audio]', audio.trim().replace(/\n/g, ' ') || '(none)');
  console.log(`[done] ${out} · ${(fs.statSync(out).size / 1024 / 1024).toFixed(2)} MB · ${total.toFixed(3)}s`);

  const meta = {
    url, generatedAt: new Date().toISOString(), fps, crf: cfg.crf,
    output: out, duration: +total.toFixed(3), expectedFrames: totalFramesOut,
    music: cfg.music ? { file: path.basename(cfg.music), startSec: Number(cfg.musicStart || 0) } : null,
    shots: captured.map(({ shot, files }, i) => ({
      id: shot.id, start: +marks[i].toFixed(3), end: +marks[i + 1].toFixed(3),
      frames: files.length, config: shot.config, loop: shot.loop !== false,
    })),
  };
  fs.writeFileSync(path.join(work, 'capture-meta.json'), JSON.stringify(meta, null, 2));
  if (!cfg.keepFrames) {
    // 프레임은 남겨 두면 검수에 유용 — 기본 보존, --clean 시 삭제
  }
  return meta;
}

/* ----------------------------------------------------------------------------
 * 7. 스틸 모드 — 16:9(또는 지정 크기) PNG + 캡션
 * -------------------------------------------------------------------------- */
const STILLS_CSS = `
.topbar,.panel-left,.panel-detail,.partbar,.stats-chip,.capture-frame,#toast,#loader,.walk-hud{display:none!important}
#blogcap{position:fixed;inset:0;z-index:90;pointer-events:none;overflow:hidden;color:#eef2f7;
  font-family:'Pretendard','Pretendard Variable','Noto Sans CJK KR','Noto Sans KR','Malgun Gothic',sans-serif;
  -webkit-font-smoothing:antialiased}
#blogcap *{box-sizing:border-box;margin:0;padding:0}
#blogcap .scrim-bot{position:absolute;left:0;right:0;bottom:0;height:300px;
  background:linear-gradient(0deg,rgba(5,8,12,.97) 0%,rgba(5,8,12,.86) 45%,rgba(5,8,12,0) 100%)}
#blogcap .scrim-top{position:absolute;left:0;top:0;width:520px;height:150px;
  background:linear-gradient(135deg,rgba(5,8,12,.9) 0%,rgba(5,8,12,.55) 55%,rgba(5,8,12,0) 100%)}
#blogcap .top{position:absolute;left:44px;top:40px}
#blogcap .kick{display:inline-flex;align-items:center;gap:8px;font-weight:800;font-size:17px;line-height:1;
  letter-spacing:.05em;padding:11px 16px;border-radius:999px;border:1px solid rgba(69,224,255,.5);
  background:rgba(69,224,255,.13);color:#6ee7ff}
#blogcap .kick i{width:8px;height:8px;border-radius:50%;background:currentColor;display:block}
#blogcap .bot{position:absolute;left:44px;right:44px;bottom:38px}
#blogcap h2{font-weight:900;font-size:46px;line-height:1.12;letter-spacing:-.035em;color:#f5f8fc;
  text-shadow:0 3px 18px rgba(0,0,0,.7);word-break:keep-all}
#blogcap .sub{margin-top:11px;font-weight:600;font-size:21px;line-height:1.4;color:#c9d4e3;letter-spacing:-.01em;
  word-break:keep-all;text-shadow:0 2px 10px rgba(0,0,0,.65)}
#blogcap .meta{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:16px;
  font-weight:700;font-size:15px;letter-spacing:.04em;color:rgba(255,255,255,.55)}
#blogcap .meta .r{color:#6ee7ff}
`;

async function captureStills(cfg) {
  const outDir = path.resolve(cfg.outDir);
  fs.mkdirSync(outDir, { recursive: true });
  let server = null;
  let url = cfg.url || DEFAULT_URL;
  if (cfg.serve) {
    server = await startStaticServer(path.resolve(cfg.serve));
    url = server.url;
  }
  const { browser, page, errors } = await openStudio({
    url, viewport: { width: cfg.width, height: cfg.height }, dpr: cfg.dpr,
  });
  console.log(`[stills] ${url} · ${cfg.width}×${cfg.height}@${cfg.dpr}`);
  const written = [];
  try {
    await page.evaluate(() => { try { window.__studio.capture(false); } catch (e) {} });
    await page.addStyleTag({ content: STILLS_CSS });
    await page.evaluate(() => {
      window.dispatchEvent(new Event('resize'));
      window.__studio.studio.setInsets(0, 0, 0, 0);
      const d = document.createElement('div'); d.id = 'blogcap'; document.body.appendChild(d);
    });
    const only = cfg.only ? String(cfg.only).split(',').map(s => s.trim()).filter(Boolean) : null;
    const items = only ? cfg.stills.items.filter(it => only.some(o => it.file.startsWith(o) || it.file.includes(o))) : cfg.stills.items;
    for (const item of items) {
      const c = item.config;
      const file = path.join(outDir, item.file);
      try { fs.rmSync(file, { force: true }); } catch (e) {}
      await page.evaluate((o) => {
        const st = window.__studio;
        st.close();
        st.setMode(o.mode || 'compare');
        if (o.flow) st.studio.setFlow(o.flow, true);   // silent: 모드(나란히/단독)를 유지한다
        st.setExplode(o.explode || 0);
        st.labels(o.labels !== false);
      }, c);
      await page.waitForTimeout(2400); // 카메라·분해·라벨(projection) 안정화
      await page.evaluate(() => { window.__studio.studio.setInsets(0, 0, 0, 0); });
      await page.waitForTimeout(120);
      const cap = item.caption || {};
      const html = '<div class="scrim-top"></div><div class="scrim-bot"></div>' +
        '<div class="top"><span class="kick"><i></i>' + esc(cap.kicker || DEFAULT_SERIES) + '</span></div>' +
        '<div class="bot"><h2>' + (cap.title || '') + '</h2>' +
        (cap.sub ? '<div class="sub">' + cap.sub + '</div>' : '') +
        '<div class="meta"><span>' + esc(cap.meta || '') + '</span><span class="r">POWERTRAIN LAB · 아빠의 차고와 일기</span></div></div>';
      await page.evaluate((h) => { document.getElementById('blogcap').innerHTML = h; }, html);
      await page.waitForTimeout(160);
      let lastErr = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        try { await page.screenshot({ path: file, type: 'png', timeout: 90000 }); lastErr = null; break; }
        catch (e) { lastErr = e; try { fs.rmSync(file, { force: true }); } catch (e2) {} await page.waitForTimeout(500); }
      }
      if (lastErr) throw lastErr;
      written.push(file);
      console.log('  still →', item.file, (fs.statSync(file).size / 1024).toFixed(0) + ' KB');
    }
    if (errors.length) console.log('[page errors]', errors.slice(0, 5));
  } finally {
    await browser.close().catch(() => {});
    if (server) server.srv.close();
  }
  return written;
}

/* ----------------------------------------------------------------------------
 * 8. 실행
 * -------------------------------------------------------------------------- */
const cfgBase = {
  url: args.url,
  serve: args.serve,
  work: args.work,
  fps: Number(args.fps || 30),
  crf: Number(args.crf || 19),
  keepFrames: !!args['keep-frames'],
  resume: !!args.resume,
  series: args.series || DEFAULT_SERIES,
};

function loadStoryboard() {
  const sb = defaultStoryboard();
  if (args.storyboard) {
    const custom = JSON.parse(fs.readFileSync(path.resolve(args.storyboard), 'utf8'));
    return { ...sb, ...custom, shots: custom.shots || sb.shots };
  }
  return sb;
}

try {
  if (mode === 'video') {
    const sb = loadStoryboard();
    sb.width = Number(args.width || sb.width);
    sb.height = Number(args.height || sb.height);
    sb.dpr = Number(args.dpr || sb.dpr);
    if (args.duration) {
      // --duration <초>: 전체 길이를 지정하면 샷 길이를 같은 비율로 맞춘다
      const cur = sb.shots.reduce((a, s) => a + s.duration, 0);
      const k = Number(args.duration) / cur;
      sb.shots.forEach(s => { s.duration = s.duration * k; });
    }
    const out = args.out
      ? args.out
      : path.resolve('downloads/hev-ev-3d-content', new Date().toISOString().slice(0, 10), 'hev-ev-3d-short.mp4');
    await captureVideo({
      ...cfgBase, ...sb,
      storyboard: sb,
      out,
      music: args.music,
      musicStart: args['music-start'],
    });
  } else if (mode === 'stills') {
    const st = defaultStills();
    st.width = Number(args.width || st.width);
    st.height = Number(args.height || st.height);
    st.dpr = Number(args.dpr || st.dpr);
    const outDir = args['out-dir']
      ? args['out-dir']
      : path.resolve('downloads/hev-ev-3d-content', new Date().toISOString().slice(0, 10), 'blog-stills');
    await captureStills({ ...cfgBase, ...st, stills: st, outDir, only: args.only });
  } else {
    console.error('알 수 없는 모드:', mode, '(video | stills)');
    process.exit(1);
  }
} catch (e) {
  console.error('[오류]', e && e.stack || e);
  process.exit(1);
}
