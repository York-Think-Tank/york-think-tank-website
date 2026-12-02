<script lang="ts">
    import Header from '$lib/sections/header.svelte';
    import About from '$lib/sections/about.svelte';
    import Committee from '$lib/sections/committee.svelte';
    import Projects from '$lib/sections/projects.svelte';
    import Papers from '$lib/sections/papers.svelte';
    import News from '$lib/sections/news.svelte';
    import JournalsForums from '$lib/sections/journals-forums.svelte';
    import Events from '$lib/sections/events.svelte';
    import Contact from '$lib/sections/contact.svelte';
    import Footer from '$lib/sections/footer.svelte';

    let { data } = $props();
</script>

<svelte:head>
    <title>York Think Tank</title>
    <meta
        name="description"
        content="York Think Tank is the University of York's student think tank, the world's 2nd best student think tank according to https://onthinktanks.org/."
    />
</svelte:head>

<Header />
<About data={data.aboutPage} strapiUrl={data.strapiUrl} />
<Committee
    members={data.committeeMembers}
    subcommittee={data.subcommitteeMembers}
    strapiUrl={data.strapiUrl}
/>
<Projects projects={data.projects} strapiUrl={data.strapiUrl} />
<Papers papers={data.papers} strapiUrl={data.strapiUrl} />
<News videos={data.newsSection.videos} channelUrl={data.newsSection.channelUrl} />
<JournalsForums
    journals={data.journals}
    forumPosts={data.forumPosts}
    strapiUrl={data.strapiUrl}
/>
<Events events={data.events} strapiUrl={data.strapiUrl} />
<Contact data={data.contactSection} />
<Footer data={data.footerSection} />