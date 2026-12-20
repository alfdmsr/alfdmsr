import { graphql } from "./client.mjs";
import { USER_META, CONTRIB_YEAR, CONTRIB_RECENT, REPOS_PAGE, REPO_META } from "./queries.mjs";

const iso = (d) => d.toISOString();

export async function collect(profile) {
  const login = profile.handle;
  const meta = (await graphql(USER_META, { login })).user;
  const createdAt = new Date(meta.createdAt);
  const now = new Date();

  // Calendar-year breakdown for History card + all-time totals
  const startYear = createdAt.getUTCFullYear();
  const endYear = now.getUTCFullYear();
  const yearly = [];
  const allTime = {
    contributions: 0,
    commits: 0,
    prs: 0,
    issues: 0,
    reviews: 0,
    restricted: 0,
  };

  for (let yr = startYear; yr <= endYear; yr++) {
    const from = yr === startYear ? createdAt : new Date(Date.UTC(yr, 0, 1, 0, 0, 0));
    const to = yr === endYear ? now : new Date(Date.UTC(yr, 11, 31, 23, 59, 59));
    const cc = (await graphql(CONTRIB_YEAR, { login, from: iso(from), to: iso(to) })).user.contributionsCollection;
    const total = cc.contributionCalendar.totalContributions;
    yearly.push({ year: yr, contributions: total });
    allTime.contributions += total;
    allTime.commits += cc.totalCommitContributions + cc.restrictedContributionsCount;
    allTime.prs += cc.totalPullRequestContributions;
    allTime.issues += cc.totalIssueContributions;
    allTime.reviews += cc.totalPullRequestReviewContributions;
    allTime.restricted += cc.restrictedContributionsCount;
  }

  // Rolling 365-day window for heatmap, streaks, and commit-weighted languages
  const recentFrom = new Date(now.getTime() - 365 * 86400000);
  const recentCC = (await graphql(CONTRIB_RECENT, { login, from: iso(recentFrom), to: iso(now) })).user.contributionsCollection;

  // Paginate all owned repositories
  let cursor = null;
  let repoNodes = [];
  let repoTotal = 0;
  do {
    const page = (await graphql(REPOS_PAGE, { login, cursor })).user.repositories;
    repoTotal = page.totalCount;
    repoNodes = repoNodes.concat(page.nodes);
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);

  const publicRepos = repoNodes.filter((r) => !r.isPrivate);
  const repos = {
    total: repoTotal,
    public: publicRepos.length,
    private: repoTotal - publicRepos.length,
    stars: publicRepos.reduce((acc, r) => acc + r.stargazerCount, 0),
    forks: publicRepos.reduce((acc, r) => acc + r.forkCount, 0),
    publicLanguages: publicRepos
      .filter((r) => !r.isFork)
      .map((r) => ({ weight: 1, edges: r.languages.edges })),
  };

  // Recently shipped public non-fork repos not already in featured projects
  let recentRepos = [];
  const auto = profile.projects_auto;
  if (auto?.enabled) {
    const featuredNames = new Set(
      (profile.projects || []).map((p) => p.repo?.split("/")[1]?.toLowerCase()).filter(Boolean)
    );
    const excluded = new Set((auto.exclude || []).map((x) => x.toLowerCase()));
    recentRepos = publicRepos
      .filter((r) => !r.isFork && !featuredNames.has(r.name.toLowerCase()) && !excluded.has(r.name.toLowerCase()))
      .sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)))
      .slice(0, auto.limit || 4)
      .map((r) => ({
        name: r.name,
        url: r.url,
        description: r.description || null,
        language: r.primaryLanguage?.name || null,
        stars: r.stargazerCount,
        pushedAt: r.pushedAt?.slice(0, 10) || null,
      }));
  }

  const excludedAll = new Set((auto?.exclude || []).map((x) => x.toLowerCase()));
  const latest = publicRepos
    .filter((r) => !r.isFork && !excludedAll.has(r.name.toLowerCase()))
    .sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)))[0];
  const latestRepo = latest
    ? {
        name: latest.name,
        url: latest.url,
        description: latest.description || null,
        language: latest.primaryLanguage?.name || null,
        pushedAt: latest.pushedAt?.slice(0, 10) || null,
      }
    : null;

  // Live metadata for featured projects
  const projects = {};
  for (const p of profile.projects || []) {
    if (!p.repo) continue;
    const [owner, name] = p.repo.split("/");
    try {
      const r = (await graphql(REPO_META, { owner, name })).repository;
      if (r) {
        projects[p.repo] = {
          stars: r.stargazerCount,
          forks: r.forkCount,
          language: r.primaryLanguage?.name || null,
          pushedAt: r.pushedAt?.slice(0, 10) || null,
        };
      }
    } catch (err) {
      console.error(`repo meta failed for ${p.repo}: ${err.message}`);
    }
  }

  const cal = recentCC.contributionCalendar;
  const recent = {
    contributions: cal.totalContributions,
    commits: recentCC.totalCommitContributions + recentCC.restrictedContributionsCount,
    prs: recentCC.totalPullRequestContributions,
    issues: recentCC.totalIssueContributions,
    reviews: recentCC.totalPullRequestReviewContributions,
    days: cal.weeks.flatMap((w) => w.contributionDays),
    languageWeights: (recentCC.commitContributionsByRepository || []).map((r) => ({
      weight: r.contributions.totalCount,
      edges: r.repository.languages.edges,
    })),
  };

  return {
    user: {
      login: meta.login,
      createdAt: meta.createdAt,
      followers: meta.followers.totalCount,
      following: meta.following.totalCount,
    },
    allTime,
    yearly,
    repos,
    recent,
    recentRepos,
    latestRepo,
    projects,
  };
}
