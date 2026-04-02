<script lang="ts">
    import {
        formatMetadataValue,
        getMetadataTypeById,
        getValueByPath,
    } from "$lib/metadata/registry";
    import type { JsonObject } from "$lib/types";

    let {
        metadataType,
        metadata,
    }: { metadataType: string; metadata: JsonObject } = $props();

    const config = $derived(getMetadataTypeById(metadataType));
    const configuredPaths = $derived(
        new Set(
            config.sections.flatMap((section) =>
                section.fields.map((field) => field.path),
            ),
        ),
    );

    const extraEntries = $derived(
        Object.entries(metadata).filter(([key]) => !configuredPaths.has(key)),
    );
</script>

<section class="metadata-shell">
    <header class="hero">
        <h2>
            {formatMetadataValue(
                getValueByPath(metadata, config.hero.titlePath ?? "headline"),
            )}
        </h2>
        <p>
            {formatMetadataValue(
                getValueByPath(
                    metadata,
                    config.hero.subtitlePath ?? "subheadline",
                ),
            )}
        </p>
    </header>

    {#each config.sections as section}
        <article class="meta-section">
            <h3>{section.title}</h3>
            <dl>
                {#each section.fields as field}
                    <div class:prominent={field.prominent}>
                        <dt>{field.label}</dt>
                        <dd>
                            {formatMetadataValue(
                                getValueByPath(metadata, field.path),
                            )}
                        </dd>
                    </div>
                {/each}
            </dl>
        </article>
    {/each}

    {#if extraEntries.length > 0}
        <article class="meta-section">
            <h3>Additional Metadata</h3>
            <dl>
                {#each extraEntries as [key, value]}
                    <div>
                        <dt>{key}</dt>
                        <dd>{formatMetadataValue(value)}</dd>
                    </div>
                {/each}
            </dl>
        </article>
    {/if}
</section>

<style>
    .metadata-shell {
        display: grid;
        gap: 1rem;
    }
    .hero {
        border: 1px solid #30394a;
        border-radius: 12px;
        padding: 0.9rem;
        background: linear-gradient(
            135deg,
            rgba(79, 70, 229, 0.18),
            rgba(2, 132, 199, 0.12)
        );
    }
    .hero :is(h2, p) {
        margin: 0;
    }
    .meta-section {
        border: 1px solid #30394a;
        border-radius: 12px;
        padding: 0.9rem;
    }
    .meta-section h3 {
        margin-top: 0;
    }
    dl {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        gap: 0.7rem;
        margin: 0;
    }
    dt {
        font-size: 0.78rem;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #94a3b8;
    }
    dd {
        margin: 0.2rem 0 0;
        font-weight: 600;
    }
    .prominent dd {
        font-size: 1.05rem;
    }
</style>
