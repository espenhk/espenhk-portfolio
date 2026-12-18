export interface GitHubRepo {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  fork: boolean;
  archived: boolean;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  homepage: string | null;
  has_pages?: boolean;
}

/** Root of the project-site index; also the base of every repo's default Pages URL. */
export const PAGES_INDEX_URL = 'https://espenhk.github.io/';

/**
 * Where a repo's live page is: its Website field if set, otherwise its GitHub Pages URL.
 * Same rule as the espenhk.github.io index, so both sites agree.
 */
export function liveUrl(repo: Pick<GitHubRepo, 'name' | 'homepage' | 'has_pages'>): string | null {
  const homepage = repo.homepage?.trim() || null;
  if (homepage) return homepage;
  return repo.has_pages ? `${PAGES_INDEX_URL}${repo.name}/` : null;
}

/** GitHub refused the very first request (rate limit): there is nothing to show, not even partial results. */
export class GitHubRateLimitError extends Error {
  constructor() {
    super('GitHub API rate limit reached');
    this.name = 'GitHubRateLimitError';
  }
}

/** 429, or a 403 carrying GitHub's rate-limit signals; any other 403 (e.g. blocked access) is a plain error. */
function isRateLimited(res: Response): boolean {
  if (res.status === 429) return true;
  return res.status === 403 && (res.headers.get('x-ratelimit-remaining') === '0' || res.headers.has('retry-after'));
}

/** Rate limits will not clear within react-query's quick retries; other errors get two. */
export function shouldRetryRepos(failureCount: number, error: Error): boolean {
  return !(error instanceof GitHubRateLimitError) && failureCount < 2;
}

export async function fetchGitHubRepos(username: string): Promise<GitHubRepo[]> {
  const allRepos: GitHubRepo[] = [];
  let page = 1;
  const perPage = 100;

  while (true) {
    const url = `https://api.github.com/users/${username}/repos?per_page=${perPage}&page=${page}&sort=pushed`;
    const res = await fetch(url);

    if (!res.ok) {
      if (isRateLimited(res)) {
        if (page === 1) throw new GitHubRateLimitError();
        console.warn('GitHub API rate limit reached, returning partial results');
        break;
      }
      throw new Error(`GitHub API error: ${res.status}`);
    }

    const repos: GitHubRepo[] = await res.json();
    if (repos.length === 0) break;

    allRepos.push(...repos);
    if (repos.length < perPage) break;
    page++;
  }

  return allRepos.filter(r => !r.fork && !r.archived);
}
