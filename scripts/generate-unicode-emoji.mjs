#!/usr/bin/env node
// Generates a complete Unicode/CLDR-based emoji metadata JSON for the dashboard.
// Output: public/unicode-emoji-meta.json
// No external dependencies; fetches official Unicode and CLDR JSON.

/*
Requirements implemented:
- Source A: Unicode emoji-test.txt (groups, subgroups, sequences)
- Source B: CLDR annotations (names + keywords)
- Include single emojis, ZWJ sequences, flags, skin tones, gender/person variants.
- Fields per entry: char, name, keywords, group, subgroup, skins (optional)
- Validations: duplicates, categories present, includes ZWJ + flags, skin tone linkage, names/keywords
*/

const DEFAULT_UNICODE_VERSION = '15.1';

const REQUIRED_GROUPS = [
  'Smileys & Emotion',
  'People & Body',
  'Animals & Nature',
  'Food & Drink',
  'Activities',
  'Travel & Places',
  'Objects',
  'Symbols',
  'Flags',
];

const GROUP_TO_CATEGORY_KEY = new Map([
  ['Smileys & Emotion', 'smileys'],
  ['People & Body', 'people'],
  ['Animals & Nature', 'animals'],
  ['Food & Drink', 'food'],
  ['Activities', 'activities'],
  ['Travel & Places', 'travel'],
  ['Objects', 'objects'],
  ['Symbols', 'symbols'],
  ['Flags', 'flags'],
]);

const TONE_POINTS = new Set(['1F3FB', '1F3FC', '1F3FD', '1F3FE', '1F3FF']);

async function main() {
  const args = Object.fromEntries(process.argv.slice(2).map(a => {
    const [k, v] = a.replace(/^--/, '').split('=');
    return [k, v === undefined ? true : v];
  }));
  const version = String(args.version || DEFAULT_UNICODE_VERSION);
  const validateOnly = Boolean(args.validate);

  const fs = await import('node:fs');
  const path = await import('node:path');

  // Ensure global fetch (Node 18+)
  if (typeof fetch !== 'function') {
    console.error('This script requires Node.js >= 18 with global fetch support.');
    process.exit(1);
  }

  const outDir = 'public';
  const outFile = path.join(outDir, 'unicode-emoji-meta.json');

  // Fetch sources
  const emojiTestUrl = `https://unicode.org/Public/emoji/${version}/emoji-test.txt`;
  const cldrAnnUrl = 'https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-annotations-full/annotations/en/annotations.json';
  const cldrAnnDerUrl = 'https://raw.githubusercontent.com/unicode-org/cldr-json/main/cldr-json/cldr-annotations-derived-full/annotationsDerived/en/annotationsDerived.json';

  console.log(`[emoji] Unicode version: ${version}`);
  console.log(`[emoji] Fetching: ${emojiTestUrl}`);
  const emojiTestRes = await fetch(emojiTestUrl);
  if (!emojiTestRes.ok) {
    console.error(`[emoji] Failed to fetch emoji-test.txt: ${emojiTestRes.status} ${emojiTestRes.statusText}`);
    process.exit(1);
  }
  const emojiTestTxt = await emojiTestRes.text();

  console.log(`[emoji] Fetching: ${cldrAnnUrl}`);
  const annRes = await fetch(cldrAnnUrl);
  if (!annRes.ok) {
    console.error(`[emoji] Failed to fetch CLDR annotations: ${annRes.status} ${annRes.statusText}`);
    process.exit(1);
  }
  const annJson = await annRes.json();

  console.log(`[emoji] Fetching: ${cldrAnnDerUrl}`);
  let annDerJson = {};
  try {
    const annDerRes = await fetch(cldrAnnDerUrl);
    if (annDerRes.ok) {
      annDerJson = await annDerRes.json();
    } else {
      console.warn(`[emoji] Warning: Failed to fetch CLDR derived annotations: ${annDerRes.status} ${annDerRes.statusText}. Continuing without derived annotations.`);
    }
  } catch (e) {
    console.warn('[emoji] Warning: Error fetching CLDR derived annotations. Continuing without derived annotations.');
  }

  // Build CLDR map: allow lookup by both hex sequence ("1F600 ...") and by the literal char/sequence
  // Map key -> {name, keywords[]}; keys include:
  //  - uppercase hex sequence (space-separated)
  //  - literal emoji string as-is
  function buildCldrMap() {
    const out = new Map();

    const strToHexSeq = (s) => {
      const cps = [];
      for (const ch of s) {
        const cp = ch.codePointAt(0);
        if (cp == null) continue;
        cps.push(cp.toString(16).toUpperCase());
      }
      return cps.join(' ');
    };

    const stripVS16FromChar = (s) =>
      Array.from(s)
        .filter(ch => ch.codePointAt(0)?.toString(16).toUpperCase() !== 'FE0F')
        .join('');

    const ensure = (key) => {
      if (!out.has(key)) out.set(key, { name: '', keywords: new Set() });
      return out.get(key);
    };

    const push = (data) => {
      const container = data?.annotations;
      if (!container) return;
      const anns = container.annotations;
      // Case 1: CLDR newer JSON uses an array of entries
      if (Array.isArray(anns)) {
        for (const item of anns) {
          if (!item) continue;
          const cp = (item.cp || '').toString();
          if (!cp) continue;
          const tts = (item.tts || '').toString();
          // item.annotation is a string with pipe-separated keywords
          const kwStr = (item.annotation || '').toString();
          const kw = kwStr ? kwStr.split('|').map(s => s.trim()).filter(Boolean) : [];

          const charKey = cp;
          const charKeyNoVS = stripVS16FromChar(cp);
          const hexKey = strToHexSeq(cp);
          const hexKeyNoVS = strToHexSeq(charKeyNoVS);
          const targets = [charKey, charKeyNoVS, hexKey, hexKeyNoVS].filter(Boolean);
          for (const k of targets) {
            const entry = ensure(k);
            if (tts && !entry.name) entry.name = tts;
            for (const w of kw) entry.keywords.add(w.toLowerCase());
          }
        }
        return;
      }
      // Case 2: Some distributions expose a map keyed by the char/sequence
      if (anns && typeof anns === 'object') {
        for (const [rawKey, payload] of Object.entries(anns)) {
          if (!payload) continue;
          const tts = (payload.tts || '').toString();
          const kw = Array.isArray(payload.annotations) ? payload.annotations.map(String) : [];
          const charKey = rawKey; // literal emoji string from CLDR JSON
          const charKeyNoVS = stripVS16FromChar(rawKey);
          const hexKey = strToHexSeq(rawKey); // uppercase hex sequence to match emoji-test
          const hexKeyNoVS = strToHexSeq(charKeyNoVS);
          const targets = [charKey, charKeyNoVS, hexKey, hexKeyNoVS].filter(Boolean);
          for (const k of targets) {
            const entry = ensure(k);
            if (tts && !entry.name) entry.name = tts;
            for (const w of kw) entry.keywords.add(w.toLowerCase());
          }
        }
      }
    };

    push(annJson.main?.en);
    push(annDerJson.main?.en);
    return out;
  }

  const cldrMap = buildCldrMap();

  // Helpers
  const toChar = (seq) => {
    const cps = seq.split(/\s+/).filter(Boolean).map(h => parseInt(h, 16));
    return String.fromCodePoint(...cps);
  };
  const removeTones = (seq) => seq.split(/\s+/).filter(cp => !TONE_POINTS.has(cp)).join(' ');

  // Parse emoji-test.txt
  let currentGroup = null;
  let currentSubgroup = null;
  const entries = []; // {seq, char, group, subgroup, rawName}

  for (const rawLine of emojiTestTxt.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    if (!line || line.startsWith('#')) {
      const grp = line.match(/^#\s*group:\s*(.+)$/);
      if (grp) { currentGroup = grp[1].trim(); continue; }
      const sub = line.match(/^#\s*subgroup:\s*(.+)$/);
      if (sub) { currentSubgroup = sub[1].trim(); continue; }
      continue;
    }
    // Example: 1F600                                      ; fully-qualified     # 😀 grinning face
    const m = line.match(/^([0-9A-F\s]+);\s*fully-qualified\s*#\s*(.+?)\s+(.+)$/i);
    if (!m) continue;
    const seq = m[1].trim().replace(/\s+/g, ' ');
    const char = m[2].trim();
    const rawName = m[3].trim();
    if (!currentGroup || !currentSubgroup) continue;
    entries.push({ seq, char, group: currentGroup, subgroup: currentSubgroup, rawName });
  }

  // Merge CLDR names/keywords, and collect skin variants per base
  const byBase = new Map(); // baseSeq -> Set(variantChar)
  const records = entries.map(e => {
    // Prefer lookup by hex sequence; if not found, also attempt by literal char and versions without VS16
    const seqNoVS = e.seq.split(' ').filter(cp => cp !== 'FE0F').join(' ');
    const charNoVS = Array.from(e.char).filter(ch => ch.codePointAt(0)?.toString(16).toUpperCase() !== 'FE0F').join('');
    const cldr = cldrMap.get(e.seq) || cldrMap.get(seqNoVS) || cldrMap.get(e.char) || cldrMap.get(charNoVS);
    // Clean name: remove leading Unicode Emoji version markers like "E1.0 "
    const rawNm = (cldr?.name || e.rawName || '').trim();
    const cleanedName = rawNm.replace(/^e\d+(?:\.\d+)?\s+/i, '').toLowerCase();
    const name = cleanedName;
    let keywords = Array.from(cldr?.keywords || []).map(k => k.toLowerCase());
    const group = e.group;
    const subgroup = e.subgroup;
    const baseSeq = removeTones(e.seq);
    if (!byBase.has(baseSeq)) byBase.set(baseSeq, new Set());
    if (baseSeq !== e.seq) byBase.get(baseSeq).add(e.char);
    // Fallback keywords if CLDR failed: derive from name + subgroup tokens
    if (!keywords || keywords.length === 0) {
      const toks = new Set();
      for (const part of [name, subgroup]) {
        if (!part) continue;
        for (const w of String(part).toLowerCase().split(/[^a-z0-9+]+/i)) {
          const t = w.trim();
          if (!t || t.length < 2) continue;
          toks.add(t);
        }
      }
      // simple normalization for common variants
      const norm = (s) => s.replace(/faces?$/, 'face').replace(/smiling$/, 'smile');
      keywords = Array.from(toks).map(norm);
    }
    return { seq: e.seq, char: e.char, name, keywords, group, subgroup };
  });

  // Build final skins mapping
  const skinsByChar = new Map();
  for (const rec of records) {
    const baseSeq = removeTones(rec.seq);
    const variants = byBase.get(baseSeq);
    if (variants && variants.size > 0) {
      const baseChar = toChar(baseSeq);
      if (!skinsByChar.has(baseChar)) skinsByChar.set(baseChar, new Set());
      for (const v of variants) skinsByChar.get(baseChar).add(v);
    }
  }

  // Transform to output schema and filter out entries that are tone-variants themselves,
  // we keep only the base entry with a skins[] list.
  const isToneSeq = (seq) => seq.split(' ').some(cp => TONE_POINTS.has(cp));
  const outItems = [];
  const seenChars = new Set();
  for (const rec of records) {
    if (isToneSeq(rec.seq)) continue; // handled via skins on base
    const catKey = GROUP_TO_CATEGORY_KEY.get(rec.group);
    if (!catKey) continue; // ignore categories we don't map
    const item = {
      char: rec.char,
      name: rec.name || rec.char,
      keywords: Array.from(new Set(rec.keywords || [])),
      group: catKey,
      subgroup: rec.subgroup,
    };
    const skins = skinsByChar.get(rec.char);
    if (skins && skins.size > 0) item.skins = Array.from(skins);
    if (seenChars.has(item.char)) {
      // Prefer first occurrence; duplicates indicate data issue but keep first
      continue;
    }
    seenChars.add(item.char);
    outItems.push(item);
  }

  // Validations
  const issues = [];
  // 1) No duplicates (checked by set)
  // 2) Required categories present
  const presentGroups = new Set(outItems.map(i => i.group));
  for (const g of GROUP_TO_CATEGORY_KEY.values()) {
    if (!presentGroups.has(g)) issues.push(`Missing mapped category: ${g}`);
  }
  // 3) Names and keywords
  const missingNames = outItems.filter(i => !i.name || i.name.length === 0).length;
  if (missingNames > 0) issues.push(`Entries without name: ${missingNames}`);
  // 4) ZWJ sequences and Flags presence heuristic
  const hasZWJ = outItems.some(i => i.char.includes('\u200D'));
  if (!hasZWJ) issues.push('No ZWJ sequences detected.');
  const hasFlags = outItems.some(i => i.group === 'flags');
  if (!hasFlags) issues.push('No Flags detected.');

  // 5) Skin tone linkage sanity check
  const skinBases = outItems.filter(i => Array.isArray(i.skins) && i.skins.length > 0).length;
  if (skinBases === 0) issues.push('No skin tone variants linked.');

  const report = {
    unicode_version: version,
    total_parsed: records.length,
    total_output: outItems.length,
    skin_bases: skinBases,
    groups_present: Array.from(presentGroups),
    issues,
  };

  // Validate-only mode
  if (validateOnly) {
    console.log(JSON.stringify(report, null, 2));
    if (issues.length > 0) process.exit(2);
    process.exit(0);
  }

  if (issues.length > 0) {
    console.warn('[emoji] Validation warnings:', issues);
  }

  // Ensure output directory
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  // Write output
  fs.writeFileSync(outFile, JSON.stringify(outItems, null, 2), 'utf8');
  console.log(`[emoji] Wrote ${outItems.length} entries to ${outFile}`);
  // Also write a small report
  fs.writeFileSync(outFile.replace(/\.json$/, '.report.json'), JSON.stringify(report, null, 2), 'utf8');
  console.log(`[emoji] Report: ${outFile.replace(/\.json$/, '.report.json')}`);
}

main().catch(err => {
  console.error('[emoji] Fatal error:', err);
  process.exit(1);
});
