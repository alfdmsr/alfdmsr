export function deriveActivity(days = []) {
  if (!days.length) {
    return {
      longestStreak: 0,
      currentStreak: 0,
      activeDays: 0,
      totalDays: 0,
      biggestDay: { date: "", count: 0 },
    };
  }
  let longest = 0;
  let run = 0;
  let activeDays = 0;
  let biggestDay = { date: days[0].date, count: 0 };

  for (const d of days) {
    const c = Number(d.contributionCount || 0);
    if (c > 0) {
      activeDays++;
      run++;
      if (run > longest) longest = run;
      if (c > biggestDay.count) biggestDay = { date: d.date, count: c };
    } else {
      run = 0;
    }
  }

  // Current streak: if today has 0, allow counting from yesterday
  let idx = days.length - 1;
  if (idx >= 0 && (days[idx].contributionCount || 0) === 0) idx--;
  let current = 0;
  while (idx >= 0 && (days[idx].contributionCount || 0) > 0) {
    current++;
    idx--;
  }

  return {
    longestStreak: longest,
    currentStreak: current,
    activeDays,
    totalDays: days.length,
    biggestDay,
  };
}

// Largest-remainder method so top language percentages always sum to 100%.
export function languageShares(sources = [], maxItems = 6) {
  const totals = new Map();
  for (const src of sources) {
    const weight = Number(src.weight || 1);
    const edges = src.edges || [];
    const repoBytes = edges.reduce((a, e) => a + (e.size || 0), 0);
    if (repoBytes <= 0) continue;
    for (const e of edges) {
      const name = e.node?.name;
      if (!name) continue;
      // Blend commit-weighted share with size
      const share = (e.size / repoBytes) * weight;
      totals.set(name, (totals.get(name) || 0) + share);
    }
  }

  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1]);
  if (!sorted.length) return [];

  const top = sorted.slice(0, maxItems);
  const sum = top.reduce((a, [, v]) => a + v, 0);
  if (sum <= 0) return [];

  const exact = top.map(([name, v]) => {
    const raw = (v / sum) * 100;
    const floor = Math.floor(raw);
    return { name, floor, rem: raw - floor };
  });

  let remainder = 100 - exact.reduce((a, x) => a + x.floor, 0);
  const byRem = [...exact].sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < remainder && i < byRem.length; i++) {
    byRem[i].floor += 1;
  }

  return exact
    .filter((x) => x.floor > 0)
    .map((x) => ({ name: x.name, pct: x.floor }));
}

export function yearsOnGitHub(createdAt, now = new Date()) {
  const start = new Date(createdAt);
  let years = now.getUTCFullYear() - start.getUTCFullYear();
  const mDiff = now.getUTCMonth() - start.getUTCMonth();
  if (mDiff < 0 || (mDiff === 0 && now.getUTCDate() < start.getUTCDate())) {
    years--;
  }
  return Math.max(1, years);
}

export function derive(snapshot) {
  const days = snapshot.recent?.days || [];
  const activity = deriveActivity(days);

  // Prefer recent commit-weighted languages; fall back to all public repos if sparse
  let languages = languageShares(snapshot.recent?.languageWeights || [], 6);
  if (languages.length < 3) {
    languages = languageShares(snapshot.repos?.publicLanguages || [], 6);
  }

  return {
    ...snapshot,
    activity,
    languages,
    years: yearsOnGitHub(snapshot.user?.createdAt || "2021-05-27T00:00:00Z"),
  };
}
