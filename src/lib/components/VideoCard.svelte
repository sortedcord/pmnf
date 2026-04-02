<script lang="ts">
    import { getMetadataTypeById } from "$lib/metadata/registry";
    import type { FeedVideo } from "$lib/types";

    let { video }: { video: FeedVideo } = $props();
    const metadataConfig = $derived(getMetadataTypeById(video.metadataType));
</script>

<article class="video-card">
    <a href={`/videos/${video.id}`} class="card-link">
        <div class="thumb">{video.videoTracks[0]?.label ?? "Video"}</div>
        <div class="content">
            <p class="type">{metadataConfig.displayName}</p>
            <h3>{video.title}</h3>
            <p>{video.description || "No description yet."}</p>
            <small>By {video.uploader.name}</small>
        </div>
    </a>
</article>

<style>
    .video-card {
        border: 1px solid #2b2f3a;
        border-radius: 14px;
        overflow: hidden;
        background: #171a21;
    }
    .card-link {
        display: grid;
        grid-template-columns: 170px 1fr;
        color: inherit;
        text-decoration: none;
    }
    .thumb {
        display: grid;
        place-items: center;
        background: linear-gradient(135deg, #4f46e5, #0ea5e9);
        font-weight: 700;
        min-height: 120px;
    }
    .content {
        padding: 0.9rem 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
    }
    .type {
        margin: 0;
        font-size: 0.75rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: #93c5fd;
    }
    h3,
    p,
    small {
        margin: 0;
    }
    p {
        color: #c6d0e3;
    }
    @media (max-width: 720px) {
        .card-link {
            grid-template-columns: 1fr;
        }
    }
</style>
