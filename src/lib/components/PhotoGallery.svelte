<script lang="ts">
    import { createEventDispatcher } from 'svelte';
    import LazyImage from './LazyImage.svelte';
    import { fade } from 'svelte/transition';

    export let currentPhotos: { src: string; name: string }[] = [];

    let currentIndex = 0;
    let zoomLevel = 100; 

    function showNext() {
        currentIndex = (currentIndex + 1) % currentPhotos.length;
    }

    function showPrev() {
        currentIndex = (currentIndex - 1 + currentPhotos.length) % currentPhotos.length;
    }

    // Keyboard navigation
    function handleKeydown(event: KeyboardEvent) {
        if (event.key === 'ArrowRight') {
            showNext();
        } else if (event.key === 'ArrowLeft') {
            showPrev();
        }
    }
    function handleMouseWheel(event: WheelEvent) {
        if (event.deltaY < 0) {
            zoomLevel = Math.min(300, zoomLevel + 10);
        } else {
            zoomLevel = Math.max(10, zoomLevel - 10);
        }
    }
</script>

<svelte:window on:keydown={handleKeydown} on:wheel={handleMouseWheel} />

<div class="w-full object-cover bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center">
    {#if currentPhotos.length > 0}
        <div  style="transform: scale({zoomLevel / 100});"  class=" inset-0 flex items-center justify-center" title="{currentPhotos[currentIndex].name}">
            {#key currentIndex && currentPhotos[currentIndex].src}
                <LazyImage
                    src={currentPhotos[currentIndex].src}
                    alt={currentPhotos[currentIndex].name}
                  
                    className="max-w-full max-h-full object-cover rounded-lg"
                    transition={fade}
                />
            {/key}
        </div>

        <!-- Navigation Buttons -->
        <button
            class=" fixed left-4 p-3 bg-gray-800 text-white rounded-full shadow-lg hover:bg-gray-700 transition-colors duration-200 z-10"
            on:click={showPrev}
            aria-label="Previous photo"
        >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
        </button>
        <button
            class="fixed right-4 p-3 bg-gray-800 text-white rounded-full shadow-lg hover:bg-gray-700 transition-colors duration-200 z-10"
            on:click={showNext}
            aria-label="Next photo"
        >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
        </button>

        <!-- Photo Counter -->
        <div class="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-sm px-3 py-1 rounded-full shadow-lg">
            {currentIndex + 1} / {currentPhotos.length}
        </div>
    {:else}
        <p class="text-gray-600">Select a folder to view photos.</p>
    {/if}
</div>
