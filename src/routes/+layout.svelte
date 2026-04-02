<script lang="ts">
	import { invalidateAll } from "$app/navigation";
	import favicon from "$lib/assets/favicon.svg";
	import { sessionUser } from "$lib/stores/session";

	let { data, children } = $props<{
		data: App.PageData;
		children: () => unknown;
	}>();

	$effect(() => {
		sessionUser.set(data.user ?? null);
	});

	const logout = async () => {
		await fetch("/api/auth/logout", { method: "POST" });
		await invalidateAll();
	};
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="shell">
	<header>
		<a href="/" class="brand">PMNF</a>
		<nav>
			<a href="/">Home</a>
			<a href="/upload">Upload</a>
			<a href="/dashboard">Dashboard</a>
			{#if data.user}
				<button type="button" onclick={logout}>Logout</button>
			{:else}
				<a href="/auth">Login</a>
			{/if}
		</nav>
	</header>

	<main>
		{@render children()}
	</main>
</div>

<style>
	:global(body) {
		margin: 0;
		font-family: Inter, system-ui, sans-serif;
		background: #090b12;
		color: #f8fafc;
	}
	.shell {
		max-width: 1100px;
		margin: 0 auto;
		padding: 1rem;
	}
	header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		margin-bottom: 1.2rem;
	}
	.brand {
		font-weight: 800;
		font-size: 1.2rem;
	}
	nav {
		display: flex;
		gap: 0.8rem;
		align-items: center;
		flex-wrap: wrap;
	}
	a {
		color: #c7d2fe;
		text-decoration: none;
	}
	button {
		border: 1px solid #334155;
		background: #111827;
		color: #e2e8f0;
		padding: 0.45rem 0.7rem;
		border-radius: 8px;
	}
</style>
