#!/usr/bin/env python3
"""(v151) 모델 파일 줄이기. 그림은 다시 압축하지 않아요(픽셀 그대로).
 - bldg_*.glb: 여덟 파일이 똑같이 품고 있던 1024 트림시트를 models/ext/bldg_trim.webp 한 장으로 빼고,
   그 재질에는 extras.trim=1 을 남겨요. rail.js bldgTrim() 이 공용 텍스처를 입혀요.
 - tower_mint_*.glb: 좌표를 int16, 법선을 int8, UV 를 uint16 으로(KHR_mesh_quantization). rail.js 가 glbDequant() 로 다시 float 로 풀어요.
 이미 줄인 파일은 건드리지 않아요. 사용: python3 tools/slim-glb.py (shoot-right-now 폴더에서)"""
import json, struct, glob, hashlib, array, os, sys
D = "models/ext/"
def rd(p):
    b = open(p, "rb").read(); n = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n]); return j, b[20 + n + 8:]
def view(j, bn, i):
    v = j["bufferViews"][i]; o = v.get("byteOffset", 0); return bn[o:o + v["byteLength"]]
def wr(p, j, views):
    out = bytearray()
    for v, d in zip(j["bufferViews"], views):
        while len(out) % 4: out.append(0)
        v["byteOffset"] = len(out); v["byteLength"] = len(d); out += d
    while len(out) % 4: out.append(0)
    j["buffers"] = [{"byteLength": len(out)}]
    s = json.dumps(j, separators=(",", ":"), ensure_ascii=False).encode()
    s += b" " * (-len(s) % 4)
    open(p, "wb").write(struct.pack("<4sII", b"glTF", 2, 12 + 8 + len(s) + 8 + len(out)) + struct.pack("<I4s", len(s), b"JSON") + s + struct.pack("<I4s", len(out), b"BIN\0") + out)
def drop_view(j, views, k):
    del views[k]; del j["bufferViews"][k]
    f = lambda o: o.__setitem__("bufferView", o["bufferView"] - 1) if o.get("bufferView", -1) > k else None
    for a in j.get("accessors", []): f(a)
    for a in j.get("images", []): f(a)
trim = None
for p in sorted(glob.glob(D + "bldg_*.glb")):
    j, bn = rd(p); views = [view(j, bn, i) for i in range(len(j["bufferViews"]))]
    hit = [i for i, im in enumerate(j.get("images", [])) if "bufferView" in im and len(views[im["bufferView"]]) == 186812]
    if not hit: continue
    assert len(hit) == 1
    i = hit[0]; d = views[j["images"][i]["bufferView"]]
    if trim is None: trim = d; open(D + "bldg_trim.webp", "wb").write(d)
    assert d == trim, p
    src = lambda t: t.get("extensions", {}).get("EXT_texture_webp", {}).get("source", t.get("source"))
    tx = [k for k, t in enumerate(j["textures"]) if src(t) == i]; assert len(tx) == 1
    k = tx[0]; n = 0
    for m in j["materials"]:
        pb = m.get("pbrMetallicRoughness", {}); bt = pb.get("baseColorTexture")
        if bt and bt["index"] == k:
            assert not bt.get("texCoord") and not bt.get("extensions"), p
            del pb["baseColorTexture"]; m.setdefault("extras", {})["trim"] = 1; n += 1
        elif bt and bt["index"] > k: bt["index"] -= 1
    del j["textures"][k]
    bv = j["images"][i]["bufferView"]; del j["images"][i]
    for t in j["textures"]:
        e = t.get("extensions", {}).get("EXT_texture_webp")
        if e and e["source"] > i: e["source"] -= 1
        if t.get("source", -1) > i: t["source"] -= 1
    left = json.dumps(j["materials"])
    assert left.count('Texture"') == sum(1 for m in j["materials"] if "baseColorTexture" in m.get("pbrMetallicRoughness", {})), p
    drop_view(j, views, bv)
    if not j["textures"]:
        for key in ("textures", "images", "samplers"): j.pop(key, None)
        j["extensionsUsed"] = [e for e in j["extensionsUsed"] if e != "EXT_texture_webp"]
        if "extensionsRequired" in j: j["extensionsRequired"] = [e for e in j["extensionsRequired"] if e != "EXT_texture_webp"]
        if not j.get("extensionsRequired", 1): j.pop("extensionsRequired")
    a = os.path.getsize(p); wr(p, j, views); print(p, a, "->", os.path.getsize(p), "materials", n)
for p in sorted(glob.glob(D + "tower_mint_*.glb")):
    j, bn = rd(p)
    if "KHR_mesh_quantization" in j.get("extensionsUsed", []): continue
    views = [view(j, bn, i) for i in range(len(j["bufferViews"]))]
    assert len(j["meshes"]) == 1 and len(j["meshes"][0]["primitives"]) == 1
    pr = j["meshes"][0]["primitives"][0]; A = pr["attributes"]
    old = {j["accessors"][A[nm]]["bufferView"] for nm in A}
    def fl(i):
        a = j["accessors"][i]; assert a["componentType"] == 5126
        w = 3 if a["type"] == "VEC3" else 2; d = views[a["bufferView"]]; st = j["bufferViews"][a["bufferView"]].get("byteStride", w * 4); o = a.pop("byteOffset", 0)
        x = array.array("f")
        for k in range(a["count"]): x.extend(struct.unpack_from("<%df" % w, d, o + k * st))
        j["bufferViews"].append({"buffer": 0, "target": 34962}); views.append(b""); a["bufferView"] = len(views) - 1
        return x, a
    pos, pa = fl(A["POSITION"]); lo, hi = pa["min"], pa["max"]
    c = [(l + h) / 2 for l, h in zip(lo, hi)]; s = max(h - l for l, h in zip(lo, hi)) / 2 / 32767
    q = array.array("h"); ax = [[], [], []]
    for i in range(0, len(pos), 3):
        v = [max(-32767, min(32767, round((pos[i + k] - c[k]) / s))) for k in range(3)]; q.extend(v + [0])
        for k in range(3): ax[k].append(v[k])
    views[pa["bufferView"]] = q.tobytes(); j["bufferViews"][pa["bufferView"]]["byteStride"] = 8
    pa.update(componentType=5122, min=[min(a) for a in ax], max=[max(a) for a in ax])
    nor, na = fl(A["NORMAL"]); q = array.array("b")
    for i in range(0, len(nor), 3): q.extend([max(-127, min(127, round(nor[i + k] * 127))) for k in range(3)] + [0])
    views[na["bufferView"]] = q.tobytes(); j["bufferViews"][na["bufferView"]]["byteStride"] = 4
    na.update(componentType=5120, normalized=True); na.pop("min", None); na.pop("max", None)
    uv, ua = fl(A["TEXCOORD_0"])
    if min(uv) >= 0 and max(uv) <= 1:
        q = array.array("H", [round(x * 65535) for x in uv]); views[ua["bufferView"]] = q.tobytes(); j["bufferViews"][ua["bufferView"]].pop("byteStride", None)
        ua.update(componentType=5123, normalized=True); ua.pop("min", None); ua.pop("max", None)
    ia = j["accessors"][pr["indices"]]
    if ia["count"] and ia["componentType"] == 5125 and pa["count"] < 65535:
        x = array.array("I"); x.frombytes(views[ia["bufferView"]]); views[ia["bufferView"]] = array.array("H", x).tobytes(); ia["componentType"] = 5123
    # the mesh node takes the scale and centre back
    ns = [n for n in j["nodes"] if "mesh" in n]; assert len(ns) == 1
    n = ns[0]; m = n.pop("mesh"); j["nodes"].append({"mesh": m, "translation": c, "scale": [s, s, s], "name": n.get("name", "tower") + "_q"}); n.setdefault("children", []).append(len(j["nodes"]) - 1)
    j["extensionsUsed"] = j.get("extensionsUsed", []) + ["KHR_mesh_quantization"]; j["extensionsRequired"] = j.get("extensionsRequired", []) + ["KHR_mesh_quantization"]
    for k in sorted(old, reverse=True): drop_view(j, views, k)
    a = os.path.getsize(p); wr(p, j, views); print(p, a, "->", os.path.getsize(p), "uv", min(uv), max(uv), "step", s)
