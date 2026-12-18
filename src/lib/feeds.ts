import type { Publication } from '@/data/experience';

const RSS2JSON = 'https://api.rss2json.com/v1/api.json?rss_url=';
const mediumRss = (user: string) => `${RSS2JSON}https://medium.com/feed/@${encodeURIComponent(user)}`;
const youtubeRss = (channel: string) => `${RSS2JSON}https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channel)}`;

function extractFirstImage(html: string): string | undefined {
  const match = html.match(/<img[^>]+src=["']([^"']+)["']/);
  return match?.[1];
}

function estimateReadTime(html: string): number {
  const text = html.replace(/<[^>]+>/g, '');
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.round(words / 230));
}

interface RssItem {
  title: string;
  link: string;
  pubDate: string;
  description?: string;
  thumbnail?: string;
  content?: string;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

export async function fetchMediumArticles(user = 'espenhk'): Promise<Publication[]> {
  try {
    const res = await fetch(mediumRss(user));
    const data = await res.json();
    if (data.status !== 'ok' || !data.items) return [];
    return data.items.map((item: RssItem) => ({
      title: item.title,
      url: item.link,
      date: formatDate(item.pubDate),
      description: item.description?.replace(/<[^>]+>/g, '').slice(0, 160) + '…',
      type: 'article' as const,
      heroImage: item.thumbnail || extractFirstImage(item.content || item.description || ''),
      readTimeMin: estimateReadTime(item.content || item.description || ''),
    }));
  } catch (e) {
    console.error('Failed to fetch Medium feed:', e);
    return [];
  }
}

// YouTube RSS doesn't include duration; maintain a lookup here
const ytDurations: Record<string, number> = {
  'pXGPLKWdVls': 1129,  // ~18:49
  'mrdj9-g1MX4': 1396,  // ~23:16
  'ZclWqNVEegw': 2580,  // ~43:00
};

function getYtId(url: string): string | null {
  const m = url.match(/[?&]v=([^&]+)/);
  return m ? m[1] : null;
}

export async function fetchYouTubeVideos(channel = 'UCS4IaI0EFrvHRk45XVYgzjw'): Promise<Publication[]> {
  try {
    const res = await fetch(youtubeRss(channel));
    const data = await res.json();
    if (data.status !== 'ok' || !data.items) return [];
    return data.items.map((item: RssItem) => {
      const vid = getYtId(item.link);
      return {
        title: item.title,
        url: item.link,
        date: formatDate(item.pubDate),
        description: item.title,
        type: 'video' as const,
        heroImage: item.thumbnail,
        durationSec: vid ? ytDurations[vid] : undefined,
      };
    });
  } catch (e) {
    console.error('Failed to fetch YouTube feed:', e);
    return [];
  }
}
