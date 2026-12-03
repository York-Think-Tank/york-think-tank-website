import { env } from '$env/dynamic/private';

// A refresh costs 3 of the 10,000 free daily quota units, so one every 15 minutes stays under 300 however busy the site gets
const TTL = 15 * 60 * 1000;

type Video = { id: string; title: string; published: string; thumbnail: string };

// Editors may type a handle like @YorkThinkTank, paste a channel link, or paste a UC channel ID
function parse(input: string) {
    const id = input.match(/UC[\w-]{22}/)?.[0];
    const handle = input.match(/@([\w.-]+)/)?.[1] ?? input.trim();
    return id
        ? { query: `id=${id}`, url: `https://www.youtube.com/channel/${id}` }
        : { query: `forHandle=${encodeURIComponent(handle)}`, url: `https://www.youtube.com/@${handle}` };
}

export function channelUrl(input: string) {
    return parse(input).url;
}

async function youtube(path: string) {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/${path}&key=${env.YOUTUBE_API_KEY}`, {
        signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) throw new Error(`YouTube API ${res.status}`);
    return res.json();
}

// Newest first, keeping Shorts and videos alike when "news" is in the title or description, case ignored.
// Scans the newest 50 uploads, the most one call returns, so news videos among other uploads still fill the list
async function fetchNews(channel: string): Promise<Video[]> {
    const channels = await youtube(`channels?part=contentDetails&${parse(channel).query}`);
    const uploads = channels.items[0].contentDetails.relatedPlaylists.uploads;
    const playlist = await youtube(`playlistItems?part=contentDetails&maxResults=50&playlistId=${uploads}`);
    const ids = playlist.items.map((item: any) => item.contentDetails.videoId).join(',');
    const details = await youtube(`videos?part=snippet&id=${ids}`);
    return details.items
        .filter((v: any) => /news/i.test(`${v.snippet.title}\n${v.snippet.description}`))
        .map((v: any) => ({
            id: v.id,
            title: v.snippet.title,
            published: v.snippet.publishedAt,
            thumbnail: v.snippet.thumbnails.medium.url
        }))
        .sort((a: Video, b: Video) => b.published.localeCompare(a.published));
}

// One shared request per channel every 15 minutes, so visitors arriving together never double the calls,
// and a failed refresh falls back to that channel's last list while a new channel starts empty
let cache: { channel: string; at: number; videos: Promise<Video[]> } | null = null;

export async function latestVideos(channel: string, count: number): Promise<Video[]> {
    if (!env.YOUTUBE_API_KEY) return [];
    if (!cache || cache.channel !== channel || Date.now() - cache.at > TTL) {
        const previous = cache?.channel === channel ? cache.videos : Promise.resolve([]);
        cache = { channel, at: Date.now(), videos: fetchNews(channel).catch(() => previous) };
    }
    return (await cache.videos).slice(0, count);
}
