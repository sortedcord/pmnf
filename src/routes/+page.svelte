<script lang="ts">
    import VideoCard from "$lib/components/VideoCard.svelte";
    import type { FeedVideo } from "$lib/types";

    let { data }: { data: { videos: FeedVideo[] } } = $props();
</script>

<section class="feed">
    <header>
        <h1>PMNF Feed</h1>
        <p>
            Metadata-first media hosting for videos, music, movies, and shows.
        </p>
    </header>

    {#if data.videos.length === 0}
        <p class="empty">
            No uploads yet. Sign in and publish your first entry.
        </p>
    {:else}
        <div class="grid">
            {#each data.videos as video}
                <VideoCard {video} />
            {/each}
        </div>
    {/if}
</section>

<style>
    .feed {
        display: grid;
        gap: 1rem;
    }
    header :is(h1, p) {
        margin: 0;
    }
    .grid {
        display: grid;
        gap: 1rem;
        grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
        align-items: start;
    }
    @media (min-width: 1100px) {
        .grid {
            grid-template-columns: repeat(4, 1fr);
        }
    }
    @media (min-width: 800px) and (max-width: 1099px) {
        .grid {
            grid-template-columns: repeat(3, 1fr);
        }
    }
    @media (min-width: 560px) and (max-width: 799px) {
        .grid {
            grid-template-columns: repeat(2, 1fr);
        }
    }
    .empty {
        border: 1px dashed #334155;
        border-radius: 12px;
        padding: 1rem;
    }
</style>
