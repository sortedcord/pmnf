<script lang="ts">
    import { goto } from "$app/navigation";

    let mode = $state<"login" | "signup">("login");
    let name = $state("");
    let email = $state("");
    let password = $state("");
    let error = $state("");
    let loading = $state(false);

    const submit = async () => {
        error = "";
        loading = true;
        const endpoint =
            mode === "login" ? "/api/auth/login" : "/api/auth/signup";
        const payload =
            mode === "login" ? { email, password } : { name, email, password };

        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(payload),
        });

        const result = await response.json();
        loading = false;

        if (!response.ok) {
            error = result.error ?? "Authentication failed";
            return;
        }

        await goto("/dashboard");
    };
</script>

<section class="auth-shell">
    <h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>
    <p>
        Session-based auth for the MVP. JWT can be swapped in later without API
        shape changes.
    </p>

    <div class="tabs">
        <button
            type="button"
            class:active={mode === "login"}
            onclick={() => (mode = "login")}>Login</button
        >
        <button
            type="button"
            class:active={mode === "signup"}
            onclick={() => (mode = "signup")}>Sign up</button
        >
    </div>

    <form
        onsubmit={(event) => {
            event.preventDefault();
            void submit();
        }}
    >
        {#if mode === "signup"}
            <label>
                Display Name
                <input bind:value={name} required minlength="2" />
            </label>
        {/if}
        <label>
            Email
            <input bind:value={email} type="email" required />
        </label>
        <label>
            Password
            <input
                bind:value={password}
                type="password"
                required
                minlength="8"
            />
        </label>

        {#if error}
            <p class="error">{error}</p>
        {/if}
        <button type="submit" disabled={loading}
            >{loading
                ? "Please wait…"
                : mode === "login"
                  ? "Login"
                  : "Create account"}</button
        >
    </form>
</section>

<style>
    .auth-shell {
        max-width: 520px;
        display: grid;
        gap: 1rem;
    }
    .tabs {
        display: flex;
        gap: 0.5rem;
    }
    .tabs button.active {
        background: #4f46e5;
        color: #fff;
    }
    form {
        display: grid;
        gap: 0.7rem;
    }
    label {
        display: grid;
        gap: 0.3rem;
    }
    input,
    button {
        border: 1px solid #334155;
        background: #111827;
        color: #f8fafc;
        padding: 0.6rem 0.7rem;
        border-radius: 10px;
    }
    .error {
        color: #fca5a5;
    }
</style>
