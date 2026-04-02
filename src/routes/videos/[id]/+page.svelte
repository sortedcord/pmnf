<script lang="ts">
    import CustomMediaPlayer from "$lib/components/CustomMediaPlayer.svelte";
    import MetadataRenderer from "$lib/components/MetadataRenderer.svelte";
    import type { FeedVideo } from "$lib/types";

    let { data }: { data: { video: FeedVideo } } = $props();
</script>

<article class="watch-page">
    <header>
        <h1>{data.video.title}</h1>
        <p>{data.video.description}</p>
        <small>Uploaded by {data.video.uploader.name}</small>
    </header>

    <div class="layout-grid">
        <section>
            <CustomMediaPlayer
                videoTracks={data.video.videoTracks}
                audioTracks={data.video.audioTracks}
            />
        </section>
        <aside>
            <MetadataRenderer
                metadataType={data.video.metadataType}
                metadata={data.video.metadata}
            />
        </aside>
    </div>
</article>

<style>
    .watch-page {
        display: grid;
        gap: 1rem;
    }
    header :is(h1, p, small) {
        margin: 0;
    }
    .layout-grid {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 1rem;
    }
    @media (max-width: 960px) {
        .layout-grid {
            grid-template-columns: 1fr;
        }
    }
</style>
