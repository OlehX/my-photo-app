<script lang="ts">
    import { createEventDispatcher } from 'svelte';

    export let folderTree; // Array of { name, type, path, children }
    const dispatch = createEventDispatcher();

    import { writable } from 'svelte/store';

    // Store for expanded folder paths
    const expanded = writable<Set<string>>(new Set());

    function selectFolder(path: string) {
        dispatch('select-folder', path);
    }

    function toggleExpand(path: string) {
        expanded.update(set => {
            const newSet = new Set(set);
            if (newSet.has(path)) {
                newSet.delete(path);
            } else {
                newSet.add(path);
            }
            return newSet;
        });
    }
</script>

<ul class="space-y-1">

    {#each folderTree as node (node.path)}
        {#if node.type === 'folder'}
            <li>
                <div class="flex items-center">
                    {#if node.children && node.children.length > 0}
                        <button
                            class="mr-1"
                            on:click={() => toggleExpand(node.path)}
                            aria-label="Toggle expand"
                            tabindex="-1"
                        >
                            {#if $expanded.has(node.path)}
                                <span>➖</span>
                            {:else}
                                <span>➕</span>
                            {/if}
                        </button>
                    {:else}
                        <span class="mr-5"></span>
                    {/if}
                    <button
                        class="w-full text-left p-2 rounded-md hover:bg-gray-100 transition-colors duration-200 text-gray-700"
                        on:click={() => selectFolder(node.path)}
                    >
                        📁 {node.name}
                    </button>
                </div>
                {#if node.children && node.children.length > 0 && $expanded.has(node.path)}
                    <ul class="ml-4 border-l border-gray-200 pl-2 space-y-1">
                        <svelte:self folderTree={node.children} on:select-folder />
                    </ul>
                {/if}
            </li>
        {/if}
    {/each}
</ul>