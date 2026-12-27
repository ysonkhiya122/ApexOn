/**
 * Build-time enrichment scraper.
 *
 * Fetches Wikipedia summaries + images for every driver, constructor, and
 * circuit in the Jolpica/Ergast dataset, then writes static JSON files into
 * src/data/. The SPA imports these directly — no backend, no DB, no runtime
 * API calls. Run with: `npm run fetch:enrichments`
 *
 * Uses Wikipedia's official REST summary API (CORS-open, stable JSON) rather
 * than scraping HTML. Jolpica already exposes a `url` field pointing to the
 * Wikipedia page for each entity, so the title mapping is automatic.
 *
 * Concurrency-limited (5 in parallel) to stay polite without being too slow.
 */
import { writeFile, mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const JOLPICA = 'https://api.jolpi.ca/ergast/f1';
const WIKI = 'https://en.wikipedia.org/api/rest_v1/page/summary';
const UA = 'ApexOn-enrichment/1.0 (frontend build script)';
const CONCURRENCY = 5;

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'src', 'data');

/** Extract the Wikipedia page title from a Jolpica `url` field. */
function wikiTitleFromUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (!u.pathname.startsWith('/wiki/')) return null;
    const title = u.pathname.slice('/wiki/'.length);
    return title ? decodeURIComponent(title) : null;
  } catch {
    return null;
  }
}

/** Fetch a Wikipedia summary with retry on 429/5xx; returns null on failure. */
async function fetchSummary(title) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(`${WIKI}/${encodeURIComponent(title)}`, {
        headers: { 'User-Agent': UA },
      });
      if (res.status === 429 || res.status >= 500) {
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
        continue;
      }
      if (!res.ok) return null;
      const data = await res.json();
      if (data.type === 'disambiguation' || !data.extract) return null;
      return {
        title: data.title,
        summary: data.extract,
        image: data.originalimage?.source || data.thumbnail?.source || null,
        imageCaption: data.originalimage?.caption || data.thumbnail?.caption || null,
        url: data.content_urls?.desktop?.page || `https://en.wikipedia.org/wiki/${title}`,
      };
    } catch {
      await new Promise((r) => setTimeout(r, 800));
    }
  }
  return null;
}

/** Run async tasks with a concurrency limit. */
async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const current = index++;
      results[current] = await fn(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function fetchList(endpoint, tableKey, listKey) {
  // Jolpica caps at 100 per request; paginate through all results.
  const pageSize = 100;
  const firstRes = await fetch(`${JOLPICA}/${endpoint}.json?limit=${pageSize}`, {
    headers: { 'User-Agent': UA },
  });
  if (!firstRes.ok) throw new Error(`Failed to fetch ${endpoint} (${firstRes.status})`);
  const firstData = await firstRes.json();
  const total = parseInt(firstData.MRData?.total || '0', 10);
  const all = [...(firstData.MRData?.[tableKey]?.[listKey] || [])];
  for (let offset = pageSize; offset < total; offset += pageSize) {
    const res = await fetch(`${JOLPICA}/${endpoint}.json?limit=${pageSize}&offset=${offset}`, {
      headers: { 'User-Agent': UA },
    });
    if (!res.ok) throw new Error(`Failed to fetch ${endpoint} offset ${offset} (${res.status})`);
    const data = await res.json();
    const batch = data.MRData?.[tableKey]?.[listKey] || [];
    all.push(...batch);
  }
  return all;
}

async function enrichDrivers() {
  const drivers = await fetchList('drivers', 'DriverTable', 'Drivers');
  return mapWithConcurrency(drivers, CONCURRENCY, async (d) => {
    const title = wikiTitleFromUrl(d.url);
    const wiki = title ? await fetchSummary(title) : null;
    return {
      id: d.driverId,
      name: `${d.givenName} ${d.familyName}`,
      givenName: d.givenName,
      familyName: d.familyName,
      nationality: d.nationality,
      number: d.permanentNumber ? parseInt(d.permanentNumber, 10) : null,
      code: d.code || null,
      dateOfBirth: d.dateOfBirth,
      wikiTitle: title,
      wiki: wiki,
    };
  });
}

async function enrichTeams() {
  const constructors = await fetchList('constructors', 'ConstructorTable', 'Constructors');
  return mapWithConcurrency(constructors, CONCURRENCY, async (c) => {
    const title = wikiTitleFromUrl(c.url);
    const wiki = title ? await fetchSummary(title) : null;
    return {
      id: c.constructorId,
      name: c.name,
      nationality: c.nationality,
      wikiTitle: title,
      wiki: wiki,
    };
  });
}

async function enrichCircuits() {
  const circuits = await fetchList('circuits', 'CircuitTable', 'Circuits');
  return mapWithConcurrency(circuits, CONCURRENCY, async (c) => {
    const title = wikiTitleFromUrl(c.url);
    const wiki = title ? await fetchSummary(title) : null;
    return {
      id: c.circuitId,
      name: c.circuitName,
      locality: c.Location?.locality,
      country: c.Location?.country,
      lat: c.Location?.lat,
      lng: c.Location?.long,
      wikiTitle: title,
      wiki: wiki,
    };
  });
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  // Load existing data so re-runs accumulate results (overwrites only nulls).
  const loadExisting = async (file) => {
    try {
      const raw = await readFile(join(OUT_DIR, file), 'utf8');
      return JSON.parse(raw);
    } catch {
      return [];
    }
  };

  const [existingDrivers, existingTeams, existingCircuits] = await Promise.all([
    loadExisting('drivers.json'),
    loadExisting('teams.json'),
    loadExisting('circuits.json'),
  ]);

  const mergeById = (existing, fresh) => {
    const map = new Map(existing.map((x) => [x.id, x]));
    for (const item of fresh) {
      const cur = map.get(item.id);
      // Keep existing wiki if fresh is null (previous run succeeded, this one rate-limited).
      map.set(item.id, { ...item, wiki: item.wiki || cur?.wiki || null });
    }
    return [...map.values()];
  };

  const [freshDrivers, freshTeams, freshCircuits] = await Promise.all([
    enrichDrivers(),
    enrichTeams(),
    enrichCircuits(),
  ]);

  const drivers = mergeById(existingDrivers, freshDrivers);
  const teams = mergeById(existingTeams, freshTeams);
  const circuits = mergeById(existingCircuits, freshCircuits);

  await writeFile(join(OUT_DIR, 'drivers.json'), JSON.stringify(drivers, null, 2));
  await writeFile(join(OUT_DIR, 'teams.json'), JSON.stringify(teams, null, 2));
  await writeFile(join(OUT_DIR, 'circuits.json'), JSON.stringify(circuits, null, 2));

  for (const [label, list] of [
    ['drivers', drivers],
    ['teams', teams],
    ['circuits', circuits],
  ]) {
    const withWiki = list.filter((x) => x.wiki).length;
    const withImg = list.filter((x) => x.wiki?.image).length;
    console.log(`✓ ${label}: ${list.length} entries (${withWiki} wiki, ${withImg} images)`);
  }
  console.log('\n✅ Enrichment complete. Re-run to fill in any rate-limited gaps.');
}

main().catch((err) => {
  console.error('Enrichment failed:', err);
  process.exit(1);
});
