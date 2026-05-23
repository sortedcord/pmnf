<script lang="ts">
    import { goto } from "$app/navigation";
    import { getMetadataTypes } from "$lib/metadata/registry";
    import type { JsonObject } from "$lib/types";

    const metadataTypes = getMetadataTypes();
    let selectedType = $state("generic");
    let title = $state("");
    let description = $state("");
    let metadataText = $state(
        JSON.stringify(metadataTypes[0].defaultMetadataTemplate, null, 2),
    );
    let durationSeconds = $state<number | null>(null);
    let error = $state("");
    let loading = $state(false);

    const selectedConfig = $derived(
        metadataTypes.find((item) => item.type === selectedType) ??
            metadataTypes[0],
    );

    $effect(() => {
        metadataText = JSON.stringify(
            selectedConfig.defaultMetadataTemplate,
            null,
            2,
        );
    });

    const submit = async (form: HTMLFormElement) => {
        error = "";
        loading = true;
        let parsedMetadata: JsonObject;
        try {
            parsedMetadata = JSON.parse(metadataText) as JsonObject;
        } catch {
            error = "Metadata JSON is invalid.";
            loading = false;
            return;
        }

        const formData = new FormData(form);
        formData.set("metadataType", selectedType);
        formData.set("title", title);
        formData.set("description", description);
        formData.set("metadata", JSON.stringify(parsedMetadata));
        if (durationSeconds !== null)
            formData.set("durationSeconds", String(durationSeconds));

        const response = await fetch("/api/videos", {
            method: "POST",
            body: formData,
        });
        const result = await response.json();
        loading = false;

        if (!response.ok) {
            error = result.error ?? "Upload failed";
            return;
        }

        await goto(`/videos/${result.id}`);
    };
</script>

<section class="upload-page">
    <h1>Upload Content</h1>
    <p>Attach compatible video/audio tracks and provide rich metadata JSON.</p>

    <form
        onsubmit={(event) => {
            event.preventDefault();
            void submit(event.currentTarget as HTMLFormElement);
        }}
    >
        <label>
            Title
            <input bind:value={title} required minlength="2" />
        </label>
        <label>
            Description
            <textarea bind:value={description} rows="3"></textarea>
        </label>

        <label>
            Metadata Type
            <select bind:value={selectedType}>
                {#each metadataTypes as type}
                    <option value={type.type}>{type.displayName}</option>
                {/each}
            </select>
        </label>

        <label>
            Video Tracks (required)
            <input
                name="videoTracks"
                type="file"
                accept="video/*"
                multiple
                required
            />
        </label>
        <label>
            Audio Tracks (optional)
            <input name="audioTracks" type="file" accept="audio/*" multiple />
        </label>

        <label>
            Metadata JSON
            <textarea bind:value={metadataText} rows="14" spellcheck="false"
            ></textarea>
        </label>

        {#if error}
            <p class="error">{error}</p>
        {/if}

        <button type="submit" disabled={loading}
            >{loading ? "Uploading…" : "Upload"}</button
        >
    </form>
</section>

<style>
    .upload-page {
        display: grid;
        gap: 1rem;
        max-width: 760px;
    }
    form {
        display: grid;
        gap: 0.8rem;
    }
    label {
        display: grid;
        gap: 0.35rem;
    }
    input,
    textarea,
    select,
    button {
        border: 1px solid #334155;
        background: #0f172a;
        color: #e2e8f0;
        padding: 0.6rem 0.7rem;
        border-radius: 10px;
        font: inherit;
    }
    .error {
        color: #fca5a5;
    }
</style>
