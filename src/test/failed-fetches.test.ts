import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchGitHubRepos, GitHubRateLimitError, shouldRetryRepos, type GitHubRepo } from '@/lib/github';

const repo = (name: string): GitHubRepo => ({
  name, full_name: `u/${name}`, html_url: '', description: null, language: null,
  stargazers_count: 0, forks_count: 0, topics: [], fork: false, archived: false,
  created_at: '', updated_at: '', pushed_at: '', homepage: null,
});

const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fetchGitHubRepos failures', () => {
  it('throws a rate-limit error when the first page is refused with 403', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, 403, { 'x-ratelimit-remaining': '0' })));
    await expect(fetchGitHubRepos('u')).rejects.toBeInstanceOf(GitHubRateLimitError);
  });

  it('keeps earlier pages when a later page hits the rate limit', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const firstPage = Array.from({ length: 100 }, (_, i) => repo(`r${i}`));
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(json(firstPage))
      .mockResolvedValueOnce(json({}, 403, { 'x-ratelimit-remaining': '0' })));
    expect(await fetchGitHubRepos('u')).toHaveLength(100);
  });

  it('treats a 403 with no remaining quota as a rate limit', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, 403, { 'x-ratelimit-remaining': '0' })));
    await expect(fetchGitHubRepos('u')).rejects.toBeInstanceOf(GitHubRateLimitError);
  });

  it('treats a 403 with retry-after as a rate limit', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, 403, { 'retry-after': '60' })));
    await expect(fetchGitHubRepos('u')).rejects.toBeInstanceOf(GitHubRateLimitError);
  });

  it('treats a 429 as a rate limit', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, 429)));
    await expect(fetchGitHubRepos('u')).rejects.toBeInstanceOf(GitHubRateLimitError);
  });

  it('keeps earlier pages when page 2 returns 429', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const firstPage = Array.from({ length: 100 }, (_, i) => repo(`r${i}`));
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(json(firstPage)).mockResolvedValueOnce(json({}, 429)));
    expect(await fetchGitHubRepos('u')).toHaveLength(100);
  });

  it('does not call a plain 403 a rate limit', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, 403)));
    await expect(fetchGitHubRepos('u')).rejects.toThrow('GitHub API error: 403');
  });

  it('throws on other HTTP errors', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, 500)));
    await expect(fetchGitHubRepos('u')).rejects.toThrow('GitHub API error: 500');
  });

  it('rejects on a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(fetchGitHubRepos('u')).rejects.toThrow('Failed to fetch');
  });
});

describe('shouldRetryRepos', () => {
  it('never retries a rate limit', () => {
    expect(shouldRetryRepos(0, new GitHubRateLimitError())).toBe(false);
  });

  it('retries other errors twice', () => {
    const err = new Error('GitHub API error: 500');
    expect(shouldRetryRepos(0, err)).toBe(true);
    expect(shouldRetryRepos(1, err)).toBe(true);
    expect(shouldRetryRepos(2, err)).toBe(false);
  });
});
