import { describe, expect, it } from 'vitest';
import { formatMetadataValue, getMetadataTypeById, getValueByPath } from '$lib/metadata/registry';

describe('metadata registry', () => {
    it('falls back to generic type for unknown metadata types', () => {
        const config = getMetadataTypeById('future_unknown_type');
        expect(config.type).toBe('generic');
    });

    it('resolves nested values by path', () => {
        const value = getValueByPath({ movie: { cast: ['A', 'B'] } }, 'movie.cast');
        expect(value).toEqual(['A', 'B']);
    });

    it('formats arrays to comma-separated strings', () => {
        expect(formatMetadataValue(['one', 'two'])).toBe('one, two');
    });
});
