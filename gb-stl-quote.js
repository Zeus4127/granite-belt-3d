/* Granite Belt 3D — Self-Contained Client-Side .STL Instant Quote & 3D Preview Tool
   - Binary & ASCII STL parser (100% browser-side, zero external CDN dependencies)
   - Exact bounding box (mm), signed-tetrahedron mesh volume (cubic cm), surface area (sq cm)
   - Bambu Lab X2D (up to 25.5 cm / 255 mm single-piece limit) build-plate fit verification
   - Authentic GB3D pricing formula ($15 set-up + plastic/100g + $4/hr printing)
   - Interactive Bambu Filament Swatch Picker updating live 3D preview finish & colour
   - Procedural real binary STL sample models ("Try sample model" in 1 click) */
(function () {
  "use strict";

  var P = window.GB_PRICING || {};
  var BED_MM = P.BED_MM || 255;
  var MAX_HEIGHT_MM = P.BED_MM || 255; // 25.5 cm max single-piece size
  var SETUP_AUD = P.SETUP_AUD || 15;
  var RATE_PER_HR = P.RATE_PER_HR || 4;

  function pRate(key) {
    var m = P.getPlastic ? P.getPlastic(key) : null;
    return (m && m.confirmed && m.rate100 != null) ? m.rate100 : null;
  }

  // Single source of truth from window.GB_PRICING (unconfirmed plastics -> Price on request, never $0)
  var MATERIALS = {
    pla:   { name: "PLA",                       short: "PLA · $" + (pRate("pla") || 9) + "/100 g",             rate100: pRate("pla") || 9,   askUs: false, density: 1.24, gPerHr: 19, where: "Indoors · gifts, signs & models (to 55°C)",          formVal: "PLA" },
    silk:  { name: "PLA Silk",                  short: "PLA Silk · $" + (pRate("silk") || 14) + "/100 g",      rate100: pRate("silk") || 14, askUs: false, density: 1.24, gPerHr: 16, where: "Indoors · decorative silk sheen (to 55°C)",          formVal: "PLA Silk or Marble" },
    petg:  { name: "PETG",                      short: "PETG · $" + (pRate("petg") || 9) + "/100 g",           rate100: pRate("petg") || 9,  askUs: false, density: 1.27, gPerHr: 17, where: "Shed, garden & shade parts (non-food, to 75°C)",     formVal: "PETG" },
    asa:   { name: "ASA (outdoors)",            short: "ASA · $" + (pRate("asa") || 14) + "/100 g",            rate100: pRate("asa") || 14,  askUs: false, density: 1.07, gPerHr: 15, where: "Outdoors · QLD sun & UV-exposed fittings (to 95°C)", formVal: "ASA (outdoors)" },
    other: { name: "Other / flexible (TPU, ABS, CF)", short: "Other / flexible · Price on request",            rate100: null,                askUs: true,  density: 1.21, gPerHr: 12, where: "TPU flexible or specialty plastics — Price on request", formVal: "TPU (rubbery)" }
  };

  // Filament swatches strictly grouped by matching material (zero purple/pink; material & colour always agree)
  var SWATCHES = [
    { id: "matte-charcoal",   label: "Matte Charcoal",  short: "Charcoal",   hex: "#2B3035", mat: "pla",   finish: "matte" },
    { id: "matte-ivory",      label: "Matte Ivory",     short: "Ivory",      hex: "#EFECE3", mat: "pla",   finish: "matte" },
    { id: "matte-terracotta", label: "Terracotta",      short: "Terracotta", hex: "#B65438", mat: "pla",   finish: "matte" },
    { id: "matte-eucalypt",   label: "Eucalyptus",      short: "Eucalyptus", hex: "#3B6E58", mat: "pla",   finish: "matte" },
    { id: "matte-marine",     label: "Marine Blue",     short: "Marine",     hex: "#25607B", mat: "pla",   finish: "matte" },
    { id: "matte-sand",       label: "Desert Sand",     short: "Sand",       hex: "#C7AC82", mat: "pla",   finish: "matte" },
    { id: "basic-scarlet",    label: "Scarlet Red",     short: "Scarlet",    hex: "#B52B23", mat: "pla",   finish: "satin" },
    { id: "basic-ochre",      label: "Wattle Gold",     short: "Wattle",     hex: "#DCA72E", mat: "pla",   finish: "satin" },
    { id: "silk-gold",        label: "Silk Gold",       short: "Silk Gold",  hex: "#CFA03E", mat: "silk",  finish: "silk"  },
    { id: "silk-copper",      label: "Silk Copper",     short: "Silk Copper",hex: "#B86943", mat: "silk",  finish: "silk"  },
    { id: "silk-silver",      label: "Silk Silver",     short: "Silk Silver",hex: "#B4BEC4", mat: "silk",  finish: "silk"  },
    { id: "petg-slate",       label: "PETG Slate",      short: "PETG Slate", hex: "#5A6973", mat: "petg",  finish: "satin" },
    { id: "petg-forest",      label: "PETG Forest",     short: "PETG Green", hex: "#2E6244", mat: "petg",  finish: "satin" },
    { id: "petg-charcoal",    label: "PETG Charcoal",   short: "Charcoal",   hex: "#2B3035", mat: "petg",  finish: "satin" },
    { id: "petg-ivory",       label: "Matte Ivory",     short: "Ivory",      hex: "#EFECE3", mat: "petg",  finish: "satin" },
    { id: "asa-black",        label: "ASA UV Black",    short: "ASA Black",  hex: "#202529", mat: "asa",   finish: "matte" },
    { id: "asa-grey",         label: "ASA Warm Grey",   short: "ASA Grey",   hex: "#6F767B", mat: "asa",   finish: "matte" },
    { id: "other-ask",        label: "Confirmed in quote (ask us)", short: "Ask us", hex: "#4A5A62", mat: "other", finish: "matte" }
  ];

  var INFILLS = {
    light:    { label: "Decor (15% infill)",  frac: 0.16, wallMm: 1.2 },
    standard: { label: "Standard (25% infill)", frac: 0.27, wallMm: 1.6 },
    strong:   { label: "Workshop (45% infill)", frac: 0.48, wallMm: 2.2 }
  };

  /* ------------------------------------------------------------------------
     Procedural Real Binary STL Generators (for 1-click "Try sample model")
     ------------------------------------------------------------------------ */
  function packBinarySTL(tris, headerText) {
    var count = tris.length;
    var buf = new ArrayBuffer(84 + count * 50);
    var view = new DataView(buf);
    var hdr = (headerText || "Granite Belt 3D sample").slice(0, 79);
    for (var i = 0; i < hdr.length; i++) view.setUint8(i, hdr.charCodeAt(i));
    view.setUint32(80, count, true);
    var off = 84;
    for (var t = 0; t < count; t++) {
      var a = tris[t][0], b = tris[t][1], c = tris[t][2];
      var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      var vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      var len = Math.hypot(nx, ny, nz) || 1;
      view.setFloat32(off, nx / len, true);
      view.setFloat32(off + 4, ny / len, true);
      view.setFloat32(off + 8, nz / len, true);
      view.setFloat32(off + 12, a[0], true); view.setFloat32(off + 16, a[1], true); view.setFloat32(off + 20, a[2], true);
      view.setFloat32(off + 24, b[0], true); view.setFloat32(off + 28, b[1], true); view.setFloat32(off + 32, b[2], true);
      view.setFloat32(off + 36, c[0], true); view.setFloat32(off + 40, c[1], true); view.setFloat32(off + 44, c[2], true);
      view.setUint16(off + 48, 0, true);
      off += 50;
    }
    return buf;
  }

  function addBox(tris, x0, y0, z0, x1, y1, z1) {
    var p000 = [x0, y0, z0], p100 = [x1, y0, z0], p110 = [x1, y1, z0], p010 = [x0, y1, z0];
    var p001 = [x0, y0, z1], p101 = [x1, y0, z1], p111 = [x1, y1, z1], p011 = [x0, y1, z1];
    // bottom (-Z)
    tris.push([p000, p010, p110], [p000, p110, p100]);
    // top (+Z)
    tris.push([p001, p101, p111], [p001, p111, p011]);
    // front (-Y)
    tris.push([p000, p100, p101], [p000, p101, p001]);
    // back (+Y)
    tris.push([p010, p011, p111], [p010, p111, p110]);
    // left (-X)
    tris.push([p000, p001, p011], [p000, p011, p010]);
    // right (+X)
    tris.push([p100, p110, p111], [p100, p111, p101]);
  }

  function addPrism(tris, x0, y0, z0, x1, y1, zTop0, zTop1) {
    // Wedge / Gusset rib between y0 and y1, rising along X from zTop0 at x0 to zTop1 at x1
    var b0 = [x0, y0, z0], b1 = [x1, y0, z0], b2 = [x1, y1, z0], b3 = [x0, y1, z0];
    var t0 = [x0, y0, zTop0], t1 = [x1, y0, zTop1], t2 = [x1, y1, zTop1], t3 = [x0, y1, zTop0];
    tris.push([b0, b3, b2], [b0, b2, b1]); // bottom
    tris.push([t0, t1, t2], [t0, t2, t3]); // sloped top
    tris.push([b0, b1, t1], [b0, t1, t0]); // front
    tris.push([b3, t3, t2], [b3, t2, b2]); // back
    tris.push([b0, t0, t3], [b0, t3, b3]); // left
    tris.push([b1, b2, t2], [b1, t2, t1]); // right
  }

  function buildSampleBracketSTL() {
    var tris = [];
    // Heavy shed/caravan L-bracket: 86 x 56 x 58 mm
    addBox(tris, -43, -28, 0, 43, 28, 10);       // Base flange
    addBox(tris, -43, -28, 10, -31, 28, 58);     // Vertical upright wall
    addPrism(tris, -31, -24, 10, 34, -15, 54, 10); // Left gusset rib
    addPrism(tris, -31, 15, 10, 34, 24, 54, 10);   // Right gusset rib
    addBox(tris, 8, -11, 10, 26, 11, 15);        // Raised bolt boss
    addBox(tris, -31, -9, 28, -24, 9, 44);       // Side reinforcement pad
    return packBinarySTL(tris, "GB3D Workshop L-Bracket 86x56x58mm");
  }

  function buildSampleVaseSTL() {
    // Realistic hollow tabletop fluted planter vase: ~96 x 96 x 112 mm, 3.6 mm wall (~110 cubic cm mesh)
    // High-density smooth rings & segments for silky curved shading
    var tris = [];
    var segs = 60, rings = 26, h = 112, wall = 3.6, floorH = 6;
    function ringPts(rIdx, inset) {
      var t = rIdx / rings;
      var z = inset ? (floorH + t * (h - floorH)) : (t * h);
      var baseR = 30 + 14 * Math.sin(t * Math.PI * 0.92) - 4 * Math.cos(t * Math.PI * 2);
      var pts = [];
      for (var i = 0; i < segs; i++) {
        var ang = (i / segs) * Math.PI * 2;
        var twist = ang + t * 1.1;
        var flute = (inset ? 1.2 : 2.6) * Math.sin(twist * 10) * Math.sin(t * Math.PI);
        var rad = Math.max(12, baseR + flute - (inset ? wall : 0));
        pts.push([Math.cos(ang) * rad, Math.sin(ang) * rad, z]);
      }
      return pts;
    }
    var outer = [], inner = [];
    for (var r = 0; r <= rings; r++) {
      outer.push(ringPts(r, false));
      inner.push(ringPts(r, true));
    }
    // Bottom base cap
    var botCenter = [0, 0, 0];
    for (var i = 0; i < segs; i++) {
      tris.push([botCenter, outer[0][(i + 1) % segs], outer[0][i]]);
    }
    // Outer wall
    for (var r1 = 0; r1 < rings; r1++) {
      for (var j = 0; j < segs; j++) {
        var jn = (j + 1) % segs;
        tris.push([outer[r1][j], outer[r1][jn], outer[r1 + 1][jn]], [outer[r1][j], outer[r1 + 1][jn], outer[r1 + 1][j]]);
      }
    }
    // Top rim connecting outer[rings] to inner[rings]
    for (var k = 0; k < segs; k++) {
      var kn = (k + 1) % segs;
      tris.push([outer[rings][k], outer[rings][kn], inner[rings][kn]], [outer[rings][k], inner[rings][kn], inner[rings][k]]);
    }
    // Inner cavity wall (reversed winding so normals face inward toward cavity)
    for (var r2 = 0; r2 < rings; r2++) {
      for (var m = 0; m < segs; m++) {
        var mn = (m + 1) % segs;
        tris.push([inner[r2][m], inner[r2 + 1][mn], inner[r2][mn]], [inner[r2][m], inner[r2 + 1][m], inner[r2 + 1][mn]]);
      }
    }
    // Inner floor cap
    var inFloor = [0, 0, floorH];
    for (var n = 0; n < segs; n++) {
      tris.push([inFloor, inner[0][n], inner[0][(n + 1) % segs]]);
    }
    return packBinarySTL(tris, "GB3D Hollow Fluted Planter Vase");
  }

  function buildSampleGearSTL() {
    var tris = [];
    var teeth = 14, ptsPerTooth = 4, total = teeth * ptsPerTooth;
    var rRoot = 36, rTip = 46, z0 = 0, z1 = 18;
    var bot = [], top = [];
    for (var i = 0; i < total; i++) {
      var ang = (i / total) * Math.PI * 2;
      var phase = i % ptsPerTooth;
      var r = (phase === 1 || phase === 2) ? rTip : rRoot;
      bot.push([Math.cos(ang) * r, Math.sin(ang) * r, z0]);
      top.push([Math.cos(ang) * r, Math.sin(ang) * r, z1]);
    }
    var cBot = [0, 0, z0], cTop = [0, 0, z1];
    for (var j = 0; j < total; j++) {
      var jn = (j + 1) % total;
      tris.push([cBot, bot[jn], bot[j]]);
      tris.push([cTop, top[j], top[jn]]);
      tris.push([bot[j], bot[jn], top[jn]], [bot[j], top[jn], top[j]]);
    }
    // Raised central boss
    var hSegs = 24, hr = 18, hz = 28;
    var hb = [], ht = [];
    for (var m = 0; m < hSegs; m++) {
      var a = (m / hSegs) * Math.PI * 2;
      hb.push([Math.cos(a) * hr, Math.sin(a) * hr, z1]);
      ht.push([Math.cos(a) * hr, Math.sin(a) * hr, hz]);
    }
    var cHub = [0, 0, hz];
    for (var n = 0; n < hSegs; n++) {
      var nn = (n + 1) % hSegs;
      tris.push([cHub, ht[n], ht[nn]]);
      tris.push([hb[n], hb[nn], ht[nn]], [hb[n], ht[nn], ht[n]]);
    }
    return packBinarySTL(tris, "GB3D 14-Tooth Replacement Gear");
  }

  var SAMPLES = {
    bracket: { name: "workshop-l-bracket.stl", label: "Workshop Bracket", build: buildSampleBracketSTL },
    vase:    { name: "fluted-planter-vase.stl", label: "Fluted Vase",     build: buildSampleVaseSTL },
    gear:    { name: "replacement-gear-14t.stl", label: "14T Gear Hub",   build: buildSampleGearSTL }
  };

  /* ------------------------------------------------------------------------
     Binary & ASCII STL Parser + Exact Signed Volume & Bounding Box Math
     ------------------------------------------------------------------------ */
  function isBinarySTL(buffer) {
    if (buffer.byteLength < 84) return false;
    var view = new DataView(buffer);
    var count = view.getUint32(80, true);
    var expected = 84 + count * 50;
    if (expected === buffer.byteLength && count > 0) return true;
    // Check if header starts with "solid" and contains "facet normal"
    var sampleLen = Math.min(512, buffer.byteLength);
    var bytes = new Uint8Array(buffer, 0, sampleLen);
    var txt = "";
    for (var i = 0; i < sampleLen; i++) txt += String.fromCharCode(bytes[i]);
    if (/^\s*solid\b/i.test(txt) && /facet\s+normal/i.test(txt)) return false;
    return count > 0 && expected <= buffer.byteLength + 16;
  }

  function parseSTL(buffer, filename) {
    var vertices; // Float32Array [x0,y0,z0, x1,y1,z1, x2,y2,z2, ...]
    var triCount = 0;

    if (isBinarySTL(buffer)) {
      var view = new DataView(buffer);
      triCount = view.getUint32(80, true);
      var maxPossible = Math.floor((buffer.byteLength - 84) / 50);
      if (triCount > maxPossible) triCount = maxPossible;
      if (triCount <= 0) throw new Error("This STL file has no triangles.");
      vertices = new Float32Array(triCount * 9);
      var off = 84;
      for (var i = 0; i < triCount; i++) {
        var base = i * 9;
        vertices[base]     = view.getFloat32(off + 12, true);
        vertices[base + 1] = view.getFloat32(off + 16, true);
        vertices[base + 2] = view.getFloat32(off + 20, true);
        vertices[base + 3] = view.getFloat32(off + 24, true);
        vertices[base + 4] = view.getFloat32(off + 28, true);
        vertices[base + 5] = view.getFloat32(off + 32, true);
        vertices[base + 6] = view.getFloat32(off + 36, true);
        vertices[base + 7] = view.getFloat32(off + 40, true);
        vertices[base + 8] = view.getFloat32(off + 44, true);
        off += 50;
      }
    } else {
      var text = new TextDecoder("utf-8").decode(buffer);
      var re = /vertex\s+([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)\s+([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)\s+([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g;
      var nums = [];
      var m;
      while ((m = re.exec(text)) !== null) {
        nums.push(parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3]));
      }
      triCount = Math.floor(nums.length / 9);
      if (triCount <= 0) throw new Error("Could not read triangles from this file. Please upload a valid binary or ASCII .STL.");
      vertices = new Float32Array(nums.slice(0, triCount * 9));
    }

    // Exact bounding box, exact signed volume (mm^3), and surface area (mm^2)
    var minX = Infinity, minY = Infinity, minZ = Infinity;
    var maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    var signedVol6 = 0;
    var area2 = 0;

    for (var t = 0; t < triCount; t++) {
      var b = t * 9;
      var x0 = vertices[b],     y0 = vertices[b + 1], z0 = vertices[b + 2];
      var x1 = vertices[b + 3], y1 = vertices[b + 4], z1 = vertices[b + 5];
      var x2 = vertices[b + 6], y2 = vertices[b + 7], z2 = vertices[b + 8];

      if (x0 < minX) minX = x0; if (x0 > maxX) maxX = x0;
      if (y0 < minY) minY = y0; if (y0 > maxY) maxY = y0;
      if (z0 < minZ) minZ = z0; if (z0 > maxZ) maxZ = z0;
      if (x1 < minX) minX = x1; if (x1 > maxX) maxX = x1;
      if (y1 < minY) minY = y1; if (y1 > maxY) maxY = y1;
      if (z1 < minZ) minZ = z1; if (z1 > maxZ) maxZ = z1;
      if (x2 < minX) minX = x2; if (x2 > maxX) maxX = x2;
      if (y2 < minY) minY = y2; if (y2 > maxY) maxY = y2;
      if (z2 < minZ) minZ = z2; if (z2 > maxZ) maxZ = z2;

      // Signed tetrahedron volume * 6: v0 . (v1 x v2)
      var cx = y1 * z2 - z1 * y2;
      var cy = z1 * x2 - x1 * z2;
      var cz = x1 * y2 - y1 * x2;
      signedVol6 += x0 * cx + y0 * cy + z0 * cz;

      // Surface area * 2: |(v1 - v0) x (v2 - v0)|
      var ux = x1 - x0, uy = y1 - y0, uz = z1 - z0;
      var vx = x2 - x0, vy = y2 - y0, vz = z2 - z0;
      var nx = uy * vz - uz * vy;
      var ny = uz * vx - ux * vz;
      var nz = ux * vy - uy * vx;
      area2 += Math.hypot(nx, ny, nz);
    }

    var sx = Math.max(0.1, maxX - minX);
    var sy = Math.max(0.1, maxY - minY);
    var sz = Math.max(0.1, maxZ - minZ);
    var meshVol = Math.abs(signedVol6) / 6000; // cubic mm -> cubic cm
    var areaSqCm = area2 / 200;                  // sq mm -> sq cm
    // Fallback if non-watertight open sheet mesh gives near-zero signed volume
    if (meshVol < 0.05) {
      meshVol = Math.max(0.2, (sx * sy * sz / 1000) * 0.28);
    }

    // Center X/Y and sit bottom cleanly at Z=0 for 3D preview
    var midX = (minX + maxX) * 0.5;
    var midY = (minY + maxY) * 0.5;
    // Subsample render triangles cleanly if > 16,000 so software 3D stays 60fps even on phones
    var maxRenderTris = 14000;
    var stride = triCount > maxRenderTris ? Math.ceil(triCount / maxRenderTris) : 1;
    var renderTris = [];
    // Accumulate smooth vertex normals (area-weighted) so curved surfaces like the fluted vase shade smoothly
    var vNormMap = Object.create(null);
    function vKey(x, y, z) {
      return Math.round(x * 20) + "," + Math.round(y * 20) + "," + Math.round(z * 20);
    }
    var rawFaces = [];
    for (var r = 0; r < triCount; r += stride) {
      var rb = r * 9;
      var ax = vertices[rb] - midX,     ay = vertices[rb + 1] - midY, az = vertices[rb + 2] - minZ;
      var bx = vertices[rb + 3] - midX, by = vertices[rb + 4] - midY, bz = vertices[rb + 5] - minZ;
      var cx2 = vertices[rb + 6] - midX, cy2 = vertices[rb + 7] - midY, cz2 = vertices[rb + 8] - minZ;
      var e1x = bx - ax, e1y = by - ay, e1z = bz - az;
      var e2x = cx2 - ax, e2y = cy2 - ay, e2z = cz2 - az;
      var fnx = e1y * e2z - e1z * e2y;
      var fny = e1z * e2x - e1x * e2z;
      var fnz = e1x * e2y - e1y * e2x;
      var flen = Math.hypot(fnx, fny, fnz) || 1;
      var unx = fnx / flen, uny = fny / flen, unz = fnz / flen;
      var k0 = vKey(ax, ay, az), k1 = vKey(bx, by, bz), k2 = vKey(cx2, cy2, cz2);
      var ks = [k0, k1, k2];
      for (var vi = 0; vi < 3; vi++) {
        var acc = vNormMap[ks[vi]];
        if (!acc) vNormMap[ks[vi]] = [fnx, fny, fnz];
        else { acc[0] += fnx; acc[1] += fny; acc[2] += fnz; }
      }
      rawFaces.push([ax, ay, az, bx, by, bz, cx2, cy2, cz2, unx, uny, unz, k0, k1, k2]);
    }
    // Blend vertex normals when smooth (< ~52 deg crease threshold) to keep brackets crisp and vases smooth
    for (var fi = 0; fi < rawFaces.length; fi++) {
      var rf = rawFaces[fi];
      var unx2 = rf[9], uny2 = rf[10], unz2 = rf[11];
      var snx = 0, sny = 0, snz = 0;
      for (var vj = 12; vj <= 14; vj++) {
        var va = vNormMap[rf[vj]];
        var vl = Math.hypot(va[0], va[1], va[2]) || 1;
        var vux = va[0] / vl, vuy = va[1] / vl, vuz = va[2] / vl;
        if (vux * unx2 + vuy * uny2 + vuz * unz2 > 0.62) {
          snx += vux; sny += vuy; snz += vuz;
        } else {
          snx += unx2; sny += uny2; snz += unz2;
        }
      }
      var sl = Math.hypot(snx, sny, snz) || 1;
      renderTris.push([
        rf[0], rf[1], rf[2], rf[3], rf[4], rf[5], rf[6], rf[7], rf[8],
        snx / sl, sny / sl, snz / sl
      ]);
    }

    return {
      filename: filename || "model.stl",
      triCount: triCount,
      size: { x: sx, y: sy, z: sz },
      meshVol: meshVol,
      areaSqCm: areaSqCm,
      renderTris: renderTris
    };
  }

  /* ------------------------------------------------------------------------
     Colour & Material Shading Helpers
     ------------------------------------------------------------------------ */
  function hexToRgb(hex) {
    var h = hex.replace("#", "");
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16)
    ];
  }

  function clamp255(n) {
    return n < 0 ? 0 : (n > 255 ? 255 : n | 0);
  }

  /* ------------------------------------------------------------------------
     Self-Contained Canvas 3D Orbit Renderer (Bambu X2D Bed + Shaded Mesh)
     ------------------------------------------------------------------------ */
  function createRenderer(canvas) {
    var ctx = canvas.getContext("2d");
    var yaw = -0.62;
    var pitch = 0.48;
    var zoom = 1.0;
    var autoSpin = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    var dragging = false;
    var lastX = 0, lastY = 0;
    var mesh = null;
    var scale = 1.0;
    var swatch = SWATCHES[2]; // Terracotta default
    var rafId = 0;
    var dirty = true;

    function resize() {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(240, Math.round(rect.width * dpr));
      var h = Math.max(180, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        dirty = true;
      }
    }

    function project(x, y, z, cosY, sinY, cosP, sinP, camDist, fov, cx, cy) {
      // Rotate around Z (turntable yaw), then pitch around X
      var rx = x * cosY - y * sinY;
      var ry = x * sinY + y * cosY;
      var rz = z;
      var py = ry * cosP - rz * sinP;
      var pz = ry * sinP + rz * cosP;
      var depth = camDist + py;
      if (depth < 10) depth = 10;
      var f = fov / depth;
      return [cx + rx * f, cy - pz * f, depth];
    }

    function drawBed(w, h, cosY, sinY, cosP, sinP, camDist, fov, cx, cy, zCenter) {
      var half = BED_MM * 0.5;
      var step = 32;
      var z0 = -zCenter;

      // Translucent PEI plate base
      var c0 = project(-half, -half, z0, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);
      var c1 = project(half, -half, z0, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);
      var c2 = project(half, half, z0, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);
      var c3 = project(-half, half, z0, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);

      ctx.beginPath();
      ctx.moveTo(c0[0], c0[1]);
      ctx.lineTo(c1[0], c1[1]);
      ctx.lineTo(c2[0], c2[1]);
      ctx.lineTo(c3[0], c3[1]);
      ctx.closePath();
      ctx.fillStyle = "rgba(11, 31, 38, 0.58)";
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, w / 520);
      ctx.strokeStyle = "rgba(243, 199, 155, 0.52)";
      ctx.stroke();

      // Grid lines
      ctx.beginPath();
      for (var g = -half + step; g < half; g += step) {
        var a1 = project(g, -half, z0, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);
        var a2 = project(g, half, z0, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);
        ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]);
        var b1 = project(-half, g, z0, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);
        var b2 = project(half, g, z0, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);
        ctx.moveTo(b1[0], b1[1]); ctx.lineTo(b2[0], b2[1]);
      }
      ctx.lineWidth = Math.max(0.8, w / 860);
      ctx.strokeStyle = "rgba(215, 231, 234, 0.16)";
      ctx.stroke();
    }

    function drawFrame() {
      resize();
      var w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle workshop vignette
      var grad = ctx.createRadialGradient(w * 0.5, h * 0.38, w * 0.05, w * 0.5, h * 0.5, w * 0.72);
      grad.addColorStop(0, "rgba(44, 107, 134, 0.34)");
      grad.addColorStop(1, "rgba(10, 26, 33, 0.0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      var cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      var cosP = Math.cos(pitch), sinP = Math.sin(pitch);

      // Dynamic camera framing: fit model nicely with clean HUD margin on phone & desktop
      var maxDim = mesh ? Math.max(mesh.size.x * scale, mesh.size.y * scale, mesh.size.z * scale, 65) : 230;
      var zCenter = mesh ? (mesh.size.z * scale) * 0.45 : 18;
      var narrowPad = (w / h) < 1.25 ? 2.95 : 2.55;
      var camDist = (maxDim * narrowPad) / zoom;
      var fov = Math.min(w, h) * 1.44;
      var cx = w * 0.5;
      var cy = h * 0.54;

      drawBed(w, h, cosY, sinY, cosP, sinP, camDist, fov, cx, cy, zCenter);

      if (!mesh) {
        // Clean isometric placeholder cube wireframe on empty plate (zero canvas-drawn text)
        var hs = 36;
        var pts = [
          [-hs, -hs, -zCenter], [hs, -hs, -zCenter], [hs, hs, -zCenter], [-hs, hs, -zCenter],
          [-hs, -hs, hs * 2 - zCenter], [hs, -hs, hs * 2 - zCenter], [hs, hs, hs * 2 - zCenter], [-hs, hs, hs * 2 - zCenter]
        ].map(function (p) { return project(p[0], p[1], p[2], cosY, sinY, cosP, sinP, camDist, fov, cx, cy); });
        var edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
        ctx.save();
        ctx.setLineDash([6, 5]);
        ctx.strokeStyle = "rgba(243, 199, 155, 0.78)";
        ctx.lineWidth = Math.max(1.4, w / 420);
        ctx.beginPath();
        edges.forEach(function (e) {
          ctx.moveTo(pts[e[0]][0], pts[e[0]][1]);
          ctx.lineTo(pts[e[1]][0], pts[e[1]][1]);
        });
        ctx.stroke();
        ctx.restore();
        return;
      }

      // Project & shade triangles
      var rgb = hexToRgb(swatch.hex);
      var isSilk = swatch.finish === "silk";
      var isMatte = swatch.finish === "matte";
      var specPower = isSilk ? 14 : (isMatte ? 4 : 8);
      var specStrength = isSilk ? 0.56 : (isMatte ? 0.08 : 0.24);

      // Key light (warm upper-right-front) & fill light (cool left)
      var l1x = 0.52, l1y = -0.62, l1z = 0.59;
      var l2x = -0.72, l2y = 0.35, l2z = 0.60;

      var tris = mesh.renderTris;
      var drawList = new Array(tris.length);
      var drawLen = 0;
      var s = scale;

      for (var i = 0; i < tris.length; i++) {
        var t = tris[i];
        var p0 = project(t[0] * s, t[1] * s, t[2] * s - zCenter, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);
        var p1 = project(t[3] * s, t[4] * s, t[5] * s - zCenter, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);
        var p2 = project(t[6] * s, t[7] * s, t[8] * s - zCenter, cosY, sinY, cosP, sinP, camDist, fov, cx, cy);

        // Screen-space signed area (backface cull when normal points away, keep double-sided fallback safe)
        var cross2d = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0]);
        if (cross2d > 0.2) continue;

        // Rotate normal into view space
        var rnx = t[9] * cosY - t[10] * sinY;
        var rny = t[9] * sinY + t[10] * cosY;
        var rnz = t[11];
        var vnx = rnx;
        var vny = rny * cosP - rnz * sinP;
        var vnz = rny * sinP + rnz * cosP;

        var d1 = Math.max(0, vnx * l1x + vny * l1y + vnz * l1z);
        var d2 = Math.max(0, vnx * l2x + vny * l2y + vnz * l2z);
        // Half-vector specular toward camera (0, -1, 0)
        var hx = l1x, hy = l1y - 1, hz = l1z;
        var hlen = Math.hypot(hx, hy, hz) || 1;
        var ndh = Math.max(0, (vnx * hx + vny * hy + vnz * hz) / hlen);
        var spec = Math.pow(ndh, specPower) * specStrength;

        // Ambient + directional + rim
        var amb = 0.30;
        var lit = amb + d1 * 0.66 + d2 * 0.24;
        var rC = clamp255(rgb[0] * lit + 255 * spec);
        var gC = clamp255(rgb[1] * lit + 248 * spec);
        var bC = clamp255(rgb[2] * lit + 236 * spec);

        drawList[drawLen++] = {
          z: (p0[2] + p1[2] + p2[2]) * 0.3333,
          x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1],
          col: "rgb(" + rC + "," + gC + "," + bC + ")"
        };
      }

      drawList.length = drawLen;
      drawList.sort(function (a, b) { return b.z - a.z; });

      ctx.lineJoin = "round";
      for (var k = 0; k < drawLen; k++) {
        var f = drawList[k];
        ctx.beginPath();
        ctx.moveTo(f.x0, f.y0);
        ctx.lineTo(f.x1, f.y1);
        ctx.lineTo(f.x2, f.y2);
        ctx.closePath();
        ctx.fillStyle = f.col;
        ctx.fill();
        ctx.strokeStyle = f.col;
        ctx.lineWidth = 0.65;
        ctx.stroke();
      }
    }

    function tick() {
      if (autoSpin && !dragging && mesh) {
        yaw += 0.006;
        dirty = true;
      }
      if (dirty) {
        drawFrame();
        dirty = false;
      }
      rafId = requestAnimationFrame(tick);
    }

    // Pointer drag-to-orbit
    canvas.addEventListener("pointerdown", function (e) {
      dragging = true;
      autoSpin = false;
      lastX = e.clientX;
      lastY = e.clientY;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - lastX;
      var dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw += dx * 0.011;
      pitch = Math.max(-0.25, Math.min(1.25, pitch + dy * 0.009));
      dirty = true;
    });
    function endDrag() { dragging = false; }
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);
    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      zoom = Math.max(0.55, Math.min(2.1, zoom * (e.deltaY > 0 ? 0.92 : 1.08)));
      dirty = true;
    }, { passive: false });

    window.addEventListener("resize", function () { dirty = true; });
    tick();

    return {
      setMesh: function (m) { mesh = m; yaw = -0.62; pitch = 0.48; zoom = 1.0; dirty = true; drawFrame(); },
      setScale: function (sc) { scale = sc; dirty = true; drawFrame(); },
      setSwatch: function (sw) { swatch = sw; dirty = true; drawFrame(); },
      zoomBy: function (factor) { zoom = Math.max(0.55, Math.min(2.1, zoom * factor)); dirty = true; drawFrame(); },
      resetView: function () { yaw = -0.62; pitch = 0.48; zoom = 1.0; dirty = true; drawFrame(); },
      destroy: function () { cancelAnimationFrame(rafId); }
    };
  }

  /* ------------------------------------------------------------------------
     Weight, Print Time Tier & Indicative AUD Guide Quote Math
     ------------------------------------------------------------------------ */
  function calculateQuote(mesh, scale, matKey, infillKey, qty) {
    var mat = MATERIALS[matKey] || MATERIALS.pla;
    var inf = INFILLS[infillKey] || INFILLS.standard;
    var x = mesh.size.x * scale;
    var y = mesh.size.y * scale;
    var z = mesh.size.z * scale;
    var vol = mesh.meshVol * scale * scale * scale;
    var areaSqCm = mesh.areaSqCm * scale * scale;

    // Realistic FDM printed plastic volume = outer perimeter shell + internal infill
    var shellVol = areaSqCm * (inf.wallMm / 10);
    var effectiveVol = Math.min(vol, shellVol + Math.max(0, vol - shellVol) * inf.frac);
    // Add ~8% purge/brim/support allowance
    var grams = Math.max(4, Math.round(effectiveVol * mat.density * 1.08));

    // Bambu X2D estimated print hours (volumetric flow + layer height overhead)
    var rawHours = (grams / mat.gPerHr) + (z / 160) * 0.45 + 0.25;
    var hours = Math.max(0.5, Math.round(rawHours * 2) / 2); // nearest 0.5h

    var tier = hours < 2 ? "Quick (< 2 h)"
      : hours <= 5 ? "Half-day (2–5 h)"
      : hours <= 10 ? "Day build (5–10 h)"
      : "Overnight (10 h+)";

    // Customer guide formula: $15 set-up + (customer rate/100g * grams / 100 * qty) + ($4/hr * hours * qty)
    var plasticCost = mat.askUs ? 0 : (mat.rate100 * grams / 100) * qty;
    var timeCost = (RATE_PER_HR * hours) * qty;
    var total = mat.askUs ? 0 : Math.round(SETUP_AUD + plasticCost + timeCost);

    var fitsPlate = x <= BED_MM + 0.5 && y <= BED_MM + 0.5;
    var fitsHeight = z <= MAX_HEIGHT_MM + 0.5;
    var fitsX2D = fitsPlate && fitsHeight;

    return {
      x: x, y: y, z: z,
      vol: vol,
      grams: grams,
      hours: hours,
      tier: tier,
      fitsX2D: fitsX2D,
      fitsPlate: fitsPlate,
      fitsHeight: fitsHeight,
      setup: SETUP_AUD,
      plasticCost: plasticCost,
      timeCost: timeCost,
      total: total,
      askUs: !!mat.askUs,
      mat: mat
    };
  }

  /* ------------------------------------------------------------------------
     Mount Interactive Workbench UI
     ------------------------------------------------------------------------ */
  function init() {
    var root = document.getElementById("stl-quote-app");
    if (!root) return;

    root.innerHTML =
      '<div class="stl-shell">' +
        '<div class="stl-stage-card">' +
          '<p class="stl-top-hint" id="stl-top-hint"><b>Sample bracket — drop your own STL file</b> or tap Choose .STL below.</p>' +
          '<div class="stl-canvas-wrap">' +
            '<canvas id="stl-canvas" aria-label="Interactive 3D STL model preview on Bambu Lab X2D build plate. Drag to rotate."></canvas>' +
            '<div class="stl-hud-top">' +
              '<span class="stl-badge" id="stl-file-badge">Bambu X2D · up to 25.5 cm</span>' +
              '<span class="stl-badge ok" id="stl-fit-badge">Ready for .STL</span>' +
            '</div>' +
            '<div class="stl-hud-bot">' +
              '<span class="stl-hint">Drag to orbit · Scroll to zoom</span>' +
              '<div class="stl-cam-btns">' +
                '<button type="button" id="stl-z-in" aria-label="Zoom in">+</button>' +
                '<button type="button" id="stl-z-out" aria-label="Zoom out">−</button>' +
                '<button type="button" id="stl-z-reset">Reset</button>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="stl-drop" id="stl-drop">' +
            '<div class="stl-drop-copy">' +
              '<b>Drop any .STL file here</b>' +
              '<span>Your file stays on your device. Nothing is uploaded.</span>' +
            '</div>' +
            '<div class="stl-drop-actions">' +
              '<label class="stl-file-btn">Choose .STL<input type="file" id="stl-file" accept=".stl,.STL"></label>' +
              '<button type="button" class="stl-sample-btn" id="stl-try-sample">Reset sample</button>' +
            '</div>' +
          '</div>' +

          '<div class="stl-samples-row" role="group" aria-label="Sample 3D models">' +
            '<span class="stl-samples-lbl">Samples:</span>' +
            '<button type="button" class="stl-preset" data-sample="bracket" aria-pressed="false">Workshop Bracket</button>' +
            '<button type="button" class="stl-preset" data-sample="vase" aria-pressed="false">Fluted Vase</button>' +
            '<button type="button" class="stl-preset" data-sample="gear" aria-pressed="false">14T Gear Hub</button>' +
          '</div>' +

          '<p class="stl-err" id="stl-err" hidden role="alert"></p>' +

          '<div class="stl-metrics" aria-live="polite">' +
            '<div class="stl-metric"><span>Size (W × D × H)</span><strong id="stl-m-dims">—</strong></div>' +
            '<div class="stl-metric"><span>Mesh volume</span><strong id="stl-m-vol">—</strong></div>' +
            '<div class="stl-metric"><span>Est. filament</span><strong id="stl-m-wt">—</strong></div>' +
            '<div class="stl-metric"><span>Print-time tier</span><strong id="stl-m-time">—</strong></div>' +
          '</div>' +
          '<p class="stl-plate-note" id="stl-plate-note">Bambu Lab X2D build-plate check: single pieces up to <b>25.5 cm (255 mm)</b>.</p>' +
        '</div>' +

        '<div class="stl-price-card" aria-live="polite">' +
          '<div class="stl-price-box">' +
            '<div class="stl-price-row">' +
              '<span class="stl-price-k" id="stl-price-k">Sample price</span>' +
              '<span class="stl-est-badge" id="stl-est-badge">Estimate</span>' +
              '<span class="stl-price-k" id="stl-tier-tag">Loading sample</span>' +
            '</div>' +
            '<p class="stl-price-val" id="stl-price-val">Sample price</p>' +
            '<p class="stl-price-sub" id="stl-price-sub">Showing a sample bracket — drop your own .STL file to quote your part.</p>' +
            '<dl class="stl-breakdown" id="stl-breakdown"></dl>' +
            '<div class="stl-cta-row">' +
              '<button type="button" class="stl-use-btn" id="stl-use-btn" disabled>Drop your own .STL to add to quote summary</button>' +
            '</div>' +
          '</div>' +
          '<p class="stl-status-msg" id="stl-status-msg" hidden role="status"></p>' +
          '<p class="stl-honest"><b>This is a guide, not a bill.</b> Nothing is charged now. Our online form cannot attach .STL files directly — after you open and send the pre-filled form, we reply with how to send your .STL file so we can confirm an exact fixed price. By sending a file you confirm you have the right to print it. We do not print weapons, food-contact items, safety/load-bearing parts, toys for under 3s or rude items. Characters and brands are not sold.</p>' +
        '</div>' +

        '<div class="stl-panel-card">' +
          '<p class="stl-sec-lbl"><span>Where will it live?</span><small>Confirmed plastics &amp; Ask us</small></p>' +
          '<div class="stl-clim-bar" id="stl-clim-bar" role="group" aria-label="AU climate material quick pick">' +
            '<button type="button" data-stlclim="pla" aria-pressed="true">Indoor PLA<small>$9/100 g · to 55°C</small></button>' +
            '<button type="button" data-stlclim="petg" aria-pressed="false">Shade PETG<small>$9/100 g · to 75°C</small></button>' +
            '<button type="button" data-stlclim="asa" aria-pressed="false">Outdoor QLD Sun<small>ASA · $14/100 g</small></button>' +
            '<button type="button" data-stlclim="other" aria-pressed="false">Flexible / Other<small>Ask us</small></button>' +
          '</div>' +
          '<p class="stl-sec-lbl"><span>Matching colour preview</span><small id="stl-sw-label">Terracotta · PLA ($9/100 g)</small></p>' +
          '<div class="stl-swatches" id="stl-swatches" role="group" aria-label="Matching filament colour swatches"></div>' +

          '<div class="stl-controls">' +
            '<label class="stl-ctrl">Plastic type' +
              '<select id="stl-mat">' +
                Object.keys(MATERIALS).map(function (k) {
                  var m = MATERIALS[k];
                  return '<option value="' + k + '">' + m.short + '</option>';
                }).join("") +
              '</select>' +
            '</label>' +
            '<label class="stl-ctrl">Strength &amp; infill' +
              '<select id="stl-infill">' +
                '<option value="light">Decor (15% infill)</option>' +
                '<option value="standard" selected>Standard (25% infill)</option>' +
                '<option value="strong">Workshop (45% infill)</option>' +
              '</select>' +
            '</label>' +
          '</div>' +

          '<div class="stl-scale-bar">' +
            '<div class="stl-scale-top"><label for="stl-scale">Model scale</label><output id="stl-scale-out">100%</output></div>' +
            '<input type="range" id="stl-scale" min="50" max="200" step="5" value="100">' +
          '</div>' +

          '<div class="stl-controls" style="margin-top:8px">' +
            '<label class="stl-ctrl stl-ctrl-qty">Quantity (batch presets)' +
              '<div class="stl-qty-row">' +
                '<input type="number" id="stl-qty" min="1" max="50" value="1">' +
                '<div class="stl-qty-pills" id="stl-qty-pills" role="group" aria-label="Batch quantity presets">' +
                  '<button type="button" data-stlqty="1" aria-pressed="true">1</button>' +
                  '<button type="button" data-stlqty="2" aria-pressed="false">2</button>' +
                  '<button type="button" data-stlqty="4" aria-pressed="false">4</button>' +
                  '<button type="button" data-stlqty="6" aria-pressed="false">6</button>' +
                  '<button type="button" data-stlqty="10" aria-pressed="false">10</button>' +
                '</div>' +
              '</div>' +
            '</label>' +
            '<div class="stl-ctrl stl-ctrl-where">Where it lives' +
              '<div id="stl-mat-note" style="min-height:44px;display:flex;align-items:center;padding:6px 11px;border-radius:12px;background:#EFE7DA;font:650 13px/1.3 var(--fb,sans-serif);color:#172428">Indoors · gifts &amp; models</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var canvas = document.getElementById("stl-canvas");
    var renderer = createRenderer(canvas);

    var state = {
      mesh: null,
      activeSample: null,
      swatch: SWATCHES[2], // Terracotta
      matKey: SWATCHES[2].mat,
      infillKey: "standard",
      scale: 1.0,
      qty: 1,
      lastQuote: null
    };

    var swWrap = document.getElementById("stl-swatches");
    var matSel = document.getElementById("stl-mat");
    var infSel = document.getElementById("stl-infill");
    var scaleInp = document.getElementById("stl-scale");
    var scaleOut = document.getElementById("stl-scale-out");
    var qtyInp = document.getElementById("stl-qty");
    var errBox = document.getElementById("stl-err");
    var statusMsg = document.getElementById("stl-status-msg");
    var useBtn = document.getElementById("stl-use-btn");

    function syncSwatchToMat() {
      if (state.swatch && state.swatch.mat === state.matKey) return;
      var match = SWATCHES.find(function (s) { return s.mat === state.matKey; });
      state.swatch = match || SWATCHES[0];
    }

    function renderSwatches() {
      syncSwatchToMat();
      var matching = SWATCHES.filter(function (s) { return s.mat === state.matKey; });
      swWrap.innerHTML = matching.map(function (s) {
        var idx = SWATCHES.indexOf(s);
        return '<button type="button" class="stl-sw" data-sw="' + idx + '" aria-pressed="' + (s.id === state.swatch.id ? "true" : "false") + '" title="' + s.label + ' (' + MATERIALS[s.mat].name + ')">' +
          '<i class="' + (s.finish === "silk" ? "is-silk" : "") + '" style="background-color:' + s.hex + '"></i>' +
          '<span>' + s.short + '</span>' +
        '</button>';
      }).join("");
    }

    function showErr(msg) {
      errBox.hidden = !msg;
      errBox.textContent = msg || "";
    }

    function updateUI() {
      var mat = MATERIALS[state.matKey] || MATERIALS.pla;
      syncSwatchToMat();
      renderSwatches();
      matSel.value = state.matKey;
      document.getElementById("stl-sw-label").textContent = mat.askUs
        ? (state.swatch.label + " · " + mat.name)
        : (state.swatch.label + " · " + mat.name + " ($" + mat.rate100 + "/100 g)");
      document.getElementById("stl-mat-note").textContent = mat.where;
      var cKey = (state.matKey === "silk") ? "pla" : state.matKey;
      root.querySelectorAll("[data-stlclim]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.dataset.stlclim === cKey ? "true" : "false");
      });
      root.querySelectorAll("[data-stlqty]").forEach(function (btn) {
        btn.setAttribute("aria-pressed", parseInt(btn.dataset.stlqty, 10) === state.qty ? "true" : "false");
      });
      scaleOut.textContent = Math.round(state.scale * 100) + "%";

      root.querySelectorAll(".stl-preset").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.dataset.sample === state.activeSample ? "true" : "false");
      });

      renderer.setSwatch(state.swatch);
      renderer.setScale(state.scale);

      if (!state.mesh) {
        useBtn.disabled = true;
        return;
      }

      var q = calculateQuote(state.mesh, state.scale, state.matKey, state.infillKey, state.qty);
      state.lastQuote = q;
      var isSample = !!state.activeSample;
      useBtn.disabled = isSample;
      useBtn.textContent = isSample ? "Drop your own .STL to add to quote summary" : "Add estimate to quote summary";

      var topHint = document.getElementById("stl-top-hint");
      if (topHint) {
        if (isSample) {
          var sLbl = state.activeSample === "bracket" ? "Sample bracket" : ("Sample " + ((SAMPLES[state.activeSample] && SAMPLES[state.activeSample].label) || "model"));
          topHint.innerHTML = "<b>" + sLbl + " — drop your own STL file</b> or tap Choose .STL below.";
        } else {
          topHint.textContent = "Your 3D file: " + state.mesh.filename + " — drag to orbit, or drop another .STL file.";
        }
      }

      var priceK = document.getElementById("stl-price-k");
      if (priceK) priceK.textContent = isSample ? "Sample price" : (q.askUs ? "Quoted on request" : "Indicative AUD guide quote");

      document.getElementById("stl-file-badge").textContent = (isSample ? "Sample · " : "") + state.mesh.filename + " · " + state.mesh.triCount.toLocaleString("en-AU") + " tris";
      var fitEl = document.getElementById("stl-fit-badge");
      var exceeded = [];
      if (q.x > BED_MM + 0.5) exceeded.push("Width " + (q.x / 10).toFixed(1) + " cm exceeds our 25.5 cm limit");
      if (q.y > BED_MM + 0.5) exceeded.push("Depth " + (q.y / 10).toFixed(1) + " cm exceeds our 25.5 cm limit");
      if (q.z > MAX_HEIGHT_MM + 0.5) exceeded.push("Height " + (q.z / 10).toFixed(1) + " cm exceeds our 25.5 cm max height");
      if (q.fitsX2D) {
        fitEl.className = "stl-badge ok";
        fitEl.textContent = "Fits Bambu X2D (<= 25.5 cm)";
      } else {
        fitEl.className = "stl-badge warn";
        fitEl.textContent = (!q.fitsHeight && !q.fitsPlate)
          ? "Over 25.5 cm plate & height · needs split"
          : (!q.fitsHeight ? "Over 25.5 cm max height · needs split" : "Over 25.5 cm build plate · needs split");
      }

      document.getElementById("stl-m-dims").textContent = q.x.toFixed(1) + " × " + q.y.toFixed(1) + " × " + q.z.toFixed(1) + " mm";
      document.getElementById("stl-m-vol").textContent = q.vol.toFixed(1) + " cubic cm";
      document.getElementById("stl-m-wt").textContent = "~" + q.grams + " g";
      document.getElementById("stl-m-time").textContent = q.tier;
      var pn = document.getElementById("stl-plate-note");
      if (pn) {
        var hCm = (q.z / 10).toFixed(1);
        pn.innerHTML = q.fitsX2D
          ? "<b>Bambu Lab X2D build-plate check passed:</b> Height " + hCm + " cm fits inside our <b>25.5 cm (255 mm)</b> single-piece limit."
          : "<b>Build-plate check:</b> " + exceeded.join("; ") + " — we can split &amp; join cleanly and confirm join lines first.";
      }

      document.getElementById("stl-tier-tag").textContent = "~" + q.hours + " h / part";
      if (q.askUs) {
        document.getElementById("stl-price-val").textContent = "Price on request";
        document.getElementById("stl-price-sub").textContent = isSample
          ? "Flexible TPU and specialty plastics are Price on request — drop your own .STL to request a quote."
          : "Flexible TPU and specialty plastics are Price on request — add your file sizes to the quote summary above.";
        document.getElementById("stl-breakdown").innerHTML =
          '<dt>Plastic &amp; rate</dt><dd>Price on request</dd>' +
          '<dt>Est. weight</dt><dd>~' + q.grams + ' g × ' + state.qty + '</dd>' +
          '<dt>Est. printer time</dt><dd>~' + q.hours + ' h × ' + state.qty + '</dd>';
      } else {
        document.getElementById("stl-price-val").textContent = (isSample ? "Sample price: ~$" : "About $") + q.total.toLocaleString("en-AU") + " AUD";
        document.getElementById("stl-price-sub").textContent = isSample
          ? "Example estimate for this sample in " + state.swatch.label + " (" + mat.name + ") — never sent to your quote summary."
          : (state.qty > 1
            ? "Indicative guide for " + state.qty + " parts (~$" + (q.total / state.qty).toFixed(2) + " each) in " + state.swatch.label + " (" + mat.name + ")"
            : "Indicative guide for 1 part in " + state.swatch.label + " (" + mat.name + "), before postage");

        document.getElementById("stl-breakdown").innerHTML =
          '<dt>Set-up fee</dt><dd>$' + q.setup.toFixed(2) + '</dd>' +
          '<dt>' + mat.name + ' (~' + q.grams + ' g × ' + state.qty + ')</dt><dd>$' + q.plasticCost.toFixed(2) + '</dd>' +
          '<dt>Printer time (~' + q.hours + ' h × ' + state.qty + ')</dt><dd>$' + q.timeCost.toFixed(2) + '</dd>';
      }
    }

    function loadBuffer(buffer, filename, sampleKey) {
      showErr("");
      statusMsg.hidden = true;
      try {
        var parsed = parseSTL(buffer, filename);
        state.mesh = parsed;
        state.activeSample = sampleKey || null;
        renderer.setMesh(parsed);
        updateUI();
      } catch (err) {
        showErr(err && err.message ? err.message : "Could not read that STL file.");
      }
    }

    function loadSample(key) {
      var s = SAMPLES[key] || SAMPLES.bracket;
      loadBuffer(s.build(), s.name, key);
    }

    function handleFile(file) {
      if (!file) return;
      if (!/\.stl$/i.test(file.name)) {
        showErr("Please choose a .STL 3D file (binary or ASCII). For photos or other formats, use the quote form above.");
        return;
      }
      if (file.size > 40 * 1024 * 1024) {
        showErr("File is over 40 MB. Send a link or smaller mesh in the quote form above and we will slice it for you.");
        return;
      }
      var reader = new FileReader();
      reader.onload = function () { loadBuffer(reader.result, file.name, null); };
      reader.onerror = function () { showErr("Could not read that file on this device."); };
      reader.readAsArrayBuffer(file);
    }

    // Events
    document.getElementById("stl-try-sample").addEventListener("click", function () {
      loadSample("bracket");
    });

    root.querySelectorAll(".stl-preset").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadSample(btn.dataset.sample);
      });
    });

    document.getElementById("stl-file").addEventListener("change", function (e) {
      if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
      e.target.value = "";
    });

    var drop = document.getElementById("stl-drop");
    ["dragenter", "dragover"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("drag"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("drag"); });
    });
    drop.addEventListener("drop", function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0]);
      }
    });

    swWrap.addEventListener("click", function (e) {
      var btn = e.target.closest(".stl-sw");
      if (!btn) return;
      var sw = SWATCHES[parseInt(btn.dataset.sw, 10)];
      if (!sw) return;
      state.swatch = sw;
      state.matKey = sw.mat;
      updateUI();
    });

    matSel.addEventListener("change", function () {
      state.matKey = matSel.value;
      updateUI();
    });

    infSel.addEventListener("change", function () {
      state.infillKey = infSel.value;
      updateUI();
    });

    scaleInp.addEventListener("input", function () {
      state.scale = Math.max(0.5, Math.min(2.0, parseInt(scaleInp.value, 10) / 100));
      updateUI();
    });

    var climBar = document.getElementById("stl-clim-bar");
    if (climBar) {
      climBar.addEventListener("click", function (e) {
        var b = e.target.closest("[data-stlclim]");
        if (!b) return;
        state.matKey = b.dataset.stlclim;
        updateUI();
      });
    }
    var qtyPills = document.getElementById("stl-qty-pills");
    if (qtyPills) {
      qtyPills.addEventListener("click", function (e) {
        var b = e.target.closest("[data-stlqty]");
        if (!b) return;
        state.qty = parseInt(b.dataset.stlqty, 10) || 1;
        qtyInp.value = String(state.qty);
        updateUI();
      });
    }

    qtyInp.addEventListener("input", function () {
      var q = parseInt(qtyInp.value, 10);
      state.qty = isFinite(q) && q >= 1 ? Math.min(50, q) : 1;
      updateUI();
    });

    document.getElementById("stl-z-in").addEventListener("click", function () { renderer.zoomBy(1.18); });
    document.getElementById("stl-z-out").addEventListener("click", function () { renderer.zoomBy(0.84); });
    document.getElementById("stl-z-reset").addEventListener("click", function () { renderer.resetView(); });

    useBtn.addEventListener("click", function () {
      if (!state.mesh || !state.lastQuote || state.activeSample) return;
      var q = state.lastQuote;
      var scalePct = Math.round(state.scale * 100);
      var priceLine = q.askUs
        ? "Guide price: Price on request (confirmed after reviewing file)"
        : ("Guide price: about $" + q.total.toLocaleString("en-AU") + " AUD (estimate before postage)");
      var summary =
        "STL guide: " + state.mesh.filename + " (" + scalePct + "% scale) · " +
        q.x.toFixed(1) + " x " + q.y.toFixed(1) + " x " + q.z.toFixed(1) + " mm (" +
        (q.fitsX2D ? "fits Bambu X2D" : "needs splitting > 25.5 cm") + ") · " +
        q.vol.toFixed(1) + " cubic cm, ~" + q.grams + " g, ~" + q.hours + " h (" + q.tier + ") · " +
        q.mat.name + " / " + state.swatch.label + " (" + INFILLS[state.infillKey].label + ") · Qty " + state.qty + " · " + priceLine;

      if (window.gbApplyStlEstimate) {
        window.gbApplyStlEstimate({
          filename: state.mesh.filename,
          scalePct: scalePct,
          x: q.x, y: q.y, z: q.z,
          vol: q.vol, grams: q.grams, hours: q.hours, tier: q.tier,
          fitsX2D: q.fitsX2D,
          matKey: state.matKey, matName: q.mat.name, formVal: q.mat.formVal,
          swatchLabel: state.swatch.label,
          infillLabel: INFILLS[state.infillKey].label,
          qty: state.qty, total: q.total, askUs: q.askUs,
          summary: summary
        });
        statusMsg.hidden = false;
        statusMsg.textContent = "Added to your quote summary above — check the details, then tap Open quote form with these details.";
      } else {
        location.href = "quote.html";
      }
    });

    window.gbStlLoadFile = handleFile;
    window.gbStlLoadSample = loadSample;

    updateUI();

    // Handle pending file or sample passed from lazy loader on quote.html
    var pending = window.__GB_STL_PENDING;
    window.__GB_STL_PENDING = null;
    if (pending && pending.file) {
      handleFile(pending.file);
    } else if (pending && pending.sample) {
      loadSample(pending.sample);
    } else {
      loadSample("bracket");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
