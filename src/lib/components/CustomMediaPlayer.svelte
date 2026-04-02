<script lang="ts">
    import { onDestroy, tick } from "svelte";
    import type { MediaTrack } from "$lib/types";

    let {
        videoTracks = [],
        audioTracks = [],
    }: { videoTracks?: MediaTrack[]; audioTracks?: MediaTrack[] } = $props();

    let selectedVideo = $state(0);
    let selectedAudio = $state(0);
    let videoEl: HTMLVideoElement;
    let audioEl = $state<HTMLAudioElement | undefined>(undefined);

    const syncFromVideo = () => {
        if (!audioEl) return;
        if (Math.abs(videoEl.currentTime - audioEl.currentTime) > 0.25) {
            audioEl.currentTime = videoEl.currentTime;
        }
    };

    const onPlay = () => {
        if (audioTracks.length > 0 && audioEl) {
            audioEl.playbackRate = videoEl.playbackRate;
            audioEl.currentTime = videoEl.currentTime;
            void audioEl.play().catch(() => undefined);
        }
    };

    const onPause = () => {
        if (audioEl) audioEl.pause();
    };

    const onRateChange = () => {
        if (audioEl) audioEl.playbackRate = videoEl.playbackRate;
    };

    const onVolumeChange = () => {
        if (audioEl) audioEl.volume = videoEl.volume;
    };

    const switchVideoTrack = async (index: number) => {
        const previousTime = videoEl?.currentTime ?? 0;
        const wasPlaying = !videoEl?.paused;
        selectedVideo = index;
        await tick();
        if (!videoEl) return;
        videoEl.currentTime = previousTime;
        if (wasPlaying) void videoEl.play().catch(() => undefined);
    };

    const switchAudioTrack = async (index: number) => {
        const previousTime = videoEl?.currentTime ?? 0;
        const wasPlaying = !videoEl?.paused;
        selectedAudio = index;
        await tick();
        if (!audioEl) return;
        audioEl.currentTime = previousTime;
        audioEl.playbackRate = videoEl.playbackRate;
        if (wasPlaying) void audioEl.play().catch(() => undefined);
    };

    onDestroy(() => {
        if (audioEl) audioEl.pause();
    });
</script>

<div class="player-wrap">
    <video
        bind:this={videoEl}
        src={videoTracks[selectedVideo]?.url}
        controls
        onplay={onPlay}
        onpause={onPause}
        onseeking={syncFromVideo}
        ontimeupdate={syncFromVideo}
        onratechange={onRateChange}
        onvolumechange={onVolumeChange}
    >
        <track
            kind="captions"
            src="/captions/empty.vtt"
            srclang="en"
            label="No captions"
            default
        />
    </video>

    {#if audioTracks.length > 0}
        <audio
            bind:this={audioEl}
            src={audioTracks[selectedAudio]?.url}
            preload="auto"
        ></audio>
    {/if}

    <div class="track-row">
        <label>
            Video Track
            <select
                bind:value={selectedVideo}
                onchange={(event) =>
                    switchVideoTrack(
                        Number(
                            (event.currentTarget as HTMLSelectElement).value,
                        ),
                    )}
            >
                {#each videoTracks as track, index}
                    <option value={index}>{track.label}</option>
                {/each}
            </select>
        </label>

        {#if audioTracks.length > 0}
            <label>
                Audio Track
                <select
                    bind:value={selectedAudio}
                    onchange={(event) =>
                        switchAudioTrack(
                            Number(
                                (event.currentTarget as HTMLSelectElement)
                                    .value,
                            ),
                        )}
                >
                    {#each audioTracks as track, index}
                        <option value={index}>{track.label}</option>
                    {/each}
                </select>
            </label>
        {/if}
    </div>
</div>

<style>
    .player-wrap {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
    }
    video {
        width: 100%;
        max-height: min(62vh, 640px);
        border-radius: 14px;
        background: #000;
    }
    .track-row {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
    }
    label {
        display: flex;
        flex-direction: column;
        font-size: 0.85rem;
        gap: 0.3rem;
    }
    select {
        border-radius: 8px;
        border: 1px solid #374151;
        padding: 0.4rem 0.6rem;
        background: #111827;
        color: #f3f4f6;
    }
</style>
