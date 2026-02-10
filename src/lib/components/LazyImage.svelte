<script lang="ts">
    import { onMount, onDestroy } from "svelte";

    export let src;
    export let alt = "";
    export let className = "";
    export let zoomLevel = 100; // Default zoom level
    export let transition: (
        node: Element,
        params?: any,
    ) => {
        delay?: number;
        duration?: number;
        easing?: (t: number) => number;
        css?: (t: number, u: number) => string;
        tick?: (t: number, u: number) => void;
    };
    // Helper action to apply transition if provided
    function transitionFn(node: Element) {
        return transition(node);
    }

    let imageElement: HTMLElement | null = null;
    let loaded = false;

    // Intersection Observer callback
    const observerCallback = (
        entries: IntersectionObserverEntry[],
        observer: IntersectionObserver,
    ) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                // Image is in viewport, load it
                loaded = true;
                observer.unobserve(entry.target); // Stop observing once loaded
            }
        });
    };

    let observer: IntersectionObserver | null = null;

    onMount(() => {
        // Create Intersection Observer
        observer = new IntersectionObserver(observerCallback, {
            root: null, // viewport
            rootMargin: "0px",
            threshold: 0.1, // Trigger when 10% of the image is visible
        });

        if (imageElement) {
            observer.observe(imageElement);
        }
    });

    onDestroy(() => {
        if (observer && imageElement) {
            observer.unobserve(imageElement);
        }
    });
</script>

{#if loaded}
    <img
        bind:this={imageElement}
         style="transform: scale({zoomLevel / 100});"
        {src}
        {alt}
        class={className}
        transition:transitionFn
    />
{:else}
    <!-- Placeholder or spinner while loading -->
    <div
        bind:this={imageElement}
        class="{className} bg-gray-300 flex items-center justify-center text-gray-500 animate-pulse"
    >
        Loading...
    </div>
{/if}

<style>
    /* Ensure placeholder has dimensions for observer to work */
    div {
        min-width: 100px; /* Adjust as needed */
        min-height: 100px; /* Adjust as needed */
    }
</style>
