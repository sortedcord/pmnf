import { writable } from 'svelte/store';
import type { PublicUser } from '$lib/types';

export const sessionUser = writable<PublicUser | null>(null);
