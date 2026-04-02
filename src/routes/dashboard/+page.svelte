<script lang="ts">
    import VideoCard from "$lib/components/VideoCard.svelte";
    import type { FeedVideo, PublicUser } from "$lib/types";

    let { data }: { data: { user: PublicUser | null; videos: FeedVideo[] } } =
        $props();
</script>

<section class="dashboard">
    {#if !data.user}
        <h1>Dashboard</h1>
        <p>Please <a href="/auth">login</a> to view your uploads.</p>
    {:else}
        <header>
            <h1>{data.user.name}'s Dashboard</h1>
            <p>{data.user.email}</p>
        </header>

        {#if data.videos.length === 0}
            <p>
                You have no uploads yet. Head to <a href="/upload">upload</a>.
            </p>
        {:else}
            <div class="grid">
                {#each data.videos as video}
                    <VideoCard {video} />
                {/each}
            </div>
        {/if}
    {/if}
</section>

<style>
    .dashboard {
        display: grid;
        gap: 1rem;
    }
    header :is(h1, p) {
        margin: 0;
    }
    .grid {
        display: grid;
        gap: 1rem;
    }
</style>
