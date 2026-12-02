<script lang="ts">
    import { formatDate } from '$lib/format';

    type Video = { id: string; title: string; published: string; thumbnail: string };
    let { videos = [], channelUrl }: { videos: Video[]; channelUrl: string | null } = $props();

    // Null until a rail click, so the newest video loads paused and only a chosen one autoplays
    let selected = $state<string | null>(null);
    const current = $derived(videos.find((v) => v.id === selected) ?? videos[0]);
</script>

<!--Civitas News: the channel's newest videos as one featured player plus a rail that swaps it,
    so only one YouTube iframe ever loads, on the burgundy and gold scheme of the Projects section-->
<section
    id="news"
    class="bg-[#9a0002] px-6 py-12 md:px-8 md:py-16 min-h-[60vh] flex flex-col justify-center"
>
    <h2 class="text-3xl md:text-5xl font-black text-[#febd59] text-center mb-2">CIVITAS NEWS</h2>
    <!--Channel link only once a channel is set in the CMS-->
    {#if channelUrl}
        <p class="text-center mb-8 md:mb-12">
            <a
                href={channelUrl}
                target="_blank"
                rel="noopener"
                class="text-base md:text-xl font-black text-[#febd59] underline decoration-[#febd59]/40 decoration-2 underline-offset-4 hover:decoration-[#febd59] transition"
            >
                watch more on YouTube ↗
            </a>
        </p>
    {/if}

    {#if current}
        <!--White cards in gold frames like the Projects cards, side by side only from xl where the one-third
            rail is wide enough for a thumbnail and title-->
        <div class="w-full md:w-[85vw] mx-auto grid xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-6 xl:gap-8">
            <div class="bg-white rounded-lg shadow-md border-4 border-[#febd59] overflow-hidden">
                <!--Recreated per video so swapping never stacks iframe entries onto the browser's back history-->
                {#key current.id}
                    <iframe
                        src="https://www.youtube-nocookie.com/embed/{current.id}{selected ? '?autoplay=1' : ''}"
                        title={current.title}
                        loading="lazy"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerpolicy="strict-origin-when-cross-origin"
                        allowfullscreen
                        class="block w-full aspect-video"
                    ></iframe>
                {/key}
                <div class="p-4 md:p-6">
                    <h3 class="text-xl md:text-3xl font-black text-[#9a0002] leading-tight">
                        {current.title}
                    </h3>
                    <p class="mt-1 text-sm md:text-base text-[#030200]/50">
                        {formatDate(current.published)}
                    </p>
                </div>
            </div>

            <div class="flex flex-col bg-white rounded-lg shadow-md border-4 border-[#febd59] p-4 md:p-6">
                <h3 class="text-2xl md:text-3xl font-black text-[#9a0002] mb-4 md:mb-6">Latest uploads</h3>
                <!--Two columns while the rail sits under the player, and beside it the items spread down
                    to the player's height so the card has no empty tail-->
                <ul class="grid md:grid-cols-2 xl:flex xl:flex-col xl:justify-between xl:flex-1 gap-4 md:gap-5">
                    {#each videos as video}
                        {@const playing = video.id === current.id}
                        <li>
                            <button
                                type="button"
                                onclick={() => (selected = video.id)}
                                aria-current={playing}
                                class="group flex items-center gap-3 md:gap-4 w-full text-left cursor-pointer"
                            >
                                <!--Thumbnail border and play badge go gold on hover and stay gold while playing, like the committee cards-->
                                <div
                                    class="relative shrink-0 w-2/5 aspect-video rounded overflow-hidden border-4 transition {playing
                                        ? 'border-[#febd59]'
                                        : 'border-[#9a0002] group-hover:border-[#febd59]'}"
                                >
                                    <img
                                        src={video.thumbnail}
                                        alt=""
                                        loading="lazy"
                                        class="w-full h-full object-cover"
                                    />
                                    <span aria-hidden="true" class="absolute inset-0 flex items-center justify-center">
                                        <span
                                            class="flex items-center justify-center size-8 md:size-9 rounded-full transition {playing
                                                ? 'bg-[#febd59] text-[#9a0002]'
                                                : 'bg-[#9a0002]/90 text-[#faf8f0] group-hover:bg-[#febd59] group-hover:text-[#9a0002]'}"
                                        >
                                            <svg viewBox="0 0 24 24" class="size-4 ml-0.5 fill-current">
                                                <path d="M6 4l14 8-14 8z" />
                                            </svg>
                                        </span>
                                    </span>
                                </div>
                                <div class="min-w-0">
                                    {#if playing}
                                        <span
                                            class="inline-block mb-1 text-[10px] md:text-xs font-black uppercase tracking-widest text-[#9a0002] bg-[#febd59] rounded-full px-2 py-0.5"
                                        >
                                            Now playing
                                        </span>
                                    {/if}
                                    <p
                                        class="text-sm md:text-base font-black text-[#9a0002] leading-tight line-clamp-2 underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-[#9a0002] transition"
                                    >
                                        {video.title}
                                    </p>
                                    <p class="mt-0.5 text-xs md:text-sm text-[#030200]/50">
                                        {formatDate(video.published)}
                                    </p>
                                </div>
                            </button>
                        </li>
                    {/each}
                </ul>
            </div>
        </div>
    {:else}
        <p class="text-base md:text-xl text-[#faf8f0]/70 text-center">Civitas News is coming soon.</p>
    {/if}
</section>
