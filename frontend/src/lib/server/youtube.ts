import { env } from '$env/dynamic/private';

const API = 'https://www.googleapis.com/youtube/v3';
// One 3-unit refresh per 15 minutes caps usage at 288 of the 10,000 free daily units however busy the site gets
const TTL = 15 * 60 * 1000;

type Video = { id: string; title: string; published: string; thumbnail: string };

let channel = '';
let videos: Video[] = [];
let checkedAt = 0;
let refreshing: Promise<void> | null = null;

// Editors may type a handle, paste a channel link, or paste a UC channel ID
function parse(input: string) {
    const id = input.match(/UC[\w-]{22}/)?.[0];
    const handle = input.match(/@([\w.-]+)/)?.[1] ?? input.trim();
    return id
        ? { query: `id=${id}`, url: `https://www.youtube.com/channel/${id}` }
        : {
              query: `forHandle=${encodeURIComponent(handle)}`,
              url: `https://www.youtube.com/@${handle}`
          };
}

export function channelUrl(input: string) {
    return parse(input).url;
}

async function api(path: string) {
    const res = await fetch(`${API}/${path}&key=${env.YOUTUBE_API_KEY}`, {
        signal: AbortSignal.timeout(3000)
    });
    if (!res.ok) throw new Error(`YouTube API ${res.status}`);
    return res.json();
}

// Shorts must be square or vertical, and maxWidth makes the API size each player to its video's shape,
// so anything not wider than tall is dropped and a failed refresh keeps the last good list
async function refresh(input: string) {
    try {
        const found = await api(`channels?part=contentDetails&${parse(input).query}`);
        const uploads = found.items[0].contentDetails.relatedPlaylists.uploads;
        const playlist = await api(
            `playlistItems?part=contentDetails&playlistId=${uploads}&maxResults=15`
        );
        const ids: string[] = playlist.items.map((item: any) => item.contentDetails.videoId);
        const details = await api(`videos?part=snippet,player&maxWidth=640&id=${ids.join(',')}`);
        const byId = new Map<string, any>(details.items.map((v: any) => [v.id, v]));
        const latest = ids
            .map((id) => byId.get(id))
            .filter((v) => v && !(Number(v.player.embedHeight) >= Number(v.player.embedWidth)))
            .map((v) => ({
                id: v.id,
                title: v.snippet.title,
                published: v.snippet.publishedAt,
                thumbnail: v.snippet.thumbnails.medium.url
            }));
        if (input === channel) videos = latest;
    } catch {
        return;
    } finally {
        if (input === channel) checkedAt = Date.now();
    }
}

// Visitors get the saved list at once while a stale one refreshes behind them, and only wait when
// nothing is saved yet, which includes right after editors switch channel so old videos never linger
export async function latestVideos(input: string, count: number) {
    if (!env.YOUTUBE_API_KEY) return [];
    if (input !== channel) {
        channel = input;
        videos = [];
        checkedAt = 0;
        refreshing = null;
    }
    if (Date.now() - checkedAt > TTL && !refreshing) {
        const run: Promise<void> = refresh(input).finally(() => {
            if (refreshing === run) refreshing = null;
        });
        refreshing = run;
    }
    if (!videos.length && refreshing) await refreshing;
    return videos.slice(0, count);
}
