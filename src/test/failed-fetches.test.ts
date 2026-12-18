import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchGitHubRepos, GitHubRateLimitError, type GitHubRepo } from '@/lib/github';
import { fetchMediumArticles, fetchYouTubeVideos } from '@/lib/feeds';

const repo = (name: string): GitHubRepo => ({
  name, full_name: `u/${name}`, html_url: '', description: null, language: null,
  stargazers_count: 0, forks_count: 0, topics: [], fork: false, archived: false,
  created_at: '', updated_at: '', pushed_at: '', homepage: null,
});

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fetchGitHubRepos failures', () => {
  it('throws a rate-limit error when the first page is refused with 403', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({}, 403)));
    await expect(fetchGitHubRepos('u')).rejects.toBeInstanceOf(GitHubRateLimitError);
  });

  it('keeps earlier pages when a later page hits the rate limit', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const firstPage = Array.from({ length: 100 }, (_, i) => repo(`r${i}`));
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(json(firstPage))
      .mockResolvedValueOnce(json({}, 403)));
    expect(await fetchGitHubRepos('u')).toHaveLength(100);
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

describe('feed failures resolve to an empty list', () => {
  it.each([
    ['network error', () => vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))],
    ['non-JSON body', () => vi.fn().mockResolvedValue(new Response('<html>oops</html>', { status: 502 }))],
    ['error status', () => vi.fn().mockResolvedValue(json({ status: 'error' }))],
  ])('%s', async (_name, makeFetch) => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', makeFetch());
    expect(await fetchMediumArticles('u')).toEqual([]);
    expect(await fetchYouTubeVideos('c')).toEqual([]);
  });
});
