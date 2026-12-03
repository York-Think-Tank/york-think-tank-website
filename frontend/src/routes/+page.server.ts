import { STRAPI_URL, strapi } from '$lib/server/strapi';
import { channelUrl, latestVideos } from '$lib/server/youtube';

export async function load() {
    const [
        aboutPage,
        currentCommittee,
        projects,
        papers,
        journals,
        forumPosts,
        events,
        contactSection,
        footerSection,
        newsSection
    ] = await Promise.all([
        strapi('about-section?populate=*'),
        strapi(
            'ytt-contributors?filters[current_or_past_committee][$eq]=Current&populate=photo&sort=createdAt:asc&pagination[pageSize]=100'
        ),
        strapi(
            'civitas-policy-projects?populate[pdf]=true&populate[cover_image]=true&populate[contributors]=true&sort=createdAt:desc'
        ),
        strapi(
            'civitas-papers?populate[pdf]=true&populate[cover_image]=true&populate[contributors]=true&sort=createdAt:desc'
        ),
        strapi(
            'civitas-journals?populate[pdf]=true&populate[contributors]=true&sort=publication_date:desc'
        ),
        strapi(
            'civitas-forum-posts?populate[cover_image]=true&populate[contributors]=true&sort=createdAt:desc'
        ),
        strapi('ytt-events?populate[cover_image]=true&populate[slides_pdf]=true&sort=event_date:desc'),
        strapi('contact-section?populate[contact_links]=true&populate[join_links]=true'),
        strapi('footer-section?populate[links]=true'),
        // The channel only comes from the CMS, and without one the section shows its placeholder
        strapi('videos-section').then(async (section) => {
            const channel: string | undefined = section?.youtube_channel;
            return channel
                ? { channelUrl: channelUrl(channel), videos: await latestVideos(channel, 5) }
                : { channelUrl: null, videos: [] };
        })
    ]);

    // Split here so entries saved before the subcommittee toggle existed, which hold null, count as main committee
    const current: any[] = currentCommittee ?? [];
    return {
        aboutPage,
        committeeMembers: current.filter((m) => !m.subcommittee),
        subcommitteeMembers: current.filter((m) => m.subcommittee),
        projects: projects ?? [],
        papers: papers ?? [],
        journals: journals ?? [],
        forumPosts: forumPosts ?? [],
        events: events ?? [],
        contactSection,
        footerSection,
        newsSection,
        strapiUrl: STRAPI_URL
    };
}
