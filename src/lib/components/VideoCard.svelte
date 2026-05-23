<script lang="ts">
    import { getMetadataTypeById } from "$lib/metadata/registry";
    import type { FeedVideo } from "$lib/types";
    import { formatDuration } from "$lib/utils/format";

    let { video }: { video: FeedVideo } = $props();
    const metadataConfig = $derived(getMetadataTypeById(video.metadataType));
</script>

<article class="video-card">
    <a href={`/videos/${video.id}`} class="card-link">
        <div class="thumb-wrap">
            <div
                class="thumb"
                style="background-image: url('{video.thumbnailUrl ??
                    video.videoTracks[0]?.url}')"
            >
                {#if video.durationSeconds}
                    <div class="duration">
                        {formatDuration(video.durationSeconds)}
                    </div>
                {/if}
            </div>
        </div>

        <div class="meta-row">
            <img class="avatar" src="/favicon.svg" alt="uploader" />
            <div class="meta-text">
                <h3 class="title">{video.title}</h3>
                <div class="sub">
                    {video.uploader.name} • {metadataConfig.displayName}
                </div>
            </div>
        </div>
    </a>
</article>

<style>
    .video-card {
        background: transparent;
    }
    .card-link {
        color: inherit;
        text-decoration: none;
        display: block;
    }

    .thumb-wrap {
        position: relative;
        width: 100%;
        padding-top: 56.25%;
        border-radius: 8px;
        overflow: hidden;
        background: #000;
    }
    .thumb {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
    }
    .duration {
        position: absolute;
        right: 6px;
        bottom: 6px;
        background: rgba(0, 0, 0, 0.7);
        color: #fff;
        padding: 4px 6px;
        border-radius: 4px;
        font-size: 0.8rem;
    }

    .meta-row {
        display: flex;
        gap: 0.75rem;
        margin-top: 0.6rem;
        align-items: flex-start;
    }
    .avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        object-fit: cover;
    }
    .meta-text {
        display: flex;
        flex-direction: column;
    }
    .title {
        margin: 0;
        font-size: 0.95rem;
    }
    .sub {
        color: #94a3b8;
        font-size: 0.85rem;
        margin-top: 6px;
    }
</style>
