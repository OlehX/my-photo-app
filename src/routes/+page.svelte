<script>
    import { onMount } from "svelte";
    import FolderTree from "$lib/components/FolderTree.svelte";
    import PhotoGallery from "$lib/components/PhotoGallery.svelte";
    import { slide } from "svelte/transition";

    // Base URL for the backend API
    const API_BASE_URL = "http://192.168.0.118:3000";

    /**
     * @typedef {Object} FolderNode
     * @property {string} name
     * @property {string} path
     * @property {'folder'|'file'} type
     * @property {FolderNode[]=} children
     */

    /** @type {FolderNode[]} */
    let folderTree = [];
    /**
     * @type {any[]}
     */
    let currentPhotos = [];
    let selectedFolder = "";
    let errorMessage = "";
    let loading = true;
    let showFolderTree = true; // State to control folder tree visibility

    $: filteredPhotos = currentPhotos.filter((photo) =>
        photo.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    // Function to fetch folder tree and photos
    async function fetchPhotos(folderPath = "") {
        loading = true;
        errorMessage = "";
        try {
            const response = await fetch(`${API_BASE_URL}/api/photos`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            folderTree = data; // Store the full tree

            // Filter photos for the initial or selected folder
            updateCurrentPhotos(data, folderPath);
        } catch (error) {
            console.error("Could not fetch photos:", error);
            errorMessage = `Failed to load photos: ${error instanceof Error ? error.message : String(error)}. Make sure the Node.js backend is running and 'PHOTOS_ROOT_DIR' is correctly configured.`;
        } finally {
            loading = false;
        }
    }

    // Recursively find photos in a given path
    /**
     * @param {FolderNode[]} nodes
     * @param {string} targetPath
     * @returns {FolderNode[]}
     */
    function findPhotosInPath(nodes, targetPath) {
        let photos = [];
        for (const node of nodes) {
            const fullNodePath = node.path;
            if (node.type === "folder" && fullNodePath === targetPath) {
                // Found the target folder, collect all files within it
                if (node.children) {
                    collectFiles(node.children, photos, fullNodePath);
                }
                break; // Stop searching once the target folder is found
            } else if (node.type === "folder" && node.children) {
                // If not the target, search in children
                const found = findPhotosInPath(node.children, targetPath);
                if (found.length > 0) {
                    photos = found;
                    break;
                }
            } else if (node.type === "file" && targetPath === "") {
                // For root level, include all files directly
                photos.push(node);
            }
        }
        return photos;
    }

    /**
     * @param {FolderNode[]} nodes
     * @param {any[]} photosArray
     * @param {string} currentFolderPath
     */
    function collectFiles(nodes, photosArray, currentFolderPath) {
        for (const node of nodes) {
            if (node.type === "file") {
                photosArray.push(node);
            } else if (node.type === "folder" && node.children) {
                collectFiles(node.children, photosArray, currentFolderPath); // Recurse into subfolders
            }
        }
    }

    // Update currentPhotos based on selected folder
    /**
     * @param {FolderNode[]} tree
     * @param {string} folderPath
     */
    function updateCurrentPhotos(tree, folderPath) {
        selectedFolder = folderPath;
        if (folderPath === "") {
            // Show all photos from the root if no specific folder is selected
            currentPhotos = [];
            collectFiles(tree, currentPhotos, "");
        } else {
            currentPhotos = findPhotosInPath(tree, folderPath);
        }
        // Prepend backend URL to image paths
        currentPhotos = currentPhotos.map((photo) => ({
            ...photo,
            src: `${API_BASE_URL}/images/${photo.path}`,
        }));
    }

    // Handle folder selection from FolderTree component
    /**
     * @param {CustomEvent<string>} event
     */
    function handleFolderSelect(event) {
        const folderPath = event.detail;
        showFolderTree = false;
        selectedFolder = folderPath;
        searchQuery = selectedFolder; // Update search query to match selected folder
        // Update current photos based on selected folder
        filterPhotosByPath();
    }
    // Filter photos by search query (path substring)
    let searchQuery = "";

    /**
     * Filter currentPhotos by searchQuery (case-insensitive substring match on path)
     */
    function filterPhotosByPath(folderPath = selectedFolder) {
        if (!searchQuery.trim()) {
            updateCurrentPhotos(folderTree, folderPath);
            return;
        }
        const lowerQuery = searchQuery.trim().toLowerCase();
        currentPhotos = currentPhotos.filter((photo) =>
            photo.path.toLowerCase().includes(lowerQuery),
        );
    }

    onMount(() => {
        fetchPhotos();
        filterPhotosByPath();
    });
</script>

<!-- Main content area for Photo Gallery -->
<div
    class="fixed left-0 min-h-screen bg-gray-100 font-inter pt-20 pb-4 flex items-center justify-center"
>
    <div
        class="w-full text-center h-[calc(100vh-80px)] bg-white rounded-lg shadow-md flex items-center justify-center"
    >
        {#if loading}
            <p class="text-gray-600">Loading photos...</p>
        {:else if errorMessage}
            <p class="text-red-600">{errorMessage}</p>
        {:else if filteredPhotos.length === 0}
            <p class="text-gray-600">
                No photos found in this folder or matching your search.
            </p>
        {:else}
            <PhotoGallery currentPhotos={filteredPhotos} />
        {/if}
    </div>
</div>

<!-- Top bar for search and folder name -->
<div class="backdrop-blur-sm fixed z-40 p-4 shadow-md rounded-b-lg">
    <div class="flex flex-col md:flex-row justify-between rounded-b-lg">
     
        <div
            class="flex items-center center text-center w-full md:w-auto mb-2 md:mb-0"
        >
            <input
                type="text"
                class="border border-gray-300 rounded px-3 py-2 mx-2 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white bg-opacity-80"
                placeholder="Search photos by name..."
                bind:value={searchQuery}
              
            />
            <!-- Search button now triggers reactive statement via bind:value update -->
        </div>

        <!-- Floating Folder Tree Banner -->
        <div class=" z-30">
            <!-- Toggle Button for Folder Tree -->
            <button
                class="p-3 bg-blue-500 text-white rounded-full shadow-lg hover:bg-blue-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400"
                on:click={() => (showFolderTree = !showFolderTree)}
                aria-label="Toggle folders"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M6 18L18 6M6 6l12 12"
                    />
                </svg>
            </button>
        </div>
    </div>
</div>
<!-- Folder Tree Content -->
{#if showFolderTree}
    <div
        transition:slide|local
        class="mt-2 backdrop-blur-sm rounded-lg shadow-xl max-w-xs w-64 max-h-[calc(100vh-100px)] overflow-y-auto"
    >
        <FolderTree {folderTree} on:select-folder={handleFolderSelect} />
    </div>
{/if}

<style>
    /* Global styles for Inter font and basic layout */
    :global(body) {
        font-family: "Inter", sans-serif;
        margin: 0; /* Remove default body margin */
        overflow: hidden; /* Prevent body scroll if content fits */
    }
</style>
