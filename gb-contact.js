/* Granite Belt 3D: central quote-form link builder.
   No personal email or phone is published on this site.
   Requests go through the private Google Form (plain link in a new tab), pre-filled ONLY with print/job details (never name or contact info).
   ZERO silent truncation: if a bag list is too long for one Google Form link, it splits cleanly into complete batch links AND gives a short copyable full list. */
window.GB_CONTACT = {
  endpoint: "",
  email: "",
  phone: "",
  formUrl: "https://docs.google.com/forms/d/e/1FAIpQLSfeZtIzhlVvFi0fSZ4Q_98S_zJW7muOOvnYgh0ZEXhceCNq4g/viewform",
  fields: { print: "entry.384548161", size: "entry.2099103498", matCol: "entry.2022928270", qty: "entry.1959060174" }
};
(function () {
  "use strict";
  var C = window.GB_CONTACT, MAX_URL = 1800;
  function copy(t) { try { return navigator.clipboard.writeText(t).then(function () { return true }, function () { return false }) } catch (e) { return Promise.resolve(false) } }
  function clean(s) { return String(s || "").replace(/\s+/g, " ").trim() }
  /* Shorten long notes by whole characters, so an emoji or an accented letter is never cut in half.
     maxLink also keeps them short enough for one link, because an emoji takes far more room there than a letter. */
  function shorten(s, maxChars, maxLink) {
    var ch = typeof Intl !== "undefined" && Intl.Segmenter
      ? Array.from(new Intl.Segmenter("en", { granularity: "grapheme" }).segment(s), function (x) { return x.segment })
      : Array.from(s);
    var size = function (c) { return new URLSearchParams([["", c]]).toString().length - 1 };
    var used = 0, n = 0;
    while (n < ch.length && n < maxChars && used + size(ch[n]) <= maxLink) used += size(ch[n++]);
    return n < ch.length ? ch.slice(0, n).join("") + " ... (tap Copy summary text for full notes)" : s;
  }
  var SIZES = { small: "Small (75%)", std: "Standard", large: "Large (125%)", max: "Biggest (up to 25.5 cm)" };
  var MATS = { pla: "Indoors (PLA)", silk: "Indoors silk (PLA Silk)", petg: "Everyday tough (PETG)", asa: "Outdoors (ASA)", tpu: "Tough Flex TPU (Price on request)", other: "Other / flexible (Price on request)" };
  function ownMat(own) { return window.GB_PRICING ? window.GB_PRICING.ownMatKey(own) : "pla"; }

  function fmtSize(x) { return x.cm ? x.cm + " cm tall" : (SIZES[x.nd ? "std" : x.size] || x.size || "Standard") }
  function fmtMat(x) { return (x.col || "Our colour pick") + ", " + (MATS[x.mat] || x.mat || "Indoors (PLA)") }
  function fmtName(x) { return clean(x.name) + (x.cid ? " (#" + x.cid + ")" : x.id ? " (#" + x.id + ")" : "") }

  function buildBatchUrl(slice, startIdx, totalCount, batchNo, batchTotal, notes) {
    var base = C.formUrl, F = C.fields, multi = totalCount > 1;
    var prefix = batchTotal > 1 ? "[Part " + batchNo + " of " + batchTotal + "] " : "";
    var prints = prefix + slice.map(function (x, i) { return (multi ? (startIdx + i + 1) + ". " : "") + fmtName(x) }).join("; ") + (notes ? " | Notes: " + notes : "");
    var sizes = slice.map(function (x, i) { return (multi ? (startIdx + i + 1) + ". " : "") + fmtSize(x) }).join("; ");
    var mats = slice.map(function (x, i) { return (multi ? (startIdx + i + 1) + ". " : "") + fmtMat(x) }).join("; ");
    var qtys = multi ? slice.map(function (x, i) { return (multi ? (startIdx + i + 1) + ". " : "") + (+x.qty || 1) }).join("; ") : String(+slice[0].qty || 1);
    var p = new URLSearchParams();
    p.set("usp", "pp_url");
    p.set(F.print, prints);
    p.set(F.size, sizes);
    p.set(F.matCol, mats);
    p.set(F.qty, qtys);
    return base + "?" + p.toString();
  }

  /* Build pre-filled Google Form URL for custom / .STL / personalised quote requests (never carries personal name or contact info). */
  window.gbCustomFormUrl = function (d) {
    var base = C.formUrl, F = C.fields;
    if (!d) return base;
    var bits = [];
    if (d.how) bits.push("[" + clean(d.how) + "]");
    if (d.part) bits.push(clean(d.part));
    if (d.delivery) bits.push("Delivery: " + clean(d.delivery));
    if (d.hasFiles) bits.push("Has photos or .STL file ready to send on reply");
    var printVal = bits.join(" | ");
    if (!printVal && !d.size && !d.mat && !d.col) return base;

    var sizeVal = clean(d.size) || "Standard (confirmed in quote)";
    var matVal = clean(d.mat) || "Not sure — suggest one";
    var colVal = clean(d.col) || "Our pick (confirmed in quote)";
    var matColVal = matVal + " — " + colVal;
    var qtyVal = String(Math.max(1, Math.min(99, parseInt(d.qty, 10) || 1)));

    function makeUrl(pv) {
      var p = new URLSearchParams();
      p.set("usp", "pp_url");
      p.set(F.print, pv);
      p.set(F.size, sizeVal);
      p.set(F.matCol, matColVal);
      p.set(F.qty, qtyVal);
      return base + "?" + p.toString();
    }

    var u = makeUrl(printVal);
    if (u.length <= MAX_URL) return u;
    return makeUrl(shorten(printVal, 650, 1100));
  };

  /* Full copyable plain-text list covering EVERY bag item with zero truncation */
  window.gbCopyList = function (items) {
    if (!items || !items.length) return "";
    var list = Array.isArray(items) ? items : [items];
    var total = 0, hasUnpriced = false, hasEst = false;
    var lines = list.map(function (x, i) {
      var q = +x.qty || 1;
      var lp = window.gbPrice ? window.gbPrice(x.base, x.nd ? "std" : x.size, x.mat, x.g, x.own) : null;
      if (lp && lp > 0) {
        total += lp * q;
        if ((!x.nd && x.size !== "std") || (x.mat && x.mat !== ownMat(x.own))) hasEst = true;
      } else {
        hasUnpriced = true;
      }
      var pStr = (lp && lp > 0) ? ("Guide: about $" + (lp * q)) : "Price on request";
      return (i + 1) + ". " + fmtName(x) + " | " + fmtSize(x) + " | " + fmtMat(x) + " | Qty: " + q + " | " + pStr;
    });
    if (hasUnpriced) {
      lines.push("Order total: Price on request (confirmed in your quote before printing).");
    } else if (total > 0) {
      lines.push("Guide total (before postage): about $" + total.toLocaleString("en-AU") + (hasEst ? " (est.)" : ""));
    }
    lines.push("Payment, ABN, business name and turnaround are confirmed in your quote.");
    return lines.join("\n");
  };

  /* Build complete, un-truncated Google Form link(s) for quote bag items. */
  window.gbFormParts = function (items, notes) {
    var base = C.formUrl;
    /* typed notes go with the first link; a very long note says so instead of being cut off quietly */
    notes = shorten(clean(notes), 400, 900);
    if (!items || !items.length) return { split: false, totalItems: 0, parts: [{ index: 1, total: 1, from: 0, to: 0, url: base, items: [] }], copyText: "" };
    var list = Array.isArray(items) ? items : [items];
    var singleUrl = buildBatchUrl(list, 0, list.length, 1, 1, notes);
    if (singleUrl.length <= MAX_URL) {
      return {
        split: false,
        totalItems: list.length,
        parts: [{ index: 1, total: 1, from: 1, to: list.length, url: singleUrl, items: list }],
        copyText: window.gbCopyList(list)
      };
    }
    var chunks = [], pos = 0;
    while (pos < list.length) {
      var end = pos + 1;
      while (end < list.length) {
        var testUrl = buildBatchUrl(list.slice(pos, end + 1), pos, list.length, chunks.length + 1, 9, chunks.length ? "" : notes);
        if (testUrl.length > MAX_URL) break;
        end++;
      }
      chunks.push({ from: pos + 1, to: end, startIdx: pos, items: list.slice(pos, end) });
      pos = end;
    }
    var parts = chunks.map(function (ch, idx) {
      return {
        index: idx + 1,
        total: chunks.length,
        from: ch.from,
        to: ch.to,
        url: buildBatchUrl(ch.items, ch.startIdx, list.length, idx + 1, chunks.length, idx ? "" : notes),
        items: ch.items
      };
    });
    return {
      split: parts.length > 1,
      totalItems: list.length,
      parts: parts,
      copyText: window.gbCopyList(list)
    };
  };

  window.gbFormUrl = function (items) {
    return window.gbFormParts(items).parts[0].url;
  };

  window.gbSend = {
    mode: "form", open: true, copy: copy,
    formUrl: C.formUrl
  };
})();
