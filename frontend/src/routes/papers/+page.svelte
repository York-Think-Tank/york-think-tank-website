<script lang="ts">
    import SearchPage from '$lib/components/search-page.svelte';
    import PublicationCard from '$lib/components/publication-card.svelte';

    let { data } = $props();

    const papers = $derived(data.papers);
</script>

<SearchPage
    title="CIVITAS PAPERS"
    headTitle="Civitas Papers"
    action="/papers"
    backHref="/#papers"
    q={data.q}
    placeholder="Search papers by title…"
    hasResults={papers.length > 0}
    emptyMessage={data.q ? `No papers match “${data.q}”.` : 'No papers published yet.'}
>
    {#snippet results()}
        {#each papers as paper}
            <PublicationCard
                publication={paper}
                href="{data.strapiUrl}{paper.pdf?.url}"
                external
                date={paper.publishedAt ?? paper.createdAt}
                borderColor="#febd59"
                strapiUrl={data.strapiUrl}
                class="w-[calc((100%-1rem)/2)] md:w-[calc((100%-3rem)/3)]"
            />
        {/each}
    {/snippet}
</SearchPage>
