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
    async function fetchPhotos(folderPath = "export") {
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


<style>
    /* Global styles for Inter font and basic layout */
    :global(body) {
        font-family: "Inter", sans-serif;
        margin: 0; /* Remove default body margin */
        overflow: hidden; /* Prevent body scroll if content fits */
    }
</style>
