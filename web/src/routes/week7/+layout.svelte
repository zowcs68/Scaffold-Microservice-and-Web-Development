<script lang="ts">
  import type { Snippet } from 'svelte';
  import Navbar from '../../lib/week7/compnents/Navbar.svelte';

  let { children }: { children: Snippet } = $props();
</script>

<svelte:head>
  <title>Week 7 — Routing and data loading</title>
</svelte:head>

<Navbar />

<div class="content">
  {@render children()}
</div>

<style>
  .content {
    padding: 2rem;
  } 

</style>  