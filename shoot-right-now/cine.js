/* 지금 바로 쏴! — acted story scenes (v170).
   A scene is a list of shots played in the mission's own street before it
   starts, with the game's soldiers and vehicles as the cast. rail.js owns the
   stage crew (cineOpen, cineStep and the kit `C`); this file is the script.
   build(C) places the cast and returns the shots, in order:
     { t: seconds, say: [[at, who, ko, en, until], …], cam: [from, to] or
       (k, t) => [x, y, z, lookX, lookY, lookZ, fov], on(): cut to it,
       step(k, t, dt), ev: [[at, fn], …], fade: "in" | "out" | "both" }
   who is a key of MGStory.cast. The full dialogue stays in story.js: the
   replay menu reads it from there. +z is north, up the boulevard; +x is left
   on screen when the camera looks north. */
(function () {
  const S = {};

  /* 1-1 서울 함락 */
  S[6] = {
    build(C) {
      const PI = Math.PI;
      /* ---- the last wall: sandbags and concrete across the boulevard ---- */
      const Z = -11;
      const wall = [[-4.6, 2.6], [-1.75, 2.6], [1.45, 3.1], [4.9, 2.6]].map((b) => C.bags(b[0], Z, b[1], 3)).concat([C.jersey(-7.2, Z + 0.3, 2.2), C.jersey(7.4, Z + 0.3, 2.2), C.crate(3.4, Z - 2.1, 0.4), C.crate(-3.2, Z - 2.1, -0.3), C.crate(-3.0, Z - 2.1, 0.1, 0.62)]);
      const up = (v) => wall.forEach((g) => { g.visible = v; });   /* it goes up once the people are through */
      const kang = C.man("kang", 7, -26, 0), park = C.man("park", -1.7, Z - 0.95, 0), kim = C.man("kim", 1.35, Z - 0.95, 0), me = C.man("me", -0.1, Z - 3.6, 0);
      const line = [C.man("rok", -4.9, Z - 1, 0), C.man("rok", -3.9, Z - 1, 0.1), C.man("rok", 4.4, Z - 1, 0), C.man("rok", 5.5, Z - 1, -0.1)];
      const mp = C.man("rok", -5.6, -16, 0);
      /* ---- people running for the river ---- */
      const run = []; for (let i = 0; i < 9; i++) run.push(C.man("civ", -4.4 + (i * 2.3) % 8.8, 2 + i * 1.7, PI));
      /* ---- the armoured column ---- */
      const tk = [C.tank(1.2, 15, PI), C.tank(-4.6, 21, PI)], cha = C.man("cha", 0, 0, PI);
      const inf = []; for (let i = 0; i < 10; i++) inf.push(C.man(i % 4 === 3 ? "nkt" : "nk", i % 2 ? 4.5 : -1.7, 12 + i * 1.35, PI));
      const jets = [C.jet(), C.jet(), C.jet()];
      const all = (l, f) => l.forEach(f);
      const only = (...g) => { C.showOnly([].concat(...g)); };
      const ours = [kang, park, kim, me].concat(line);

      return [
        /* 1. dawn over the boulevard: jets come in over the gate, the city burns */
        { t: 6.4, fade: "in", card: 3.3,
          on() {
            up(false); only(run, jets, ours); kang.at(2.6, Z - 1.6, 0); all(ours, (a) => a.pose("hold"));
            run.forEach((a, i) => { a.at(-4.2 + (i * 2.3) % 8.4, 4 + i * 2.2, PI); a.go(a.x + (i % 3 - 1), -40, 4.2 + (i % 4) * 0.35); });
            jets.forEach((j, i) => { j.position.set(-10 + i * 10, 27 - i * 1.5, 190 + i * 9); j.rotation.set(0.05, PI, 0); }); C.sfx("wail");
          },
          cam: [[2, 25, -50, 0, 12, 40, 46], [-0.6, 12.5, -23, 0, 7, 26, 46]], ease: "out",
          step(k, t, dt) { jets.forEach((j) => { j.position.z -= dt * 50; j.position.y += dt * 0.8; }); },
          ev: [[0.7, () => C.boom(-26, 5, 60, 2.6)], [1.5, () => C.boom(22, 4, 74, 3)], [2.4, () => C.sfx("whoosh")], [3.0, () => C.boom(-19, 7, 38, 2.4)], [4.1, () => C.boom(27, 6, 44, 2.6)], [5.4, () => C.boom(8, 3, 62, 2.2)]],
          say: [[3.2, "hq", "전 부대에 알린다. 적이 휴전선 전역에서 기습 남침했다!", "All units. The enemy has crossed the border along the whole front!", 6.4]] },

        /* 2. street level: people run past the lens as a shell lands behind them */
        { t: 4.2,
          on() {
            up(false); only(run, mp); mp.at(3.3, -14.8, 0.25); mp.pose("wave");
            run.forEach((a, i) => { const x = [-3.4, -1.9, -0.6, 2.2, -2.7, -0.7, 2.0, -3.5, -1.5][i];   /* past the lens, never through it */ a.at(x, -3.5 + i * 1.35, PI); a.go(x + (x < 0.7 ? -0.5 : 0.5), -46, 4.4 + (i % 3) * 0.5); });
          },
          cam: [[0.9, 0.85, -19.2, 0.2, 1.75, -2, 48], [0.5, 1.05, -20.9, 0.1, 1.7, -2, 48]], hand: 0.05,
          ev: [[1.0, () => { C.boom(-5.4, 1, 3.5, 2.4); C.shake(0.32); }], [1.15, () => run.forEach((a) => a.flinch())], [2.6, () => { C.boom(6, 1.4, 11, 2); C.shake(0.14); }]] },

        /* 3. Private Kim behind the bags, looking up at a red sky */
        { t: 4.6,
          on() { up(true); only(ours); kang.at(6.8, Z - 1.9, -PI / 2); kim.at(1.35, Z - 0.95, 0.12); kim.pose("kneel"); kim.tremble = 1; park.pose("kneel"); me.at(-0.2, Z - 2.6, 0.3); me.pose("hold"); all(line, (a) => a.pose("kneel")); kang.go(2.75, Z - 1.35, 2.2); },
          cam: [[0.3, 1.75, Z + 2.5, 1.3, 1.42, Z - 1, 34], [0.62, 1.62, Z + 1.7, 1.33, 1.46, Z - 1, 32]], hand: 0.012,
          step(k, t) { kim.head(t < 1.5 ? 0.1 : -0.42 * Math.min(1, (t - 1.5) / 0.6) * (t > 3.6 ? Math.max(0, 1 - (t - 3.6) / 0.5) : 1), t < 3.6 ? 0.12 * Math.sin(t * 1.3) : 0.75 * Math.min(1, (t - 3.6) / 0.5)); },
          ev: [[0.5, () => C.boom(-14, 5, 34, 1.6)], [1.5, () => C.sfx("whoosh")], [2.6, () => C.shake(0.08)]],
          say: [[0.35, "kim", "소대장님… 이거 훈련 아니죠?", "Lieutenant… this isn't a drill, is it?", 4.5]] },

        /* 4. Lieutenant Kang drops down beside him, a hand on his shoulder */
        { t: 4.6,
          on() { only(ours); kim.at(1.35, Z - 0.95, 0.35); kim.pose("kneel"); kim.head(0, 0.7); me.at(-3.2, Z - 2.4, 0); kang.at(2.45, Z - 1.15, -1.45); kang.pose("kneel"); kang.arm("R", [-1.25, 0.25, 0.3]); },
          cam: [[-0.1, 1.72, Z + 0.95, 2.0, 1.48, Z - 1.05, 38], [0.15, 1.68, Z + 0.7, 2.05, 1.5, Z - 1.05, 36]], hand: 0.01,
          step(k, t) { kim.tremble = Math.max(0, 1 - t / 2.4); kim.head(t > 2.8 ? 0.22 * Math.sin((t - 2.8) * 7) * Math.max(0, 1 - (t - 2.8) / 1.2) : 0, 0.7); },
          say: [[0.3, "kang", "훈련 아니다. 숨 크게 쉬고, 총 꽉 잡아.", "It's not. Breathe. Hold that rifle tight.", 4.5]] },

        /* 5. the column: a track rolls through the frame, boots behind it */
        { t: 3.0,
          on() {
            only(tk, inf, cha); tk[0].position.set(1.2, 0.3, 9.5); tk[1].position.set(-4.6, 0.3, 17); all(tk, (g) => { g.userData.v = 2.1; }); C.sfx("motor");
            cha.ride(tk[0], -0.5, 1.72, -0.42); cha.pose("proud"); inf.forEach((a, i) => { a.at(i % 2 ? 4.3 : -1.7, 6.5 + i * 1.3, PI); a.pose("hold"); a.go(a.x, -40, 2.1); });
          },
          cam: [[4.6, 0.62, -0.6, 1.9, 1.15, 7.6, 44], [4.2, 0.78, -1.5, 1.6, 1.5, 4.4, 44]], hand: 0.03,
          step(k, t, dt) { all(tk, (g) => { g.position.z -= g.userData.v * dt; }); C.shake(0.05); if (Math.random() < dt * 14) C.dust(1.2 + (Math.random() - 0.5) * 3.4, tk[0].position.z + 2.6); } },

        /* 6. Colonel Cha stands in the hatch and speaks to the city */
        { t: 5.6,
          on() { cha.arm("R", [-0.5, 0, 0.2]); },
          cam: (k) => { const z = tk[0].position.z; return [2.0 - k * 0.5, 2.05 + k * 0.1, z - 4.9 + k * 0.7, 1.55, 2.95, z + 0.2, 36]; }, hand: 0.02,
          step(k, t, dt) {
            all(tk, (g) => { g.position.z -= 1.5 * dt; }); if (Math.random() < dt * 8) C.dust(1.2 + (Math.random() - 0.5) * 3.4, tk[0].position.z + 2.8);
            const q = Math.max(0, Math.min(1, (t - 2.3) / 0.7)), e = q * q * (3 - 2 * q); cha.arm("R", [-0.5 - e * 1.35, 0, 0.2 + e * 0.5]); cha.head(-0.06, 0.3 * Math.sin(t * 0.9));
          },
          ev: [[1.4, () => C.boom(-15, 6, 26, 2)], [3.6, () => C.boom(16, 7, 30, 2.2)]],
          say: [[0.3, "cha", "서울 시민 여러분, 저항은 무의미하다. 해가 지기 전에 이 도시는 우리 것이다.", "People of Seoul, resistance is pointless. By sunset this city is ours.", 5.5]] },

        /* 7. Sergeant Park has heard enough */
        { t: 3.6,
          on() { only(ours); park.at(-1.7, Z - 0.95, 0.1); park.pose("aim"); kim.at(1.35, Z - 0.95, 0); kim.pose("aim"); kim.head(0, 0); kang.at(2.9, Z - 2.0, 0); kang.pose("hold"); me.at(-0.2, Z - 2.6, 0); },
          cam: [[-0.5, 1.5, Z + 1.75, -1.68, 1.72, Z - 1, 36], [-0.85, 1.56, Z + 1.5, -1.68, 1.76, Z - 1, 35]], hand: 0.012,
          step(k, t) { const q = t < 0.9 ? 0 : Math.min(1, (t - 0.9) / 0.35); park.aim = 1 - q * 0.9; park.head(-0.04 * q, 0.55 * q); if (t > 2.7) { park.aim = Math.min(1, (t - 2.7) / 0.3); park.head(0, 0.55 * Math.max(0, 1 - (t - 2.7) / 0.3)); } },
          say: [[0.5, "park", "말 많은 놈이네. 소대장님, 명령만 주십쇼.", "Chatty one, isn't he. Your orders, sir.", 3.5]] },

        /* 8. the whole wall from behind, the column at the far end of the street */
        { t: 5.6,
          on() {
            only(ours, tk, inf); tk[0].position.set(1.6, 0.3, 12); tk[1].position.set(-3.4, 0.3, 18); inf.forEach((a, i) => { a.at(i % 2 ? 5.6 : -0.9 - (i % 3), 9 + i * 1.5, PI); a.pose("hold"); a.go(a.x, -4, 1.5); });
            kang.at(0.2, Z - 2.1, 0); kang.pose("hold"); kang.arm("R", null); me.at(-3.4, Z - 4.6, 0); me.pose("hold"); me.go(-0.75, Z - 1.35, 2.0);
            line[0].at(-7.5, Z - 6.5, 0); line[0].go(-4.9, Z - 1, 3.6); line[1].at(-6.4, Z - 7.6, 0); line[1].go(-3.9, Z - 1, 3.6); line[2].at(7, Z - 6.5, 0); line[2].go(4.4, Z - 1, 3.6); line[3].at(8, Z - 7.6, 0); line[3].go(5.5, Z - 1, 3.6); all(line, (a) => a.pose("hold"));
          },
          cam: [[-1.9, 1.5, Z - 7.2, 0.2, 1.9, Z + 4, 44], [-0.6, 3.5, Z - 8.4, 0.2, 1.5, Z + 9, 44]], hand: 0.01,
          step(k, t, dt) { all(tk, (g) => { g.position.z -= 1.0 * dt; }); const q = Math.max(0, Math.min(1, (t - 0.5) / 0.4)) * Math.max(0, Math.min(1, (3.4 - t) / 0.4)); kang.arm("R", q > 0.02 ? [-0.3 - q * 1.25, 0, 0.1] : null); },
          ev: [[0.6, () => C.boom(-13, 6, 20, 2)], [2.8, () => C.boom(14, 5, 26, 2.2)], [4.4, () => { C.boom(-7.5, 1, 1, 2); C.shake(0.14); }]],
          say: [[0.35, "kang", "시민들이 한강을 건널 시간을 번다. 우리가 마지막 벽이다.", "We buy the people time to cross the Han. We are the last wall.", 5.5]] },

        /* 9. you step up to the wall */
        { t: 3.4,
          on() { only(ours, tk, inf); me.at(-0.1, Z - 1.0, 0.0); me.pose("hold"); kang.at(1.0, Z - 1.5, -0.15); all(line, (a) => { a.stop(); a.pose("aim"); }); line[0].at(-4.9, Z - 1, 0); line[1].at(-3.9, Z - 1, 0); line[2].at(4.4, Z - 1, 0); line[3].at(5.5, Z - 1, 0); },
          cam: [[-1.35, 1.8, Z + 1.9, -0.05, 1.66, Z - 1, 34], [-0.95, 1.72, Z + 1.45, -0.05, 1.7, Z - 1, 33]], hand: 0.01,
          step(k, t) { me.head(t < 0.8 ? 0.2 * (1 - t / 0.8) : 0, 0); me.aim = Math.max(0, Math.min(1, (t - 2.3) / 0.4)); },
          say: [[0.3, "me", "…알겠습니다. 끝까지 버티겠습니다.", "…Understood. We'll hold as long as it takes.", 3.3]] },

        /* 10. "weapons ready": every rifle comes up, then the first shots */
        { t: 3.4, fade: "out",
          on() { only(ours, tk, inf); all(ours, (a) => { a.pose("hold"); a.aim = 0; }); kang.at(2.7, Z - 1.0, 0); all(tk, (g, i) => { g.position.z -= 2; }); },
          cam: [[-7.0, 1.95, Z + 1.7, 3, 1.35, Z - 1.4, 38], [-6.3, 1.8, Z + 1.35, 3, 1.4, Z - 1.3, 38]], hand: 0.012,
          step(k, t, dt) { ours.forEach((a, i) => { a.aim = Math.max(0, Math.min(1, (t - 0.9 - i * 0.07) / 0.22)); }); if (t > 2.1) ours.forEach((a) => { if (Math.random() < dt * 5) a.fire(); }); all(tk, (g) => { g.position.z -= 0.8 * dt; }); },
          ev: [[0.95, () => C.sfx("reload")], [2.4, () => { C.boom(-3, 1, Z + 6, 1.8); C.shake(0.3); }]],
          say: [[0.15, "kang", "전원, 사격 준비!", "Everyone, weapons ready!", 2.4]] }
      ];
    }
  };

  /* ---- shared by the scenes below ---- */
  const PI = Math.PI, sm = (t, a, b) => { const q = Math.max(0, Math.min(1, (t - a) / (b - a))); return q * q * (3 - 2 * q); };
  const all = (l, f) => l.forEach(f);
  const crew = (C) => { C.even = true; return { kang: C.man("kang", 0, 0, 0), park: C.man("park", 0, 0, 0), kim: C.man("kim", 0, 0, 0), me: C.man("me", 0, 0, 0) }; };
  const many = (C, n, who, o) => { const l = []; for (let i = 0; i < n; i++) l.push(C.man(typeof who === "function" ? who(i) : who, 0, 0, 0, Object.assign({ mute: 1 }, o))); return l; };
  const only = (C) => (...g) => C.showOnly([].concat(...g));
  const aimAll = (l, t, a) => l.forEach((m, i) => { m.aim = sm(t, a + i * 0.08, a + 0.25 + i * 0.08); });

  /* 1-2 대전: the refugee train */
  S[7] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -66;
      const mom = C.man("civ", 0, 0, 0, { skin: "civ2" }), kid = C.man("civ", 0, 0, 0, { skin: "civ4", s: 0.66, mute: 1 });
      const folk = many(C, 9, "civ"); folk[2].m.scale.multiplyScalar(0.68); folk[6].m.scale.multiplyScalar(0.7);
      const train = C.train(["loco", "box", "box", "box"], "rok", 14, Z, PI / 2), rail = C.track(0, Z, 44, PI / 2), st = C.board("대전역", "DAEJEON STN", "DAEJEON STATION · 피난 열차", "#2a5a8a", 4.4, 1.3, -6.2, 3.0, Z + 2.6, 0);
      const box = C.own(C.crate(-3.4, -57, 0.2)), box2 = C.own(C.crate(-4.5, -57.4, -0.4)), box3 = C.own(C.crate(-4.4, -57.4, 0.1, 0.56)), set = [train, rail, st, box, box2, box3];
      const bikes = [0, 1, 2].map(() => C.prop("moto", 0, 0, PI)), rid = bikes.map(() => C.man("nk", 0, 0, 0, { mute: 1 })), apc = C.prop("apc", 0, 0, PI), inf = many(C, 6, "nk");
      const board = (v) => folk.forEach((a, i) => { a.at(-9 + (i * 2.9) % 13, -52 - (i % 3) * 1.6, PI); a.go(1.2 + (i % 3) * 0.9, Z + 1.7, v + (i % 3) * 0.25); });
      /* once the talk begins the crowd keeps to the platform, clear of the lens */
      const back = (v) => folk.forEach((a, i) => { a.at(-11 + (i * 2.9) % 10, -60.6 - (i % 3) * 1.1, 1.4); a.go(4 + (i % 3) * 0.9, Z + 1.9, v + (i % 3) * 0.2); });
      let puff = 0; const steam = (dt) => { puff -= dt; if (puff < 0) { puff = 0.12; C.smoke(6 - Math.random() * 14, 0.7, Z + 1.7, 0.6, 0xe8ecee, 0.7); } };
      return Object.assign([
        { t: 5.4, fade: "in", card: 3.4,
          on() { show(set, folk, us, mom); board(1.7); kang.at(3.4, -61.6, PI); kang.pose("wave"); park.at(-1.6, -60.6, 2.6); me.at(5.6, -59, PI); kim.at(-3.4, -56.6, 0.1); kim.pose("sit"); mom.at(-7, -58, 1.4); C.sfx("whoosh"); },
          cam: [[7.4, 9.5, -46, 0, 1.4, -66, 46], [3.2, 4.2, -51.5, -1.2, 2.0, -66, 46]], ease: "out", step: (k, t, dt) => steam(dt), ev: [[1.2, () => C.sfx("bell")]] },
        { t: 4.4,
          on() { show(set, folk, kim, me); back(1.5); kim.at(-3.4, -56.6, 0.15); kim.pose("sit"); kim.gun(false); kim.head(0.34, 0); me.at(3.0, -60, PI); },
          cam: C.face(kim, 0.32, 2.3, { f: 36 }), hand: 0.01, step(k, t, dt) { steam(dt); kim.head(t < 0.9 ? 0.36 : 0.36 - 0.4 * sm(t, 0.9, 1.6), 0); },
          say: [[0.7, "kim", "서울을… 정말 내준 겁니까?", "Did we really… give up Seoul?", 4.3]] },
        { t: 5.8,
          on() { show(set, folk, kim, park); back(1.4); kim.head(-0.1, 0.55); park.at(-0.6, -58.4, -1.2); park.pose("hold"); park.go(-2.5, -57.0, 1.7); },
          cam: [[-3.7, 1.75, -53.6, -2.9, 1.42, -57, 38], [-3.3, 1.62, -54.1, -2.85, 1.4, -57, 37]], hand: 0.01,
          step(k, t, dt) { steam(dt); if (!park.to) { park.yaw = -0.55; park.head(0.1, -0.5); park.arm("R", t > 1.6 && t < 4.8 ? [-1.0, 0.2, 0.55] : null); } kim.head(-0.12 + 0.18 * sm(t, 4.3, 5), 0.55); },
          say: [[0.6, "park", "내준 게 아니라 잠깐 맡겨둔 거다. 이자까지 쳐서 돌려받을 거야.", "We didn't give it up. We lent it. We'll take it back with interest.", 5.7]] },
        { t: 5.4,
          on() { show(set, folk, kang, me); back(1.6); kang.at(-7.4, -59.4, 1.5); kang.pose("hold"); kang.go(2.6, -58.9, 1.75); me.at(5.2, -61, 2.4); },
          cam: (k) => [kang.x + 2.7, 1.62, -56.0, kang.x + 0.25, 1.55, -59.6, 40], hand: 0.022, step(k, t, dt) { steam(dt); kang.head(0, -0.35 * sm(t, 0.4, 1) + 0.8 * sm(t, 2.8, 3.4)); },
          say: [[0.3, "kang", "피난 열차가 아직 여기 있다. 떠날 때까지 적을 묶어둔다.", "The refugee train is still here. We pin the enemy until it leaves.", 5.2]] },
        { t: 4.0,
          on() { show(set, folk, kang, mom); back(1.4); kang.at(2.6, -58.9, -1.5); kang.pose("hold"); mom.at(-5.2, -57.6, 1.6); mom.go(1.35, -58.75, 4.0); },
          cam: C.over(kang, mom, 1, { f: 40, off: 1.45 }), hand: 0.02, step(k, t, dt) { steam(dt); if (!mom.to) { mom.yaw = 1.65; mom.arm("L", [-1.1 + Math.sin(t * 9) * 0.12, 0, 0.1]); mom.arm("R", [-1.2 + Math.sin(t * 8) * 0.12, 0, 0.1]); } },
          say: [[0.7, "civ", "군인 아저씨들, 우리 애가 아직 역 안에 있어요!", "Please, my child is still inside the station!", 3.9]] },
        { t: 4.8,
          on() { show(set, folk, kang, mom, me); mom.at(1.35, -58.75, 1.65); mom.arm("L", [-0.9, 0, 0.1]); mom.arm("R", [-0.9, 0, 0.1]); kang.at(2.6, -58.9, -1.5); me.at(4.3, -60.6, -0.6); me.pose("hold"); },
          cam: C.over(mom, kang, -1, { f: 40, off: 1.7 }), hand: 0.012, step(k, t, dt) { steam(dt); kang.head(t > 0.4 && t < 1.2 ? 0.12 : 0, t > 3 ? -0.9 * sm(t, 3, 3.5) : 0); if (t > 3.3 && !me.to && me.z > -61) me.go(-1.5, -64.2, 4.6); },
          say: [[0.3, "kang", "걱정 마십시오. 한 사람도 두고 가지 않습니다.", "Don't worry. We're not leaving anyone behind.", 4.6]] },
        { t: 4.8,
          on() { show(set, folk.slice(0, 5), mom, kid, me, kang); all(folk, (a, i) => { a.at(1.6 + (i % 3), Z + 1.9, PI); }); me.at(-8.2, -62.6, 1.3); me.pose("hold"); me.gun(false); me.go(-2.6, -60.4, 3.9); kid.at(-7.4, -62.2, 1.3); kid.go(0.75, -59.0, 3.7); mom.at(1.35, -58.75, -1.9); kang.at(3.6, -58.2, -1.4); },
          cam: (k) => { const x = Math.min(kid.x, 0.9); return [x + 0.7, 1.28, -55.0, x + 0.2, 1.1, kid.z, 42 - k * 4]; }, hand: 0.014, step(k, t, dt) { steam(dt); mom.p = t > 2.3 ? "carry" : "free"; if (t > 2.4) { mom.low = sm(t, 2.4, 2.8) * 0.9; mom.head(0.3, 0); } else { mom.arm("L", [-1.2, 0, 0.5]); mom.arm("R", [-1.2, 0, 0.5]); } if (!kid.to) kid.p = "carry"; if (!me.to) me.yaw = 1.1; },
          ev: [[3.2, () => C.sfx("bell")], [3.7, () => C.sfx("whoosh")]] },
        { t: 4.6,
          on() { show(bikes, rid, apc, inf); all(bikes, (g, i) => { g.position.set(-3.0 + i * 2.6, 0.3, -27 + (i % 2) * 3.4); C.go(g, 0, 0, -5.4 - i * 0.3); rid[i].ride(g, 0, 0.78, -0.25); rid[i].pose("drive"); rid[i].gun(false); }); apc.position.set(1.4, 0.3, -20); C.go(apc, 0, 0, -4.4); all(inf, (a, i) => { a.at(i % 2 ? 4.4 : -2.4, -23 + i * 1.5, PI); a.go(a.x, -70, 3.4); }); C.sfx("motor"); },
          cam: [[-0.6, 0.55, -52, 0.4, 1.5, -30, 40], [-0.9, 0.7, -54.5, 0.4, 1.5, -34, 42]], hand: 0.03, step(k, t, dt) { C.shake(0.03); if (Math.random() < dt * 10) C.dust(1.4, apc.position.z + 3); },
          say: [[0.3, "hq", "적 선두 엑스포로 진입. 지연전 개시하라.", "Enemy column entering Expo-ro. Begin the delaying action.", 4.4]] },
        { t: 5.0, fade: "out",
          on() { show(set, us); C.go(train, 2.6, 0, 0); all(us, (a, i) => { a.at(-3.6 + i * 2.3, -60.5 - (i % 2) * 1.0, 0); a.pose("hold"); a.gun(true); a.go(-3.3 + i * 2.1, -54.6 - (i % 2) * 0.7, 2.9); }); C.sfx("whoosh"); },
          cam: [[1.6, 0.85, -49.0, -0.2, 1.8, -62, 42], [4.6, 1.5, -51.4, -1.4, 1.5, -56, 42]], hand: 0.012, step(k, t, dt) { steam(dt); if (Math.random() < dt * 20) C.smoke(12 - Math.random() * 3, 4.8, Z, 1.1, 0x4a4a4c, 2.0); if (t > 2.3) { all(us, (a) => { if (a.p !== "aim" && !a.to) a.pose("hold"); }); aimAll(us, t, 2.5); } },
          ev: [[2.6, () => C.sfx("reload")], [3.6, () => { C.boom(-7, 1, -47, 1.8); C.shake(0.2); }]],
          say: [[0.3, "kang", "열차가 떠난다! 여기서 버틴다!", "The train is leaving! We hold here!", 3.6]] }
      ]);
    }
  };

  /* 1-3 대구: the river his grandfather held */
  S[8] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -56;
      const wall = [-5.2, -2.6, 0.2, 3.0, 5.6].map((x, i) => C.own(C.bags(x, Z, 2.6, i === 2 ? 2 : 3))), cr = [C.own(C.crate(-4.2, Z - 2.4, 0.3)), C.own(C.crate(4.6, Z - 2.2, -0.2)), C.own(C.crate(4.5, Z - 2.2, 0.1, 0.56))], jeep = C.prop("jeep", 7.6, -61, 0.25), set = wall.concat(cr, [jeep]);
      const men = many(C, 8, "rok"), sack = C.own(C.bags(0, 0, 0.62, 1)), hel = [C.prop("heli", 0, 0, PI), C.prop("heli", 0, 0, PI)]; all(hel, (g) => g.scale.setScalar(1.6));
      const dig = () => all(men, (a, i) => { a.at([-6.2, -5.0, -3.4, 4.2, 5.4, 6.6, -7.4, 7.2][i], Z - 0.95 - (i > 5 ? 3 : 0), i % 3 ? 0 : 0.5); a.pose(i > 5 ? "carry" : i % 2 ? "kneel" : "hold"); if (i > 5) { a.gun(false); a.go(i === 6 ? 5 : -5, Z - 3.8, 1.5); } });
      return [
        { t: 6.4, fade: "in", card: 3.3,
          on() { show(set, men, us); dig(); kang.at(1.8, Z - 1.6, 0); park.at(-0.4, Z - 0.9, 0); kim.at(0.8, Z - 0.9, 0); me.at(2.8, Z - 3.2, 0.2); },
          cam: [[-7, 15, -84, 0, 7, -20, 48], [-2.5, 5.2, -70.5, 0.6, 2.2, -40, 46]], ease: "out", ev: [[1.4, () => C.boom(-34, 6, 60, 2.6)], [3.6, () => C.boom(26, 5, 70, 2.4)]],
          say: [[3.0, "hq", "낙동강이 마지막 자연 방어선이다. 대구가 뚫리면 부산까지 막을 곳이 없다.", "The Nakdong is the last natural line. If Daegu falls, nothing stops them before Busan.", 6.4]] },
        { t: 5.2,
          on() { show(set, men, park, kim, sack); dig(); park.at(-1.9, Z - 2.6, 0.7); park.gun(false); park.pose("carry"); park.go(0.2, Z - 0.85, 1.5); kim.at(1.5, Z - 1.0, -0.6); kim.pose("kneel"); },
          cam: [[-0.7, 1.35, Z + 2.5, 0.4, 1.35, Z - 1, 38], [-0.35, 1.45, Z + 2.1, 0.35, 1.45, Z - 1, 36]], hand: 0.012,
          step(k, t) { const c = !park.to; if (!c) { sack.position.set(park.x + Math.sin(park.yaw) * 0.5, 1.02, park.z + Math.cos(park.yaw) * 0.5); } else { park.yaw = 0; const q = sm(t, 1.9, 2.3); sack.position.set(0.2, 1.02 - q * 0.18, Z + 0.02 - 0.3 * (1 - q)); if (t > 2.3) { park.p = "hold"; park.arm("R", t < 3.4 ? [-1.05 + 0.12 * Math.sin(t * 16), 0, 0.1] : null); } } },
          ev: [[2.3, () => C.sfx("hit")]],
          say: [[1.6, "park", "옛날에도 여기서 버텼다더라. 우리 할아버지 얘기다.", "They held here once before, you know. My grandfather did.", 5.1]] },
        { t: 3.6, on() { show(set, men, park, kim, sack); park.at(0.2, Z - 0.9, 0.5); park.pose("hold"); kim.at(1.6, Z - 1.0, -1.1); kim.pose("hold"); },
          cam: C.over(park, kim, -1, { f: 38 }), hand: 0.01, step(k, t) { kim.head(-0.08, 0.1); },
          say: [[0.3, "kim", "병장님 할아버님도 군인이셨습니까?", "Your grandfather was a soldier too, Sergeant?", 3.5]] },
        { t: 5.6, on() { show(set, men, park, kim, sack); park.at(0.2, Z - 0.9, 0.35); park.pose("hold"); park.gun(false); kim.at(1.6, Z - 1.1, -1.1); },
          cam: C.face(park, 0.35, 2.0, { f: 34, push: 0.24 }), hand: 0.008, step(k, t) { park.head(-0.06, 0.5 * (1 - sm(t, 1.8, 2.8)) - 0.1); },
          say: [[0.3, "park", "그래. 그 양반이 지킨 강이다. 손자가 내줄 순 없지.", "He was. He held this river. His grandson's not giving it away.", 5.5]] },
        { t: 4.2, on() { show(set, us, men, hel); dig(); kang.at(1.2, Z - 1.8, 0); kang.pose("hold"); park.at(-0.6, Z - 0.9, 0); park.gun(true); park.pose("hold"); kim.at(0.5, Z - 0.9, 0); kim.pose("hold"); me.at(2.4, Z - 0.9, 0); me.pose("hold"); all(hel, (g, i) => { g.position.set(-3 + i * 7, 16 + i * 2, 20 + i * 8); g.rotation.set(0.14, PI, 0); C.go(g, i ? -0.5 : 0.4, -0.9, -13); }); C.sfx("wail"); },
          cam: [[-1.5, 1.35, Z - 5.2, 0.6, 4.6, Z + 20, 44], [-0.8, 1.5, Z - 5.6, 0.6, 5.6, Z + 18, 44]], hand: 0.014, step(k, t) { us.forEach((a) => a.head(-0.32 * sm(t, 0.8, 1.4), 0)); kang.arm("R", t > 1.2 ? [-1.75, 0, 0.1] : null); },
          say: [[0.5, "kang", "적 헬기가 고가도로를 넘어온다. 하늘 잘 봐!", "Gunships over the flyover. Watch the sky!", 4.1]] },
        { t: 3.6, on() { show(set, us, men); me.at(3.6, Z - 3.4, -0.3); me.pose("hold"); me.go(2.2, Z - 1.0, 2.6); kang.at(0.9, Z - 1.6, 0.2); },
          cam: [[3.3, 1.62, Z + 2.2, 2.3, 1.66, Z - 1.2, 38], [3.0, 1.62, Z + 1.8, 2.15, 1.7, Z - 1, 36]], hand: 0.01, step(k, t) { if (!me.to) { me.yaw = 0; me.aim = sm(t, 2.2, 2.6); me.head(-0.2 * sm(t, 1.4, 2), 0); } },
          say: [[0.4, "me", "고가도로 쪽은 제가 맡겠습니다.", "I'll take the flyover.", 3.4]] },
        { t: 4.8, fade: "out",
          on() { show(set, us, men.slice(0, 6), hel); dig(); all(men, (a, i) => { if (i < 6) a.pose("aim"); }); all(us, (a, i) => { a.at(-1.6 + i * 1.25, Z - 1, 0); a.pose("aim"); }); all(hel, (g, i) => { g.position.set(-4.5 + i * 9, 8.4 + i * 1.4, -18 + i * 7); g.rotation.set(0.2, PI, 0); C.go(g, 0, 0.35, -13.5); }); C.sfx("wail"); },
          cam: [[-5.4, 1.15, Z - 4.4, 0.6, 4.0, Z + 12, 50], [-4.6, 1.2, Z - 5.0, 0.4, 5.4, Z + 8, 52]], hand: 0.02,
          step(k, t, dt) { if (t > 0.7) us.concat(men.slice(0, 6)).forEach((a) => { if (Math.random() < dt * 4.5) a.fire(); }); if (t > 1.4) { us.forEach((a) => a.head(0.1, 0)); } C.shake(t > 1.6 && t < 3.2 ? 0.05 : 0); if (Math.random() < dt * 7 && t > 1.6) C.dust((Math.random() - 0.5) * 12, Z - 1 - Math.random() * 4); },
          ev: [[1.5, () => { C.boom(-6.5, 1, Z + 6, 1.8); C.shake(0.3); }], [2.3, () => { C.boom(6.8, 1, Z + 3.5, 2); C.shake(0.34); }]] }
      ];
    }
  };

  /* 1-4 광주: rain, and the youngest goes first */
  S[9] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -58;
      const jeep = C.prop("jeep", 0.2, Z - 1.2, 0), map = C.card(0.95, 0.62, 0xe8dcb8, (g, w, h) => { g.fillStyle = "#e4d8b0"; g.fillRect(0, 0, w, h); g.strokeStyle = "#7a9a6a"; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 20 + i * 26); g.bezierCurveTo(70, i * 34, 160, 60 + i * 12, 256, 10 + i * 30); g.stroke(); } g.strokeStyle = "#c8321e"; g.lineWidth = 9; g.beginPath(); g.moveTo(30, 20); g.bezierCurveTo(20, 90, 60, 140, 150, 130); g.stroke(); }), men = many(C, 6, "rok");
      const civ = C.man("civ2", 0, 0, 0, { skin: "civ3" }), folk = many(C, 5, "civ"), cha = C.man("cha", 0, 0, PI), inf = many(C, 10, (i) => (i % 4 === 3 ? "nkt" : "nk")), apc = C.prop("apc", 0, 0, PI), lamp = [C.beam(-5, 7, -34, 12, 2.0), C.beam(6, 7, -30, 12, 2.0)];
      map.position.set(0.2, 1.5, Z + 0.95); map.rotation.set(-1.5, 0, PI);
      const boltT = (t, a) => { if (t > a && t < a + 0.06) C.flash(0.35, "#cfe0ff"); };
      return Object.assign([
        { t: 5.6, fade: "in", card: 3.3, on() { show(us, jeep, map, men); kang.at(0.2, Z + 2.3, PI); kang.pose("hold"); park.at(-1.3, Z + 1.3, 1.5); kim.at(1.75, Z + 1.3, -1.5); me.at(2.6, Z - 0.6, -0.8); all(men, (a, i) => a.at(i % 2 ? 7 : -7, -66 + i * 3.4, 0)); },
          cam: [[7, 14, -86, 0, 4, -30, 48], [3.2, 4.6, -66.5, 0.2, 1.4, -55, 44]], ease: "out", step: (k, t) => boltT(t, 1.7), ev: [[2.1, () => C.boom(-30, 5, 40, 2)]],
          say: [[2.8, "hq", "적 1개 대대가 호남으로 우회했다. 광주 시내 진입 중!", "An enemy battalion swung west. It's entering Gwangju!", 5.6]] },
        { t: 4.6, on() { show(us, jeep, map); kang.at(0.2, Z + 2.2, PI); kang.gun(false); kang.arm("R", [-0.95, 0, 0.1]); kang.arm("L", [-0.8, 0, 0.1]); kang.head(0.42, 0); park.at(-1.35, Z + 1.35, 1.45); kim.at(1.75, Z + 1.4, -1.45); park.head(0.35, 0); kim.head(0.35, 0); },
          cam: [[1.1, 2.75, Z - 1.5, 0.2, 1.62, Z + 1.7, 42], [0.7, 2.5, Z - 1.0, 0.2, 1.68, Z + 1.9, 40]], hand: 0.012, step(k, t) { kang.head(0.42 - 0.4 * sm(t, 2.4, 2.9), 0); kang.arm("R", [-0.95 + 0.1 * Math.sin(t * 3), 0.25 * Math.sin(t * 1.4), 0.1]); },
          say: [[0.3, "kang", "방어선을 옆으로 돌아왔다… 머리 쓰는 놈이 있군.", "They went around us… someone over there can think.", 4.5]] },
        { t: 5.4, on() { show(cha, inf, apc, lamp); cha.at(-0.4, -36, PI); cha.pose("proud"); cha.go(-0.4, -60, 1.35); apc.position.set(3.4, 0.3, -26); C.go(apc, 0, 0, -1.5); all(inf, (a, i) => { a.at(i % 2 ? -3.2 - (i % 3) * 0.7 : 1.6 - (i % 3) * 0.5, -32.6 + i * 1.2, PI); a.go(a.x, -70, 1.35); }); C.sfx("motor"); },
          cam: C.face(cha, 0.3, 2.3, { f: 38, push: 0.16 }), hand: 0.016, step(k, t) { lamp[0].rotation.set(0.4, 0, 0.35 * Math.sin(t)); lamp[1].rotation.set(0.3, 0, -0.3 * Math.sin(t * 0.8 + 1)); cha.head(0, 0.35 * Math.sin(t * 0.8)); boltT(t, 3.1); },
          say: [[0.4, "cha", "남쪽 군대는 정면만 보더군. 등 뒤가 텅 비었어.", "The southern army only ever looks ahead. Its back was wide open.", 5.3]] },
        { t: 4.2, on() { show(us, civ, folk, jeep); kang.at(0.6, Z + 2.4, 0.2); kang.gun(true); civ.at(-2.6, Z + 13, PI); civ.go(-0.4, Z + 4.7, 4.4); all(folk, (a, i) => { const x = [-7, -5, 5.2, 6.6, 8][i]; a.at(x, Z + 14 + i, PI); a.go(x, -80, 4 + i * 0.2); }); park.at(4.4, Z + 2.6, 0); kim.at(5.6, Z + 1.7, 0.1); me.at(7, Z, 0); },
          cam: C.over(kang, civ, 1, { f: 42 }), hand: 0.02, step(k, t) { if (!civ.to) { civ.yaw = PI - 0.4; civ.arm("R", t < 3.6 ? [-1.5, 0.6, 1.0] : null); } },
          say: [[0.9, "civ2", "광장 쪽에 아직 사람들이 남아 있어요!", "There are still people down by the square!", 4.1]] },
        { t: 5.2, on() { show(us, jeep, men); kang.at(0, Z + 4.2, PI); kang.pose("hold"); park.at(-1.5, Z + 2.0, 0); kim.at(-1.0, Z + 0.4, 0); me.at(3.4, Z + 0.6, 0); all(men, (a, i) => a.at(-4.4 + i * 1.75, Z - 0.4 - (i % 2), 0)); all(us, (a) => a.pose("hold")); },
          cam: C.face(kang, -0.4, 2.3, { f: 38 }), hand: 0.012, step(k, t) { const q = sm(t, 0.4, 0.8) * (1 - sm(t, 1.8, 2.2)); kang.arm("L", q > 0.02 ? [-1.5 * q, 0, 0.5 * q] : null); kang.head(0, 0.3 * Math.sin(t * 1.3)); boltT(t, 2.7); },
          say: [[0.3, "kang", "금남로를 따라 밀고 들어간다. 시민 오사는 절대 금지다.", "We push up Geumnam-ro. Not one civilian gets hit.", 5.1]] },
        { t: 4.6, on() { show(us, men, jeep); kim.at(0.2, Z + 1.6, 0); kim.go(0.2, Z + 3.1, 0.75); kang.at(3.0, Z + 3.4, -1.8); },
          cam: C.face(kim, 0.18, 2.1, { f: 36, push: 0.2 }), hand: 0.01, step(k, t) { kim.head(0.25 * (1 - sm(t, 0.6, 1.3)), 0); },
          say: [[1.0, "kim", "…이번엔 제가 앞장서겠습니다.", "…I'll take point this time.", 4.5]] },
        { t: 3.6, on() { show(us, men, jeep); park.at(-1.3, Z + 2.2, 0.75); kim.at(0.2, Z + 3.1, 0); },
          cam: C.face(park, -0.42, 2.5, { f: 42 }), hand: 0.01, step(k, t) { park.head(-0.05, 0); park.arm("R", t > 1.4 && t < 2.8 ? [-1.1, 0.2, 0.3] : null); if (t > 1.6) kim.jolt = Math.max(kim.jolt, t < 1.7 ? 0.3 : 0); },
          say: [[0.2, "park", "허, 우리 막내 많이 컸네.", "Well. Look who grew up.", 3.5]] },
        { t: 5.0, fade: "out", on() { show(us, men); kim.at(0, -61, 0); park.at(-1.7, -62.4, 0); me.at(1.7, -62.4, 0); kang.at(0.1, -63.8, 0); all(us, (a) => { a.pose("hold"); a.go(a.x, -30, 2.2); }); all(men, (a, i) => { a.at(i % 2 ? 5.4 : -5.4, -62 - i * 1.4, 0); a.go(a.x, -30, 2.2); }); C.sfx("reload"); },
          cam: (k) => [0.7 - k * 0.5, 0.95 + k * 0.35, kim.z + 4.6 - k * 1.4, 0, 1.45, kim.z - 0.6, 42], hand: 0.02, step(k, t, dt) { aimAll([kim, park, me, kang], t, 2.6); boltT(t, 1.4); boltT(t, 3.9); if (t > 3.6 && Math.random() < dt * 9) kim.fire(); }, ev: [[1.5, () => C.boom(18, 9, -100, 1)]],
          say: [[0.5, "me", "막내 뒤는 제가 봅니다. 갑시다!", "I've got his back. Let's go!", 3.2]] }
      ], { light: 1.3, lamp: 0.9 });
    }
  };

  /* 1-5 경주: one more photograph */
  S[10] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C), Z = -58;
      const obs = C.prop("observatory", 6.2, -47.5, 0, 0.62), photo = C.card(0.34, 0.26, 0xf4f0e4, (g, w, h) => { g.fillStyle = "#f6f2e6"; g.fillRect(0, 0, w, h); g.fillStyle = "#8ac0e8"; g.fillRect(16, 14, w - 32, h - 44); g.fillStyle = "#6a9a4a"; g.fillRect(16, h - 74, w - 32, 44); g.fillStyle = "#b8ab90"; g.beginPath(); g.moveTo(150, h - 60); g.lineTo(166, 60); g.lineTo(196, 60); g.lineTo(214, h - 60); g.fill(); g.fillStyle = "#2a3a6a"; g.fillRect(70, 90, 30, 62); g.fillStyle = "#f0c8a0"; g.fillRect(72, 66, 26, 26); g.fillStyle = "#222"; g.fillRect(70, 60, 30, 10); });
      const cha = C.man("cha", 0, 0, PI), gun = C.prop("art", 0, 0, PI, "spg"), inf = many(C, 5, "nk"), men = many(C, 4, "rok"), cam0 = C.crate(0.1, -51.6, 0), cam1 = C.crate(0.1, -51.6, 0.1, 0.56); C.own(cam0); C.own(cam1);
      return [
        { t: 5.6, fade: "in", card: 3.3, on() { show(us, obs, men); all(us, (a, i) => { a.at(-2.4 + i * 1.5, -66 - (i % 2) * 1.2, 0); a.pose("hold"); a.go(a.x, -54, 1.5); }); all(men, (a, i) => { a.at(i % 2 ? 6.6 : -6.6, -66 - i * 2, 0); a.go(a.x, -50, 1.5); }); },
          cam: [[8, 15, -88, -2, 5, -20, 48], [2.6, 3.4, -73, 0.8, 2.4, -44, 44]], ease: "out",
          say: [[2.7, "hq", "적이 동해안을 따라 경주까지 내려왔다.", "The enemy has come down the east coast as far as Gyeongju.", 5.5]] },
        { t: 5.8, on() { show(kim, obs, photo, park); park.at(-1.6, Z - 3.4, 0.4); park.go(0.7, Z - 0.3, 1.0); kim.at(2.2, Z, 0.55); kim.pose("hold"); kim.gun(false); kim.arm("R", [-1.25, 0.15, 0.05]); },
          cam: [[1.05, 2.0, Z - 1.5, 3.1, 1.7, Z + 3, 38], [1.35, 1.95, Z - 1.3, 4.3, 2.3, Z + 5, 40]], hand: 0.01,
          step(k, t) { const y = kim.m.rotation.y; photo.position.set(kim.x + Math.sin(y - 0.55) * 0.82, 1.72, kim.z + Math.cos(y - 0.55) * 0.82); photo.rotation.set(0, y + PI - 0.25, 0); kim.head(0.12 - 0.3 * sm(t, 2.6, 3.2), 0); },
          say: [[0.5, "kim", "수학여행 때 여기 와봤는데… 첨성대 앞에서 사진도 찍었습니다.", "I came here on a school trip… I've got a photo in front of the observatory.", 5.7]] },
        { t: 4.6, on() { show(kim, obs, photo, park); park.at(0.7, Z + 0.1, 2.2); park.pose("hold"); kim.at(2.3, Z, -2.2); kim.arm("R", [-0.8, 0, 0.1]); },
          cam: C.two(park, kim, 1, 3.1, { f: 38 }), hand: 0.01, step(k, t) { photo.position.set(1.75, 1.3, Z - 0.42); photo.rotation.set(0.35, 2.9, 0); park.head(t < 1.2 ? 0.2 : 0, 0); kim.head(0, 0.05); },
          say: [[0.3, "park", "그럼 이번엔 지켜낸 기념으로 한 장 더 찍자.", "Then let's take another one, the day we saved it.", 4.5]] },
        { t: 4.6, on() { show(us, obs, cam0, cam1); all(us, (a, i) => { a.at(1.2 + i * 0.98, -55.4 - (i % 2) * 0.35, PI); a.pose("hold"); a.gun(i !== 2); }); park.arm("L", [-0.6, 0, 1.1]); kim.pose("free"); me.at(5.1, -52.5, PI); me.go(4.15, -55.4, 3.2); },
          cam: [[2.9, 1.55, -59.7, 3.0, 1.75, -54, 42], [2.9, 1.55, -59.4, 3.0, 1.75, -54, 41]],
          step(k, t) { if (!me.to) me.yaw = PI; kim.arm("R", t > 1.6 ? [-2.5, 0, 0.35] : null); if (t > 2.7 && t < 2.76) C.flash(0.95); }, ev: [[1.5, () => C.sfx("ting")], [2.1, () => C.sfx("ting")], [2.7, () => C.sfx("reload")], [4.0, () => { C.boom(-24, 3, 10, 2); C.shake(0.16); all(us, (a) => a.flinch()); }]],
          say: [[0.5, "park", "자, 웃어!", "Smile, everybody!", 2.4]] },
        { t: 5.2, on() { show(cha, gun, inf); gun.position.set(2.6, 0.3, -26); cha.at(-0.5, -31, PI); cha.pose("proud"); all(inf, (a, i) => { a.at(-4.4 + i * 2.6, -23 + (i % 2) * 2, PI); }); C.sfx("motor"); },
          cam: C.face(cha, 0.42, 2.5, { f: 40, dx: -0.4 }), hand: 0.012, step(k, t) { cha.arm("R", t > 2.4 && t < 4.4 ? [-1.7 * sm(t, 2.4, 2.9), 0, 0.15] : [-0.2, 0, 0.1]); cha.head(-0.05, 0.25 * (1 - sm(t, 1.2, 2))); },
          say: [[0.3, "cha", "천 년 된 돌탑이라… 포탄 한 발이면 끝이다.", "A thousand-year-old tower… one shell and it's gravel.", 5.1]] },
        { t: 5.8, on() { show(us, obs, men); kang.at(3.4, -55.6, 0.1); kang.pose("hold"); park.at(1.6, -56.6, 0.3); park.pose("hold"); kim.at(4.9, -56.8, -0.2); kim.pose("hold"); all(us, (a) => a.gun(true)); me.at(0.2, -57.6, 0.3); all(men, (a, i) => a.at(-5 - (i % 2), -58 + i * 2, 0)); },
          cam: [[1.9, 1.25, -52.6, 3.5, 1.62, -55.6, 40], [2.3, 1.35, -53.1, 3.5, 1.64, -55.6, 37]], hand: 0.01, step(k, t) { kang.head(-0.12 * (1 - sm(t, 2.8, 3.4)), 0.6 * (1 - sm(t, 2.6, 3.3))); },
          say: [[0.3, "kang", "천 년을 버틴 탑이다. 하루쯤 더 못 버티겠나. 탑 근처 사격은 신중히.", "It's stood a thousand years. It can stand one more day. Careful with your fire near it.", 5.8]] },
        { t: 5.2, fade: "out", on() { show(us, obs, men); all(us, (a, i) => { a.at(-2.2 + i * 1.6, -59 - (i % 2), 0); a.pose("hold"); }); all(men, (a, i) => { a.at(i % 2 ? 6.4 : -5.4, -60 - i, 0); a.go(a.x, -40, 3.6); }); },
          cam: (k) => [-4.2 + k * 1.4, 1.35, Math.max(-53.6, kang.z + 3.4), 0.2, 1.6, kang.z - 1.0, 44], hand: 0.014, step(k, t) { if (t > 1.4 && !kim.to && kim.z < -58) { all(us, (a, i) => a.go(a.x + 0.4, -38, 3.1 + i * 0.1)); } kim.head(0, 0); },
          ev: [[1.0, () => C.sfx("reload")], [2.4, () => { C.boom(-6.6, 1, -46, 1.8); C.shake(0.26); }]],
          say: [[0.3, "me", "알겠습니다. 탑은 우리 등 뒤에 두죠.", "Copy. We keep the tower at our backs.", 3.4]] }
      ];
    }
  };

  /* 1-6 강릉: the harbour empties */
  S[21] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const truck = C.truck(-4.6, -64, 0.1), folk = many(C, 8, "civ"), gran = folk[0], kid = C.man("civ", 0, 0, 0, { s: 0.66, skin: "civ1", mute: 1 }), cr = [C.own(C.crate(6.6, -52, 0.2)), C.own(C.crate(7.6, -52.6, -0.4)), C.own(C.crate(7.0, -52.3, 0, 0.56)), C.own(C.crate(8.3, -51.6, 0.6))], pines = [[-7.6, -33, 6.6], [-6.4, -28, 7.4], [-8.4, -24, 6], [-3.8, -22, 7], [3.6, -21, 7.2], [6.6, -27, 6.4], [8, -33, 6.8]].map((q) => C.prop("pine", q[0], q[1], q[2], q[2]));
      const bikes = [0, 1, 2, 3].map(() => C.prop("moto", 0, 0, PI)), rid = bikes.map(() => C.man("nk", 0, 0, 0, { mute: 1 })), cha = C.man("cha", 0, 0, PI), jeep = C.prop("jeep", 0, 0, PI), inf = many(C, 4, "nk"), men = many(C, 4, "rok");
      const huddle = () => all(folk, (a, i) => { a.at(6.0 + (i % 4) * 0.85, -53.5 - ((i / 4) | 0) * 0.9, i % 2 ? 0.3 : -0.3); a.pose("hide"); a.low = 0.8; });
      return [
        { t: 6.4, fade: "in", card: 3.3, on() { show(us, folk, truck, men, cr); huddle(); kang.at(-1.5, -57, 0); park.at(0.4, -58, 0.4); kim.at(1.8, -56.4, 0.8); me.at(-0.4, -60, 0); all(men, (a, i) => a.at(-3 + i * 2, -51, 0)); },
          cam: [[22, 11, -78, 4, 2, -30, 48], [10.5, 5.2, -65, 2, 1.4, -48, 46]], ease: "out",
          say: [[2.6, "hq", "동해안을 따라 내려오는 적을 강릉 해변에서 막아라. 항구가 넘어가면 남쪽이 무너진다.", "Hold the east coast at Gangneung beach. If the harbour falls, the south falls with it.", 6.4]] },
        { t: 5.2, on() { show(cha, jeep, inf, pines, bikes, rid); jeep.position.set(2.6, 0.3, -31); cha.at(0.4, -33.5, PI); cha.pose("proud"); all(inf, (a, i) => a.at(-3.2 + i * 1.5, -29 + (i % 2), PI)); all(bikes, (g, i) => { g.position.set(-5.4 + i * 3.6, 0.3, -20 + (i % 2) * 2); rid[i].ride(g, 0, 0.78, -0.25); rid[i].pose("drive"); rid[i].gun(false); }); C.sfx("motor"); },
          cam: [[-1.6, 1.4, -38, 0.6, 1.72, -33, 38], [-1.0, 1.5, -37, 0.6, 1.72, -33, 36]], hand: 0.012, step(k, t) { cha.arm("R", t > 1.8 ? [-1.5 * sm(t, 1.8, 2.3), 0.9 * sm(t, 2.6, 3.4), 0.2] : null); if (t > 3.6) all(bikes, (g, i) => { if (!g.userData.mv) C.go(g, 0, 0, -9 - i * 0.6); }); },
          ev: [[3.6, () => C.sfx("motor")]],
          say: [[0.3, "cha", "오토바이 부대는 솔숲을 돌아라. 놈들을 바다로 몰아낸다.", "Bikes, go around through the pines. Drive them into the sea.", 5.1]] },
        { t: 2.2, on() { show(bikes, rid, pines); all(bikes, (g, i) => { g.position.set([-3.4, 2.6, -1.2, 4.6][i], 0.3, -34 + i * 2.6); C.go(g, i % 2 ? 0.3 : -0.3, 0, -10.5 - i * 0.5); }); C.sfx("motor"); },
          cam: [[0.6, 0.42, -52, 0.2, 1.3, -36, 44], [0.7, 0.5, -53, 0.4, 1.2, -44, 48]], hand: 0.03, step(k, t, dt) { C.shake(0.06); bikes.forEach((g) => { if (Math.random() < dt * 9) C.dust(g.position.x, g.position.z + 1.2); }); } },
        { t: 5.0, on() { show(us, folk, kid, cr, truck); huddle(); kid.at(7.2, -52.9, 0.2); kid.pose("hide"); park.at(3.4, -55.2, 1.2); park.pose("hold"); park.go(4.5, -54.4, 2.0); kang.at(2.2, -57.0, 0.9); },
          cam: [[3.0, 1.75, -57.6, 6.0, 1.45, -53.4, 42], [3.5, 1.65, -56.9, 6.0, 1.4, -53.4, 38]], hand: 0.012, step(k, t) { if (!park.to) { park.yaw = t > 1.3 ? -2.5 : 1.0; park.arm("L", t > 1.8 && t < 4 ? [-0.5, 0, 1.25] : null); } },
          say: [[0.4, "park", "방파제 뒤에 피난민이 있습니다. 먼저 빼내야 합니다.", "Civilians behind the breakwater. We pull them out first.", 4.9]] },
        { t: 5.4, on() { show(us, folk, kid, truck, cr, men); kim.at(4.6, -54.4, -1.9); kim.gun(false); kim.go(-1.6, -59.6, 1.6); kid.at(5.3, -53.9, -1.9); kid.pose("free"); kid.go(-1.0, -59.2, 1.6); all(folk, (a, i) => { a.pose("free"); a.at(5.4 + i * 0.8, -53.6 + (i % 2) * 0.8, -1.9); a.go(-2.2 + (i % 3) * 0.7, -60.0, 1.6 + (i % 3) * 0.1); }); park.at(1.0, -52.4, 0.2); park.pose("wave"); me.at(-0.8, -51.4, 0); me.pose("aim"); kang.at(-2.4, -57.6, 1.2); kang.pose("wave"); },
          cam: (k) => [kim.x - 0.7, 1.55, kim.z - 3.5, kim.x + 0.8, 1.15, kim.z + 0.4, 44], hand: 0.022, step(k, t, dt) { kim.arm("L", [-0.3, 0, 0.5]); if (Math.random() < dt * 3) me.fire(); }, ev: [[2.2, () => { C.boom(14, 1, -44, 1.6); C.shake(0.16); all(folk, (a) => a.flinch()); }]] },
        { t: 4.8, on() { show(kim, truck, kang, men); kim.at(4.4, -58.2, -0.9); kim.pose("hold"); kim.gun(true); kang.at(1.4, -61, 0); },
          cam: C.face(kim, -0.35, 2.1, { f: 36, push: 0.18 }), hand: 0.01, step(k, t) { kim.head(-0.06, 0.4 * (1 - sm(t, 1.2, 2.0))); },
          say: [[0.4, "kim", "바닷바람이 짠데도… 이 항구는 지켜야 해요.", "The sea wind stings… but this harbour has to hold.", 4.7]] },
        { t: 4.4, on() { show(us, truck, folk, men); all(folk, (a, i) => { a.ride(truck, -0.6 + (i % 3) * 0.6, 1.75, -1.2 - ((i / 3) | 0) * 0.8); a.pose("sit"); a.turn = PI; }); C.go(truck, 0, 0, -3.0); truck.rotation.y = PI; truck.position.set(-4.6, 0.3, -64); kang.at(-1.6, -59.2, PI); kang.pose("wave"); me.at(0.4, -58, 0.2); me.pose("hold"); park.at(1.6, -59.4, 0); park.pose("hold"); },
          cam: [[-0.7, 1.55, -55.2, -2.4, 1.6, -62, 44], [-0.3, 1.6, -55.5, -1.4, 1.6, -61, 42]], hand: 0.012, step(k, t, dt) { if (t > 2.1 && kang.p === "wave") { kang.pose("hold"); kang.yaw = 0.2; } if (Math.random() < dt * 8) C.dust(truck.position.x, truck.position.z + 2.4); },
          say: [[1.6, "me", "다 빠져나갈 때까지 제가 막겠습니다.", "I'll hold them until everyone's out.", 4.3]] },
        { t: 4.4, fade: "out", on() { show(us, men, bikes, rid, cr); all(us, (a, i) => { a.at(-2.6 + i * 1.7, -56.6 - (i % 2) * 0.5, 0); a.pose("hold"); a.gun(true); }); all(men, (a, i) => { a.at(i < 2 ? -6.4 + i * 1.6 : 4 + (i - 2) * 1.7, -57.2, 0); a.pose("kneel"); }); all(bikes, (g, i) => { g.position.set(-6 + i * 4, 0.3, -14 + i); C.go(g, 0, 0, -7); }); C.sfx("reload"); },
          cam: [[-5.4, 1.45, -53.8, 1.2, 1.4, -57, 40], [-4.7, 1.4, -54.0, 1.2, 1.4, -57, 40]], hand: 0.012, step(k, t, dt) { aimAll(us, t, 0.8); all(men, (a) => { a.aim = sm(t, 1, 1.3); }); if (t > 2.2) us.concat(men).forEach((a) => { if (Math.random() < dt * 5) a.fire(); }); }, ev: [[3.0, () => { C.boom(-4, 1, -46, 1.8); C.shake(0.24); }]],
          say: [[0.4, "kang", "온다. 해변에서 끝낸다!", "Here they come. It ends on this beach!", 2.4]] }
      ];
    }
  };

  /* 1-7 울산 · 포항: across the yard, one at a time */
  S[17] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const L = [C.prop("car", -7.6, -58, 0.0, "box", "rok"), C.prop("car", 6.8, -55, 0, "box", "rok")], cr = [C.own(C.crate(-4.9, -53.4, 0.2)), C.own(C.crate(-5.0, -53.4, 0, 0.56)), C.own(C.crate(4.4, -50.2, -0.3)), C.own(C.crate(4.5, -50.2, 0.2, 0.56))], beam = C.beam(-1, 11, -34, 26, 2.8), army = C.prop("army", 0, 0, PI), nk = many(C, 5, "nk"), men = many(C, 3, "rok");
      const set = L.concat(cr);
      return Object.assign([
        { t: 6.6, fade: "in", card: 3.3, on() { show(set, us); kang.at(-5.2, -57.2, 0.4); park.at(-5.2, -55.6, 0.6); kim.at(-5.4, -58.8, 0.3); me.at(-5.0, -60.4, 0.2); all(us, (a) => a.pose("kneel")); },
          cam: [[-6, 15, -88, -14, 8, -10, 50], [-1.2, 5.4, -68, -6, 2.2, -40, 46]], ease: "out", step(k, t, dt) { if (Math.random() < dt * 6) C.smoke(-27, 16, 6, 2, 0xff9a4a, 2.4); },
          say: [[2.8, "hq", "적이 울산·포항 공업지대로 내려온다. 제철소를 넘겨주지 마라.", "The enemy is coming down on Ulsan and Pohang. Do not give up the mills.", 6.5]] },
        { t: 4.8, on() { show(set, us); kim.at(-4.7, -57.6, 0.5); kim.pose("kneel"); kang.at(-5.4, -59.4, 0.3); park.at(-5.0, -55.2, 0.3); all([kang, park], (a) => a.pose("kneel")); },
          cam: C.face(kim, 0.3, 2.0, { f: 36, push: 0.16 }), hand: 0.01, step(k, t) { kim.head(-0.3 * sm(t, 0.2, 1), 0.25 * Math.sin(t * 0.8)); },
          say: [[0.5, "kim", "용광로 불빛에… 밤인데도 하늘이 훤하네요.", "The furnaces… it's night and the sky is still bright.", 4.7]] },
        { t: 5.2, on() { show(set, us); park.at(-4.6, -54.6, 2.5); park.pose("kneel"); kim.at(-4.9, -56.6, 0.4); kang.at(-3.7, -56.9, -0.1); kang.pose("kneel"); },
          cam: C.over(kang, park, 1, { f: 40 }), hand: 0.012, step(k, t) { park.arm("R", t > 0.8 && t < 2.2 ? [-1.3, -0.7, 0.9] : t > 2.8 && t < 4.2 ? [-1.6 + 0.2 * Math.sin(t * 7), 0, 0.15] : null); },
          say: [[0.3, "park", "크레인 밑으로 붙는다. 컨테이너 사이는 한 명씩 간다.", "We hug the cranes. Through the containers, one at a time.", 5.1]] },
        { t: 5.6, on() { show(set, us, beam); park.at(3.7, -52.4, -0.4); park.pose("kneel"); kang.at(-4.6, -55.2, 1.3); kang.pose("hold"); kim.at(-5.0, -56.4, 1.2); kim.pose("kneel"); me.at(-5.2, -57.8, 1.0); me.pose("kneel"); },
          cam: (k, t) => { const q = sm(t, 2.6, 3.3), x = kang.x * (1 - q) + kim.x * q; return [x * 0.35 - 0.4, 1.0, -61.4 + k * 0.4, x * 0.72, 1.6, -52, 46]; }, hand: 0.014, step(k, t) { const s = Math.sin(t * 1.25 + 0.2); beam.rotation.set(0.62, 0, s * 0.5); if (t > 0.7 && kang.x < -4 && !kang.to) kang.go(3.2, -53.6, 4.6); if (!kang.to && kang.x > 3) kang.p === "kneel" || kang.pose("kneel"); if (t > 3.5 && kim.x < -4.5 && !kim.to) { kim.pose("hold"); kim.go(3.6, -54.8, 4.6); } },
          ev: [[0.7, () => C.sfx("whoosh")], [3.5, () => C.sfx("whoosh")]] },
        { t: 4.4, on() { show(set, army, nk, beam, kim); kim.at(3.9, -54.8, 0.2); kim.pose("kneel"); kim.tremble = 0.8; army.position.set(-0.6, 0.3, -30); C.go(army, 0, 0, -4.2); all(nk, (a, i) => { a.at(i % 2 ? 1.6 : -2.8, -33 + i * 1.6, PI); a.go(a.x, -80, 2.2); }); beam.rotation.set(0.3, 0, 0.1); C.sfx("motor"); },
          cam: [[5.3, 1.3, -57.2, 1.4, 1.35, -48, 42], [5.1, 1.25, -56.9, 0.8, 1.35, -49, 40]], hand: 0.012, step(k, t) { C.shake(0.02); kim.head(0.1, -0.5); } },
        { t: 5.2, on() { show(set, us); kang.at(3.0, -54.2, -0.5); kang.pose("kneel"); kim.at(4.0, -55.4, -0.7); kim.pose("kneel"); me.at(2.0, -55.8, 0.2); me.pose("kneel"); park.at(3.9, -52.6, PI); },
          cam: C.face(kang, 0.35, 2.1, { f: 36 }), hand: 0.01, step(k, t) { kang.head(-0.15 + 0.15 * sm(t, 2.3, 2.8), 0.4 * (1 - sm(t, 2.2, 2.8))); },
          say: [[0.3, "kang", "저 불을 지키려고 여기까지 왔다. 한 발짝도 내주지 않는다.", "We came this far to keep that fire. We don't give up one step.", 5.1]] },
        { t: 3.6, on() { show(set, us); me.at(2.0, -55.8, 0.1); me.pose("kneel"); kang.at(3.2, -55.4, -0.9); },
          cam: C.face(me, 0.5, 2.2, { f: 38 }), hand: 0.01, step(k, t) { if (t > 1.6 && me.p === "kneel") { me.pose("hold"); } me.head(0, t < 1.5 ? 0.7 : 0); },
          say: [[0.3, "me", "제가 먼저 건너겠습니다.", "I'll cross first.", 3.3]] },
        { t: 4.6, fade: "out", on() { show(set, us, nk, beam); me.at(2.2, -57, 0); me.pose("hold"); me.go(0.2, -44, 4.4); park.at(3.9, -52.6, 0); park.pose("aim"); kang.at(3.0, -54.6, 0); kang.pose("aim"); kim.at(4.4, -54.2, 0); kim.pose("aim"); all(nk, (a, i) => { a.at(-4 + i * 2, -31 + (i % 2) * 2, PI); a.pose("hold"); }); },
          cam: (k) => [me.x + 1.0, 1.7, me.z - 3.6, me.x - 0.3, 1.5, me.z + 6, 46], hand: 0.03, step(k, t, dt) { beam.rotation.set(0.5 - 0.35 * sm(t, 1.0, 1.5), 0, 0.3 * (1 - sm(t, 0.8, 1.4))); if (t > 1.9) [park, kang, kim].concat(nk).forEach((a) => { if (a.p !== "aim") { a.pose("aim"); } if (Math.random() < dt * 5) a.fire(); }); },
          ev: [[1.5, () => C.sfx("siren")], [2.6, () => { C.boom(-5, 1, -40, 1.8); C.shake(0.26); }]],
          say: [[1.5, "kang", "들켰다! 엄호해!", "They've seen us! Cover him!", 3.6]] }
      ], { light: 1.5, lamp: 1.5 });
    }
  };

  /* 1-8 부산: nowhere left but the sea */
  S[11] = {
    build(C) {
      const { kang, park, kim, me } = crew(C), us = [kang, park, kim, me], show = only(C);
      const men = many(C, 12, "rok"), tr = [C.truck(-5.2, -66, 0), C.truck(-5.2, -75, 0)], jeep = C.prop("jeep", 2.6, -66, 0.1), fl = C.prop("flag", -7.4, -52, 0, "kr", 2.7, 1.8), bags = [-6, -3.2, -0.4, 2.4, 5.2].map((x) => C.own(C.bags(x, -48, 2.8, 3))), order = C.card(0.4, 0.3, 0xf2ecd8, (g, w, h) => { g.fillStyle = "#f2ecd8"; g.fillRect(0, 0, w, h); g.fillStyle = "#b8281e"; g.fillRect(20, 16, 90, 26); g.fillStyle = "#333"; for (let i = 0; i < 6; i++) g.fillRect(20, 62 + i * 20, 190 - (i % 3) * 30, 6); }), set = tr.concat([jeep, fl], bags);
      fl.position.y = 2.7; const sea = (a) => { a.yaw = 1.35; };
      return Object.assign([
        { t: 5.8, fade: "in", card: 3.3, on() { show(set, men, us); C.go(tr[0], 0, 0, 1.6); C.go(tr[1], 0, 0, 1.6); all(men, (a, i) => { a.at(1.2 + (i % 3) * 1.3, -76 + ((i / 3) | 0) * 2.2, 0); a.go(a.x, -40, 1.6); }); kim.at(8.4, -57, 1.35); kang.at(-2, -55, 0); park.at(-0.6, -56, 0); me.at(0.8, -55, 0); },
          cam: [[13, 13, -90, 6, 4, -20, 48], [6.6, 4.8, -76, 1.2, 1.8, -50, 46]], ease: "out", ev: [[1.6, () => C.boom(-30, 6, 60, 2)], [3.4, () => C.boom(-14, 6, 80, 2.4)]],
          say: [[2.7, "hq", "전 부대, 부산 외곽 최후 방어선으로 집결하라.", "All units, fall back to the final perimeter outside Busan.", 5.7]] },
        { t: 4.8, on() { show(set, kim, kang); kim.at(8.6, -57, 1.45); kim.pose("hold"); kim.gun(false); kang.at(3.4, -60, 1.1); kang.pose("hold"); },
          cam: [[5.7, 1.72, -58.6, 11, 1.75, -55.4, 42], [6.3, 1.74, -58.3, 11, 1.85, -55.4, 38]], hand: 0.01, step(k, t) { kim.head(0.05, 0.35 * sm(t, 2.4, 3.2)); if (t > 2.8 && !kang.to && kang.x < 4) kang.go(7.5, -58.0, 1.8); },
          say: [[0.6, "kim", "이제 바다 말고는 물러날 데가 없네요.", "There's nowhere left to go but the sea.", 4.6]] },
        { t: 5.4, on() { show(set, kim, kang); kim.at(8.6, -57, 1.2); kang.at(8.0, -58.3, 1.0); kang.pose("hold"); },
          cam: [[10.9, 1.6, -59.5, 8.2, 1.6, -57.8, 42], [10.5, 1.6, -59.3, 8.15, 1.62, -57.9, 38]], hand: 0.01, step(k, t) { kang.head(0, 0.4 - 0.55 * sm(t, 1.9, 2.5)); kim.head(0, 0.55 * sm(t, 0.5, 1.1)); kang.arm("L", t > 3 && t < 4.8 ? [-0.9, 0.2, 0.75] : null); },
          say: [[0.4, "kang", "그래서 여기서 끝낸다. 물러서는 건 오늘까지다.", "Which is why it ends here. Today is the last day we retreat.", 5.3]] },
        { t: 5.8, on() { show(set, us, order, men.slice(0, 4)); jeep.position.set(2.6, 0.3, -63.6); kang.at(0.4, -58.4, 0); kang.pose("hold"); kang.gun(false); kang.arm("R", [-1.0, 0.2, 0]); kang.arm("L", [-1.0, -0.2, 0]); park.at(-1.3, -56.6, 2.4); kim.at(1.5, -56.2, -2.5); me.at(0.1, -55.4, PI); all([park, kim, me], (a) => { a.pose("hold"); a.gun(true); }); all(men, (a, i) => a.at(-4 + i * 2.6, -61.5, 0)); },
          cam: C.over(me, kang, 1, { f: 40 }), hand: 0.012, step(k, t) { order.position.set(0.4, 1.34, -57.72); order.rotation.set(-0.7, PI, 0); kang.head(t < 3.2 ? 0.34 : 0.34 * (1 - sm(t, 3.2, 3.7)), 0); },
          say: [[0.3, "kang", "그리고… 본부에서 반격 작전이 내려왔다. 목표는 인천이다.", "And… HQ has sent down a counter-offensive. The target is Incheon.", 5.7]] },
        { t: 4.2, on() { show(set, us, order, men.slice(0, 4)); },
          cam: C.face(park, 0.25, 1.9, { f: 36 }), hand: 0.012, step(k, t) { park.head(-0.22 * sm(t, 0.7, 1.0) * (1 - sm(t, 2.0, 2.4)), t > 2.4 ? -0.5 : 0); if (t > 0.8 && t < 2.0) park.jolt = 0.12 + 0.12 * Math.sin(t * 22); },
          say: [[0.3, "park", "인천? 하하, 드디어 우리 차례군.", "Incheon? Ha. Finally, our turn.", 4.1]] },
        { t: 5.2, on() { show(set, us, men); all(men, (a, i) => { a.at(-7 + (i % 6) * 2.7, -56 - ((i / 6) | 0) * 1.6, 0); a.go(-6.4 + (i % 6) * 2.5, -49.1 - ((i / 6) | 0) * 1.3, 2.6); }); kang.at(-0.4, -58, 0); kang.go(-0.4, -50.6, 2.0); park.at(-1.8, -59, 0); park.go(-1.8, -49.2, 2.2); kim.at(1.0, -59, 0); kim.go(0.9, -49.2, 2.2); me.at(2.2, -60, 0); me.go(2.2, -49.2, 2.2); },
          cam: [[-6.8, 1.0, -44.6, -1.0, 1.6, -52, 46], [-4.6, 2.2, -43.8, -0.6, 1.4, -51, 46]], hand: 0.012, step(k, t) { all(men, (a, i) => { if (!a.to && a.p !== "kneel" && i < 6) a.pose("kneel"); }); }, ev: [[1.2, () => C.boom(-20, 5, -110, 1.4)], [2.4, () => C.sfx("whoosh")]],
          say: [[0.4, "hq", "작전 개시까지 부산을 지켜라. 반드시.", "Hold Busan until the operation begins. Whatever it takes.", 5.0]] },
        { t: 4.6, fade: "out", on() { show(set, us, men); all(men, (a, i) => { a.stop(); a.at(-6.4 + (i % 6) * 2.5, -49.1 - ((i / 6) | 0) * 1.3, 0); a.pose(i < 6 ? "kneel" : "hold"); }); [park, kim, me].forEach((a, i) => { a.stop(); a.at([-1.8, 0.9, 2.2][i], -49.2, 0); a.pose("hold"); }); kang.stop(); kang.at(-0.4, -50.4, 0); C.sfx("reload"); },
          cam: [[4.8, 1.55, -45.9, -1.0, 1.5, -49.6, 42], [3.7, 1.5, -46.1, -1.0, 1.55, -49.6, 40]], hand: 0.012, step(k, t, dt) { aimAll(us.concat(men), t, 1.0); if (t > 2.6) us.concat(men).forEach((a) => { if (Math.random() < dt * 4) a.fire(); }); if (t > 0.5 && t < 0.56) C.flash(0.25, "#ffd8a0"); }, ev: [[0.5, () => C.boom(-22, 4, 20, 2.4)], [2.8, () => { C.boom(4, 1, -40, 1.8); C.shake(0.26); }]],
          say: [[0.4, "me", "부산은 안 뚫립니다. 여기서 되돌려 주죠.", "Busan won't break. This is where we turn it around.", 3.8]] }
      ], { light: 1.45, lamp: 1.3 });
    }
  };

  window.MGCine = S;
})();
