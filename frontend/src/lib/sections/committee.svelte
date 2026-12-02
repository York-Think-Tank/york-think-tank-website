<script lang="ts">
    let {
        members = [],
        subcommittee = [],
        strapiUrl
    }: { members: any[]; subcommittee: any[]; strapiUrl: string } = $props();

    let track = $state<HTMLDivElement>();

    // One page per group, and the id is the back-link anchor so a profile returns to the page it was opened from
    const pages = $derived([
        { id: 'committee', title: 'OUR COMMITTEE', fallback: 'Committee Member', members },
        {
            id: 'subcommittee',
            title: 'OUR SUBCOMMITTEE',
            fallback: 'Subcommittee Member',
            members: subcommittee
        }
    ]);

    // Whole-page steps that the track's scroll-smooth animates unless reduced motion is on
    function show(i: number) {
        track?.scrollTo({ left: i * track.clientWidth });
    }
</script>

<!--Faded and disabled at either end instead of hidden, so the pair always reads as a pager-->
{#snippet arrow(from: number, step: -1 | 1, button: string, icon: string)}
    {@const target = pages[from + step]}
    <button
        type="button"
        disabled={!target}
        aria-hidden={!target}
        aria-label={target ? `Show the ${target.id}` : undefined}
        onclick={() => show(from + step)}
        class="{button} shrink-0 items-center justify-center text-[#9a0002] enabled:hover:text-[#febd59] enabled:cursor-pointer disabled:opacity-20 transition"
    >
        <svg
            viewBox="0 0 24 48"
            fill="none"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            class={icon}
        >
            <polyline
                vector-effect="non-scaling-stroke"
                points={step < 0 ? '18,4 6,24 18,44' : '6,4 18,24 6,44'}
            />
        </svg>
    </button>
{/snippet}

<!--Edge to edge so pages slide in from the screen edge, not from an invisible line 32px in-->
<section id="committee" class="bg-[#e8eef5] py-8 min-h-[60vh] flex flex-col justify-center">
    <!--Snap track for swipe and trackpad paging, with the scrollbar hidden behind the arrows and dots
        and overscroll contained so a swipe past the last page never triggers browser back-->
    <div
        bind:this={track}
        class="flex overflow-x-auto snap-x snap-mandatory overscroll-x-contain motion-safe:scroll-smooth [scrollbar-width:none]"
    >
        {#each pages as page, i}
            <!--Each page carries its own heading and controls so they slide with the swipe and need no scroll tracking-->
            <div id={i > 0 ? page.id : undefined} class="flex flex-col w-full shrink-0 snap-start px-8">
                <h2 class="text-3xl md:text-5xl font-black text-[#9a0002] text-center mb-2">
                    {page.title}
                </h2>
                <p class="text-center mb-4 md:mb-8">
                    <a
                        href="/contributors"
                        class="text-base md:text-xl font-black text-[#9a0002] underline decoration-[#9a0002]/40 decoration-2 underline-offset-4 hover:decoration-[#9a0002] transition"
                    >
                        and our other contributors →
                    </a>
                </p>

                <!--Mobile pager sits under the heading where it is seen before the grid scrolls past-->
                <div class="flex md:hidden items-center justify-center gap-3 mb-6">
                    {@render arrow(i, -1, 'flex size-11', 'w-3.5 h-7 stroke-[3]')}
                    {#each pages as dot}
                        <span
                            aria-hidden="true"
                            class="size-2.5 rounded-full border-2 border-[#9a0002] {dot === page
                                ? 'bg-[#9a0002]'
                                : ''}"
                        ></span>
                    {/each}
                    {@render arrow(i, 1, 'flex size-11', 'w-3.5 h-7 stroke-[3]')}
                </div>

                <!--Fills the page down to the tallest page's height so the arrows sit at the same spot on every page-->
                <div class="flex flex-1 items-center justify-center gap-6">
                    {@render arrow(i, -1, 'hidden md:flex p-2', 'w-10 h-20 lg:w-14 lg:h-28 stroke-[5]')}

                    <!--Exact 1/3 and 1/4 widths against a w-full parent so card size never tracks member count and a short last row centres,
                        with cards pinned under the heading and an empty page stretched for its message-->
                    <div class="flex flex-wrap justify-center gap-y-10 w-full max-w-6xl min-w-0 {page.members.length ? 'self-start' : 'self-stretch'}">
                        {#each page.members as member}
                            <!--Whole card links to the profile, the underline is the always-on click cue and the border turns gold on hover-->
                            <a
                                href="/contributors/{member.documentId}?back=/%23{page.id}"
                                class="group flex flex-col items-center text-center gap-3 w-1/3 md:w-1/4 px-2 md:px-3"
                            >
                                <!--Fixed 3-line boxes that clamp long text keep every row of cards aligned-->
                                <h3 class="flex items-center justify-center w-full h-[3lh] text-base md:text-2xl font-black text-[#9a0002] leading-tight">
                                    <span class="line-clamp-3 wrap-anywhere">
                                        {member.current_committee_position ?? page.fallback}
                                    </span>
                                </h3>
                                <div class="w-full max-w-44 aspect-square rounded-full overflow-hidden border-4 border-[#9a0002] group-hover:border-[#febd59] transition bg-[#febd59]">
                                    {#if member.photo}
                                        <img
                                            src="{strapiUrl}{member.photo.url}"
                                            alt={member.photo.alternativeText ?? member.name}
                                            class="w-full h-full object-cover"
                                        />
                                    {:else}
                                        <!--Default: YTT bulb logo on brand gold, like the header-->
                                        <img
                                            src="/images/bulb.avif"
                                            alt="York Think Tank logo placeholder for {member.name}"
                                            class="w-full h-full object-contain p-6"
                                        />
                                    {/if}
                                </div>
                                <p class="flex items-center justify-center w-full h-[3lh] text-base md:text-xl text-[#030200]">
                                    <span class="line-clamp-3 wrap-anywhere underline decoration-[#9a0002]/40 decoration-2 underline-offset-4 group-hover:decoration-[#9a0002] transition">
                                        {member.name}
                                    </span>
                                </p>
                            </a>
                        {:else}
                            <!--Centred in the stretched page on desktop, kept near the pager on mobile where the page runs off screen-->
                            <p class="flex items-start md:items-center justify-center w-full py-10 text-base md:text-xl text-[#030200]/50">
                                The {page.id} will appear here soon.
                            </p>
                        {/each}
                    </div>

                    {@render arrow(i, 1, 'hidden md:flex p-2', 'w-10 h-20 lg:w-14 lg:h-28 stroke-[5]')}
                </div>
            </div>
        {/each}
    </div>
</section>
