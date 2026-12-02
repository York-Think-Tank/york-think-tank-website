<script lang="ts">
    import PublicationCard from '$lib/components/publication-card.svelte';

    let { papers = [], strapiUrl }: { papers: any[]; strapiUrl: string } = $props();
</script>

<!--Civitas Papers: the Policy Projects layout on the white scheme so it alternates with the red sections around it.
    Shows the newest 6, and the link goes to the full searchable /papers page-->
<section id="papers" class="bg-[#e8eef5] p-8 min-h-[60vh] flex flex-col justify-center">
    <h2 class="text-3xl md:text-5xl font-black text-[#9a0002] text-center mb-2">
        CIVITAS PAPERS
    </h2>
    <p class="text-center mb-8">
        <a
            href="/papers"
            class="text-base md:text-xl font-black text-[#9a0002] underline decoration-[#9a0002]/40 decoration-2 underline-offset-4 hover:decoration-[#9a0002] transition"
        >
            see all our papers →
        </a>
    </p>

    {#if papers.length}
        <!--Flex instead of grid so desktop centres a short last row while mobile stays 2 across from the left-->
        <div class="flex flex-wrap justify-start md:justify-center gap-4 md:gap-6 w-full md:w-[85vw] mx-auto">
            {#each papers.slice(0, 6) as paper}
                <PublicationCard
                    publication={paper}
                    href="{strapiUrl}{paper.pdf?.url}"
                    external
                    date={paper.publishedAt ?? paper.createdAt}
                    {strapiUrl}
                    bylineBack="/#papers"
                    class="w-[calc((100%-1rem)/2)] md:w-[calc((100%-3rem)/3)] xl:w-[calc((100%-4.5rem)/4)]"
                />
            {/each}
        </div>
    {:else}
        <p class="text-base md:text-xl text-[#030200]/50 text-center">
            Our papers are coming soon.
        </p>
    {/if}
</section>
