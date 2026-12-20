<script lang="ts">
  import type { Snippet } from 'svelte';

  let { children }: { children: Snippet } = $props();
  let demoSignedIn = $state<boolean>(false);
</script>

<svelte:head>
  <title>Week 7 — Routing and data loading</title>
</svelte:head>

<nav aria-label="เมนูตัวอย่าง Week 7">
  <div>
    <a href="/week7">หน้าทรัพยากร</a>
    <a href="/week7/account">หน้าบัญชีตัวอย่าง</a>
  </div>

  <div>
    {#if demoSignedIn}
      <button type="button" onclick={() => (demoSignedIn = false)}>
        ออกจากระบบ
      </button>
    {:else}
      <button type="button" onclick={() => (demoSignedIn = true)}>
        เข้าสู่ระบบ
      </button>
    {/if}
  </div>
</nav>

{@render children()}

<style>
  nav {
    border: 1px solid black;
    padding: 2% 9%;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
</style>  