/* Granite Belt 3D — Shared Site Config, Single-Source Pricing, Licence Helper & Menu Accessibility
 * Default public build is 'proven' (commercial-licence designs only; zero browse/hidden data shipped).
 */
window.GB_SHOP_MODE = 'proven';

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     SINGLE SOURCE OF TRUTH FOR PRICING (shared by prices.html, index.html,
     shop.html, gb-order.js, gb-contact.js, and gb-stl-quote.js).
     - Confirmed plastics: PLA ($9/100g), PLA Silk/Marble ($14/100g),
       PETG ($9/100g), ASA ($14/100g).
     - Unconfirmed plastics: rate100 = null -> ALWAYS "Price on request"
       with NO dollar number and NO order total.
     ------------------------------------------------------------------------ */
  var SETUP_AUD = 15;
  var RATE_PER_HR = 4;
  var MIN_PRICE = 6;
  var BED_MM = 255; // 25.5 cm max single piece (Bambu Lab X2D)

  var PLASTICS = [
    { key: "pla",      name: "PLA",                shortLabel: "Indoor gifts & models (PLA)",    rate100: 9,    confirmed: true,  strength: 3, heat: 55,  where: "Indoors",          bestFor: "Gifts, figurines, signs, models",               finish: "Stiff",       swatches: ["#c45f36", "#2a7772", "#f2efe6"], density: 1.24, gPerHr: 19, formVal: "PLA" },
    { key: "silk",     name: "PLA Silk or Marble", shortLabel: "Glossy gift finish (Silk PLA)",  rate100: 14,   confirmed: true,  strength: 2, heat: 55,  where: "Indoors",          bestFor: "Showy gifts and decor",                         finish: "Stiff",       swatches: ["#d4af37", "#b87333", "#c0c0c0"], density: 1.24, gPerHr: 16, formVal: "PLA Silk or Marble" },
    { key: "petg",     name: "PETG",               shortLabel: "Tough everyday parts (PETG)",    rate100: 9,    confirmed: true,  strength: 4, heat: 75,  where: "Indoors or shade", bestFor: "Garden, shed and household parts (non-food)",   finish: "Slight give", swatches: ["#1b6f8a", "#f4f4f0", "#2b2b2b"], density: 1.27, gPerHr: 17, formVal: "PETG" },
    { key: "asa",      name: "ASA",                shortLabel: "Full-sun outdoor (ASA)",         rate100: 14,   confirmed: true,  strength: 4, heat: 95,  where: "Outdoors",         bestFor: "Signs and fittings in full sun",                finish: "Slight give", swatches: ["#f2efe6", "#2b2b2b", "#8a8c8b"], density: 1.07, gPerHr: 15, formVal: "ASA (outdoors)" },
    { key: "abs",      name: "ABS",                shortLabel: "Warm vehicle parts (ABS)",       rate100: null, confirmed: false, strength: 4, heat: 95,  where: "Vehicles, machinery", bestFor: "Parts that get warm",                        finish: "Slight give", swatches: ["#2b2b2b", "#f2efe6", "#3b5ba5"], density: 1.04, gPerHr: 15, formVal: "ABS" },
    { key: "tpu",      name: "TPU (rubbery)",      shortLabel: "Flexible rubbery grips (TPU)",   rate100: null, confirmed: false, strength: 3, heat: 80,  where: "Anywhere",         bestFor: "Grips, bumpers, seals, feet",                   finish: "Bends and squashes", swatches: ["#2b2b2b", "#c45f36", "#3a7d44"], density: 1.21, gPerHr: 12, formVal: "TPU (rubbery)" },
    { key: "cf_petg",  name: "Carbon PETG",        shortLabel: "Stiff brackets (Carbon PETG)",   rate100: null, confirmed: false, strength: 5, heat: 80,  where: "Workshop",         bestFor: "Stiff brackets and holders",                    finish: "Very stiff",  swatches: ["#2f3133", "#5a5d60"],           density: 1.29, gPerHr: 15, formVal: "Carbon PETG" },
    { key: "cf_nylon", name: "Carbon nylon",       shortLabel: "Heavy gears (Carbon nylon)",     rate100: null, confirmed: false, strength: 5, heat: 120, where: "Machinery",        bestFor: "Hard-working machine parts",                    finish: "Very stiff",  swatches: ["#26282a", "#46494c"],           density: 1.18, gPerHr: 13, formVal: "Carbon nylon" },
    { key: "pc",       name: "Polycarbonate",      shortLabel: "High-impact (Polycarbonate)",    rate100: null, confirmed: false, strength: 5, heat: 115, where: "Workshop",         bestFor: "Tough clear or heat-resistant parts",           finish: "Tough, slight give", swatches: ["#dfe9ec", "#2b2b2b"],   density: 1.20, gPerHr: 14, formVal: "Polycarbonate" }
  ];

  var EXAMPLES = [
    { name: "Gate latch",               desc: "PETG, about 25 g, 1.5 h",       matKey: "petg", grams: 25, hours: 1.5, qty: 1 },
    { name: "Phone stand",              desc: "PLA, about 40 g, 2 h",          matKey: "pla",  grams: 40, hours: 2,   qty: 1 },
    { name: "Shed shelf bracket",       desc: "ASA, about 80 g, 4 h",          matKey: "asa",  grams: 80, hours: 4,   qty: 1 },
    { name: "Ute canopy clip, set of 4",desc: "ASA, about 15 g each, 1 h each",matKey: "asa",  grams: 15, hours: 1,   qty: 4 }
  ];

  var SIZE_SCALE = { small: 0.75, std: 1, large: 1.25, max: 0 };

  function getPlastic(idOrIdx) {
    if (typeof idOrIdx === "number") return PLASTICS[idOrIdx] || PLASTICS[0];
    var k = String(idOrIdx || "").toLowerCase();
    for (var i = 0; i < PLASTICS.length; i++) {
      if (PLASTICS[i].key === k || PLASTICS[i].name.toLowerCase() === k) return PLASTICS[i];
    }
    return null;
  }

  function ownMatKey(own) {
    var u = String(own || "").toUpperCase();
    if (u.indexOf("ASA") > -1) return "asa";
    if (u.indexOf("SILK") > -1 || u.indexOf("MARBLE") > -1) return "silk";
    if (u.indexOf("PETG") > -1) return "petg";
    if (u.indexOf("TPU") > -1) return "tpu";
    return "pla";
  }

  function calcCustom(matIdOrIdx, grams, hours, qty) {
    var m = getPlastic(matIdOrIdx);
    var q = Math.max(1, parseInt(qty, 10) || 1);
    var g = Math.max(0, Number(grams) || 0);
    var h = Math.max(0, Number(hours) || 0);
    if (!m || !m.confirmed || m.rate100 == null) {
      return {
        confirmed: false,
        plasticObj: m,
        label: "Price on request",
        setup: null,
        plastic: null,
        time: null,
        total: null
      };
    }
    var plasticCost = (m.rate100 * g / 100) * q;
    var timeCost = RATE_PER_HR * h * q;
    var total = Math.round(SETUP_AUD + plasticCost + timeCost);
    return {
      confirmed: true,
      plasticObj: m,
      label: "$" + total.toLocaleString("en-AU"),
      setup: SETUP_AUD,
      plastic: plasticCost,
      time: timeCost,
      total: total
    };
  }

  function calcCatalogue(base, sizeKey, matKey, grams, own) {
    var b = Number(base) || 0;
    if (!(b > 0)) return null;
    var s = SIZE_SCALE[sizeKey != null ? sizeKey : "std"];
    if (!s) return null; // 'max' -> Price on request
    var baseKey = ownMatKey(own);
    var targetKey = matKey || baseKey;
    var mTarget = getPlastic(targetKey);
    if (!mTarget || !mTarget.confirmed || mTarget.rate100 == null) return null; // unconfirmed plastic -> Price on request
    var mBase = getPlastic(baseKey);
    var baseRate = (mBase && mBase.confirmed && mBase.rate100 != null) ? mBase.rate100 : 9;
    var set = Math.min(SETUP_AUD, b * 0.55);
    var f = Math.pow(s, 2.5);
    var extra = Math.max(0, mTarget.rate100 - baseRate) * (Number(grams) || 0) / 100;
    return Math.max(Math.min(MIN_PRICE, b), Math.round(set + (b - set) * f + extra * f));
  }

  window.GB_PRICING = {
    SETUP_AUD: SETUP_AUD,
    RATE_PER_HR: RATE_PER_HR,
    MIN_PRICE: MIN_PRICE,
    BED_MM: BED_MM,
    PLASTICS: PLASTICS,
    EXAMPLES: EXAMPLES,
    getPlastic: getPlastic,
    ownMatKey: ownMatKey,
    calcCustom: calcCustom,
    calcCatalogue: calcCatalogue,
    rateLabel: function (m) {
      return (m && m.confirmed && m.rate100 != null) ? ("$" + m.rate100 + "/100 g") : "Price on request";
    },
    rateShort: function (m) {
      return (m && m.confirmed && m.rate100 != null) ? ("$" + m.rate100) : "Price on request";
    }
  };

  /* ------------------------------------------------------------------------
     LICENCE ATTRIBUTION HELPER
     ------------------------------------------------------------------------ */
  var LIC_META = {
    "CC-BY": { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/", note: "Commercial prints allowed with maker attribution." },
    "CC BY": { label: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/", note: "Commercial prints allowed with maker attribution." },
    "CC-BY-SA": { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/", note: "Commercial prints allowed with maker attribution. ShareAlike applies if the digital design is adapted." },
    "CC BY-SA": { label: "CC BY-SA 4.0", url: "https://creativecommons.org/licenses/by-sa/4.0/", note: "Commercial prints allowed with maker attribution. ShareAlike applies if the digital design is adapted." },
    "CC0": { label: "CC0 1.0 Public Domain", url: "https://creativecommons.org/publicdomain/zero/1.0/", note: "Public domain dedication (commercial prints allowed)." },
    "Public Domain": { label: "Public Domain", url: "https://creativecommons.org/publicdomain/mark/1.0/", note: "Public domain (commercial prints allowed)." },
    "CC-BY-ND": { label: "CC BY-ND 4.0", url: "https://creativecommons.org/licenses/by-nd/4.0/", note: "Commercial prints allowed UNMODIFIED only (Standard size only; no resizing)." },
    "Cults CU": { label: "Cults Commercial Use", url: "https://cults3d.com/en/licenses#cults_cu", note: "Cults Commercial Use licence (selling physical prints allowed with maker credit)." },
    "MIT": { label: "MIT License", url: "https://opensource.org/license/mit", note: "Open MIT licence (commercial prints allowed with copyright/maker credit)." },
    "BSD": { label: "BSD License", url: "https://opensource.org/license/bsd-3-clause", note: "Open BSD licence (commercial prints allowed with maker credit)." },
    "GPL": { label: "GNU GPL", url: "https://www.gnu.org/licenses/gpl-3.0.en.html", note: "Open GPL licence (commercial physical prints allowed with maker credit)." },
    "GNU - LGPL": { label: "GNU LGPL", url: "https://www.gnu.org/licenses/lgpl-3.0.en.html", note: "Open LGPL licence (commercial physical prints allowed with maker credit)." },
    "Paid Commercial License (Thangs)": { label: "Cinderwing3D Commercial License (Thangs)", url: "https://thangs.com/designer/Cinderwing3D", note: "Printed by Granite Belt 3D under active commercial licence." }
  };
  window.gbShopMode = function () { return window.GB_SHOP_MODE === "browse" ? "browse" : "proven"; };
  window.gbLicMeta = function (lic) {
    return LIC_META[lic] || { label: lic || "Unknown", url: "", note: "" };
  };
  window.gbEscHtml = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };
  var COMPAT_BRANDS = [
    ["IKEA Skadis", /\b(?:ikea\s+)?sk[a\u00e5]dis\b/i],
    ["IKEA", /\bikea\b|\bkallax\b|\black\s+table\b|\bbekv[a\u00e4]m\b|\bvesken\b/i],
    ["Makita", /\bmakita\b/i], ["DeWalt", /\bdewalt\b/i], ["Ryobi", /\bryobi\b/i],
    ["Milwaukee", /\bmilwaukee\b|\bpackout\b/i], ["Bosch", /\bbosch\b/i], ["Festool", /\bfestool\b|\bsystainer\b/i],
    ["Parkside", /\bparkside\b/i], ["Einhell", /\beinhell\b/i], ["Worx", /\bworx\b/i], ["Dremel", /\bdremel\b/i],
    ["Karcher", /\bk[a\u00e4]rcher\b/i], ["Dyson", /\bdyson\b/i], ["Nespresso", /\bnespresso\b/i],
    ["Breville", /\bbreville\b/i], ["KitchenAid", /\bkitchenaid\b/i], ["Keurig", /\bkeurig\b/i],
    ["SodaStream", /\bsodastream\b/i], ["Thermomix", /\bthermomix\b/i], ["Tupperware", /\btupperware\b/i],
    ["Pyrex", /\bpyrex\b/i], ["Bambu Lab", /\bbambu(?:\s+lab)?\b/i], ["Prusa", /\bprusa\b/i],
    ["Creality", /\bcreality\b|\bender[\s-]?[2356]\b/i], ["Voron", /\bvoron\b/i],
    ["Apple", /\bapple\b|\biphone\b|\bipad\b|\bmacbook\b|\bairpods\b|\bairtag\b|\bmagsafe\b/i],
    ["Samsung", /\bsamsung\b|\bgalaxy\s+(?:s\d|watch|buds|tab)\b/i], ["GoPro", /\bgopro\b/i],
    ["Insta360", /\binsta360\b/i], ["DJI", /\bdji\b/i],
    ["Nintendo Switch", /\bnintendo\b|\bswitch\s+(?:dock|joycon|joy-?con|controller|grip|cartridge|game|stand|holder|case)\b/i],
    ["PlayStation", /\bplaystation\b|\bps[45]\b|\bdualsense\b/i], ["Xbox", /\bxbox\b/i],
    ["Steam Deck", /\bsteam\s*deck\b/i], ["Logitech", /\blogitech\b|\bg305\b/i], ["Sony", /\bsony\b/i],
    ["Canon", /\bcanon\b/i], ["Nikon", /\bnikon\b/i], ["Sonos", /\bsonos\b/i],
    ["Philips Hue", /\bphilips\s+hue\b/i], ["Ubiquiti", /\bubiquiti\b|\bunifi\b/i], ["Synology", /\bsynology\b/i],
    ["Garmin", /\bgarmin\b/i], ["Elgato", /\belgato\b|\bstream\s*deck\b/i], ["Lenovo", /\blenovo\b|\bthinkcentre\b/i],
    ["Roomba", /\broomba\b|\broborock\b/i], ["Kindle", /\bkindle\b/i], ["Meta Quest", /\boculus\b|\bquest\s*[23]\b/i],
    ["Kinect", /\bkinect\b/i], ["Cricut", /\bcricut\b/i], ["Leatherman", /\bleatherman\b/i],
    ["Gardena", /\bgardena\b/i], ["Thule", /\bthule\b/i], ["Coleman", /\bcoleman\b/i], ["CamelBak", /\bcamelbak\b/i],
    ["Shure", /\bshure\b/i], ["Rode", /\brode\s+wireless\b/i], ["Sennheiser", /\bsennheiser\b/i],
    ["JBL", /\bjbl\b/i], ["Fitbit", /\bfitbit\b/i], ["Segway", /\bsegway\b|\bninebot\b/i],
    ["Arduino", /\barduino\b/i], ["Raspberry Pi", /\braspberry\s*pi\b/i], ["TP-Link", /\btp-?link\b/i],
    ["NVIDIA Jetson", /\bjetson\b/i], ["Wera", /\bwera\b/i], ["Knipex", /\bknipex\b/i], ["Wiha", /\bwiha\b/i],
    ["Stanley", /\bstanley\s+(?:workmaster|organizer|organiser|wirestripper|fatmax|tool|case|box)\b/i],
    ["Fluke", /\bfluke\b/i], ["Vallejo", /\bvallejo\b/i], ["Citadel", /\bcitadel\b/i], ["Army Painter", /\barmy\s+painter\b/i],
    ["Gillette", /\bgill?ette\b/i], ["Henson", /\bhenson\s+razor\b/i], ["Traxxas", /\btraxxas\b|\btrx-?4\b/i],
    ["Victorinox", /\bvictorinox\b/i], ["Quad Lock", /\bquad\s*lock\b/i], ["Blink", /\bblink\s+sync\b/i],
    ["Amazon Echo", /\balexa\b|\becho\s+dot\b/i], ["OnePlus", /\boneplus\b/i], ["Huawei", /\bhuawei\b/i]
  ];
  window.gbCompatBrands = function (title) {
    var t = String(title || ""), out = [];
    for (var i = 0; i < COMPAT_BRANDS.length; i++) {
      if (COMPAT_BRANDS[i][1].test(t) && out.indexOf(COMPAT_BRANDS[i][0]) === -1) out.push(COMPAT_BRANDS[i][0]);
    }
    return out;
  };
  var DISPLAY_TITLE_OVERRIDES = {
    "&lt;font color=#38B0DE&gt;-==- Proudly Presents": "I Love You Decorative Sign",
    "<font color=#38B0DE>-==- Proudly Presents": "I Love You Decorative Sign",
    "Multi part - gCreate Official Rocket Ship": "Multi part - gCreate Rocket Ship",
    "gCreate Official Rocket Ship": "gCreate Rocket Ship",
    "Raspberry Pi Official Touchscreen Case": "Touchscreen Case Compatible with Raspberry Pi 7-inch",
    "Pop socket universal holder": "Mount Compatible with PopSocket",
    "Quadlock Popsocket adapter": "Adapter Compatible with Quad Lock & PopSocket",
    "Clamp on desk cup holder for Stanley/Yeti tumblers": "Clamp-On Desk Cup Holder Compatible with Stanley/Yeti Tumblers",
    "Collection of Altoids Organizers": "Pocket Tin Organizer Inserts (Compatible with Altoids Tins)",
    "Altoids Tin Paint Palette": "Pocket Tin Paint Palette Insert (Compatible with Altoids Tin)",
    "4 Jar Tamiya Paint Rack": "4-Jar Paint Rack Compatible with Tamiya",
    "Tamiya Cement with Brush Holder": "Cement Bottle Holder Compatible with Tamiya",
    "Tamiya Extra Thin Cement Holder": "Extra Thin Cement Holder Compatible with Tamiya",
    "Tamiya 1/14 Grand Hauler speaker mount": "1/14 RC Speaker Mount Compatible with Tamiya Grand Hauler",
    "Servo holder - Tamiya CC01": "Servo Holder Compatible with Tamiya CC01",
    "RC 1/14 - Tamiya Truck Mounting plate for coupling servo": "1/14 RC Servo Mounting Plate Compatible with Tamiya",
    "Tamiya TT01 High angle steering ARM": "Steering Arm Compatible with Tamiya TT01",
    "Carrera Slot Car Controller Holder": "Slot Car Controller Holder Compatible with Carrera",
    "High clearance rock sliders for TRX-4 Bronco": "High-Clearance RC Rock Sliders Compatible with Traxxas TRX-4"
  };
  window.gbDisplayTitle = function (title) {
    var t = String(title || "").trim();
    if (!t) return t;
    if (DISPLAY_TITLE_OVERRIDES[t]) return DISPLAY_TITLE_OVERRIDES[t];
    if (/\bcompatible\s+with\b/i.test(t)) return t;
    var brands = window.gbCompatBrands(t);
    if (!brands.length) return t;
    return t + " (Compatible with " + brands.slice(0, 2).join(" / ") + ")";
  };
  window.gbLicHtml = function (opts) {
    var esc = window.gbEscHtml;
    var lic = opts.lic || "";
    var maker = opts.maker || "Original maker";
    var url = opts.url || "";
    var name = opts.name || "";
    var resized = !!opts.resized;
    var isGift = !!opts.gift;
    var meta = window.gbLicMeta(lic);
    var isPm = lic === "Paid Commercial License (Thangs)" || /cinderwing3d/i.test(maker);
    var parts = [];
    if (isPm) {
      parts.push("<strong>Design by Cinderwing3D</strong> \u00b7 Printed by Granite Belt 3D under licence");
    } else {
      parts.push("<strong>Design credit:</strong> " + (name ? "\u201c" + esc(name) + "\u201d by " : "") + esc(maker));
    }
    if (url && /^https?:\/\//i.test(url)) {
      parts.push('<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">Source page</a>');
    }
    if (lic) {
      if (meta.url) {
        parts.push('Licence: <a href="' + esc(meta.url) + '" target="_blank" rel="noopener noreferrer">' + esc(meta.label) + "</a>");
      } else {
        parts.push("Licence: " + esc(meta.label));
      }
    }
    if (!isGift) {
      parts.push(resized ? "printed at your chosen size" : "printed unmodified");
    } else {
      parts.push("Idea preview only (Gift only \u2014 not for sale)");
    }
    var out = parts.join(" \u00b7 ") + ".";
    if (meta.note && !isGift) out += ' <span class="gq-lic-note">' + esc(meta.note) + "</span>";
    return out;
  };

  /* ------------------------------------------------------------------------
     GLOBAL MOBILE/TABLET MENU FOCUS & INERT GUARD (runs on EVERY page!)
     Keeps closed off-screen #menu inert below 1100px so keyboard Tab never
     disappears into hidden nav links.
     ------------------------------------------------------------------------ */
  function bindGlobalMenuInert() {
    var nav = document.getElementById("menu");
    if (!nav || !window.matchMedia) return;
    var mq = window.matchMedia("(min-width:960px)");
    function sync() {
      var closed = !mq.matches && !nav.classList.contains("open");
      nav.inert = closed;
      if (closed) nav.setAttribute("aria-hidden", "true");
      else nav.removeAttribute("aria-hidden");
    }
    sync();
    if (mq.addEventListener) mq.addEventListener("change", sync);
    else if (mq.addListener) mq.addListener(sync);
    new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ["class"] });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindGlobalMenuInert);
  } else {
    bindGlobalMenuInert();
  }

  /* ------------------------------------------------------------------------
     DEFERRED OFFLINE SERVICE WORKER REGISTRATION (runs on EVERY page!)
     Waits until after window load + 650 ms so cold phone first load suffers
     zero extra bandwidth or main-thread contention, then registers sw.js and
     asks it to cache the current page's already-loaded images from HTTP cache.
     ------------------------------------------------------------------------ */
  function registerOfflineSw() {
    if (!("serviceWorker" in navigator) || !window.isSecureContext) return;
    function sendPageImages(worker) {
      if (!worker || typeof worker.postMessage !== "function") return;
      try {
        var seen = {}, urls = [];
        var imgs = document.querySelectorAll("img");
        for (var i = 0; i < imgs.length; i++) {
          var src = imgs[i].currentSrc || imgs[i].getAttribute("src") || "";
          if (!src || src.indexOf("data:") === 0 || src.indexOf("blob:") === 0) continue;
          var abs = new URL(src, location.href).href;
          if (!seen[abs]) { seen[abs] = 1; urls.push(abs); }
        }
        var vids = document.querySelectorAll("video[poster]");
        for (var j = 0; j < vids.length; j++) {
          var psrc = vids[j].getAttribute("poster") || "";
          if (!psrc || psrc.indexOf("data:") === 0 || psrc.indexOf("blob:") === 0) continue;
          var pabs = new URL(psrc, location.href).href;
          if (!seen[pabs]) { seen[pabs] = 1; urls.push(pabs); }
        }
        if (urls.length) worker.postMessage({ type: "GB3D_CACHE_PAGE", urls: urls });
      } catch (e) {}
    }
    function start() {
      setTimeout(function () {
        try {
          navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {});
          navigator.serviceWorker.ready.then(function (reg) {
            sendPageImages(navigator.serviceWorker.controller || (reg && reg.active));
          }).catch(function () {});
        } catch (e) {}
      }, 650);
    }
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
  }
  registerOfflineSw();
})();
/* Large-text switch: adds "gb-lt" to <html> only when the visitor's text is at least 1.3x normal
   (browser text-size setting or phone text zoom). Layout relaxations hang off this class, so the
   normal-size shop is never changed by them. */
(function () {
  var root = document.documentElement, probe = null;
  function apply() {
    var px = parseFloat(getComputedStyle(root).fontSize) || 16;
    if (probe) px = Math.max(px, probe.offsetHeight || 0);
    root.classList.toggle("gb-lt", px / 16 >= 1.3);
    root.classList.toggle("gb-mt", px / 16 >= 1.15);
  }
  function watch() {
    if (probe || !document.body) return;
    probe = document.createElement("div");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:absolute;left:0;top:0;width:1px;height:1em;font-size:1rem;visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
    if ("ResizeObserver" in window) new ResizeObserver(apply).observe(probe);
    apply();
  }
  apply();
  if (document.body) watch(); else document.addEventListener("DOMContentLoaded", watch);
  window.addEventListener("resize", apply);
})();

/* Round 4: large-text layout. Rules start with html.gb-lt (text 1.3x or more) or html.gb-mt (1.15x or
   more). The one html:not(.gb-mt) rule keeps words whole at normal size, as they were before the large-text work.
   Narrow side-by-side boxes drop to fewer columns so long words stay whole. */
(function () {
  var st = document.createElement("style");
  st.id = "gb-lt-r4";
  st.textContent = [
    "html.gb-lt :is(.gb-depts-grid,.ap-depts-grid,.doors,.lz-grid4,.pgrid,.why,.specs,.steps,.w2-pl){grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr))!important}",
    "html.gb-lt :is(.ap-how,.ap-go,.wy3){grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr))!important}",
    "html.gb-lt .ap-how li{overflow-wrap:break-word}",
    "html.gb-lt .stl-metrics{grid-template-columns:repeat(auto-fit,minmax(min(100%,6.5rem),1fr))!important}",
    "html.gb-lt .w2-three{grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr))!important}",
    "html.gb-mt .w2-three li{flex-wrap:wrap}",
    "html.gb-mt .w2-three b{flex:none;min-width:min-content!important}",
    "html.gb-lt .w2-three span{flex:1 1 7.5rem;overflow-wrap:break-word}",
    "html.gb-mt .w2-chip{flex-wrap:wrap;overflow-wrap:break-word}",
    "html.gb-lt .cat6-card .cr{overflow-wrap:break-word}",
    "html.gb-lt .w2-pl a{align-content:flex-start}",
    "html.gb-lt .w2-pl b{flex:1 1 7.5rem}",
    "html.gb-lt :is(.w2-wh,.w2-ht){flex:0 1 auto;white-space:normal}",
    "html.gb-mt .w2-plf>summary{flex-wrap:wrap}",
    "html.gb-mt .w2-plf>summary>span{flex:0 1 auto;min-width:min-content;overflow-wrap:normal}",
    "html.gb-mt [data-total]{white-space:nowrap!important;overflow-wrap:normal!important;flex:none}",
    "html.gb-lt .w2-ways a{grid-template-columns:auto minmax(0,1fr)!important;gap:8px;padding-right:6px}",
    "html.gb-lt .w2-ways a>:last-child:not(span){grid-column:2}",
    "html.gb-lt .w2-ways small{letter-spacing:-.015em}",
    "html.gb-lt .w2-quo h3{font-size:1.06rem!important}",
    "html.gb-lt #pick .sh{grid-template-columns:minmax(0,1fr)!important}",
    "html.gb-lt .pm-spot a span{max-width:calc(100% - 8px)!important;padding:4px 6px!important}",
    "html.gb-lt .pm-spot a span b{font-size:min(1em,calc((100vw - 60px)/21))!important;line-height:1.2;overflow-wrap:normal!important}",
    "@media (max-width:1200px){",
    "html.gb-lt .ptab tr.prow{display:flex!important;flex-direction:column;align-items:flex-start;gap:4px;padding:14px}",
    "html.gb-lt .ptab tr.prow>*{display:block!important;width:auto;max-width:100%;padding:0!important;border:0}",
    "html.gb-lt .ptab tr.prow>:is(td:nth-child(4),td:nth-child(5),td:nth-child(6)){display:none!important}",
    "html.gb-lt .ptab tr.prow .pp{white-space:normal}",
    "}",
    "@media (max-width:1100px){",
    "html.gb-lt .qh2{grid-template-columns:minmax(0,1fr)!important}",
    "html.gb-lt .cat6-grid{grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr))!important}",
    "}",
    "@media (min-width:900px) and (max-width:1200px){",
    "html.gb-lt .pz h1{font-size:60px!important}",
    "}",
    "@media (max-width:420px){",
    "html.gb-lt .ght h1{font-size:14.6vw!important}",
    "html.gb-lt .w3t{padding:14px 10px!important}",
    "}",
    "html.gb-lt .ghm b:not([data-total]){white-space:normal!important;overflow-wrap:normal}",
    "html.gb-lt .w2-ways a>em:last-child{display:none!important}",
    "html.gb-lt .w2-cus .w2go{position:static!important;order:9;align-self:flex-start}",
    "html.gb-lt .ap-c li::before{width:1.3125rem;height:1.3125rem}",
    "html.gb-lt .ap-c li{padding-left:1.8rem}",
    "html.gb-lt .w2-ways a::before{width:1.75rem;height:1.75rem}",
    "html.gb-lt :is(#qf,#gq-photo){grid-template-columns:repeat(auto-fit,minmax(min(100%,10rem),1fr))!important}",
    "html.gb-lt .qph .tip ul{column-count:1!important}",
    "html.gb-mt .ap-how{grid-template-columns:repeat(auto-fit,minmax(min(100%,9rem),1fr))!important}",
    "html:not(.gb-mt) :is(.ap-c h2,.ptab th,.ptab td,.w2-plf>summary>span){overflow-wrap:normal!important}",
    "html.gb-mt:not(.gb-lt) .ptab tbody th{font-size:16px!important}",
    "html.gb-mt .stl-swatches{grid-template-columns:repeat(auto-fill,minmax(min(100%,6.6rem),1fr))}"
  ].join("\n");
  function put() { (document.head || document.documentElement).appendChild(st); }
  put();
  document.addEventListener("DOMContentLoaded", put);
})();
