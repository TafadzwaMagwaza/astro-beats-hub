<!DOCTYPE html>
<html lang="en" class="dark">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Beat Card Demo</title>
    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
    <style>
        /* Simple focus-visible polyfill for browsers that don't support it yet */
        :focus:not(:focus-visible) {
            outline: none;
            box-shadow: none;
        }
        /* Additional style to make radio buttons invisible but selectable */
        .custom-radio-item {
            position: absolute;
            opacity: 0;
            width: 0;
            height: 0;
        }
    </style>
</head>
<body class="bg-gray-900 text-gray-100 flex items-center justify-center min-h-screen font-sans p-4">

    <!-- BeatCard Component -->
    <div id="beat-card" class="group relative w-full max-w-sm overflow-hidden bg-gray-800 border border-gray-700 rounded-lg transition-all duration-300 hover:shadow-xl hover:shadow-pink-500/20 hover:border-pink-500/50 cursor-pointer">
        <div class="relative aspect-square overflow-hidden bg-gradient-to-br from-pink-500/10 to-gray-700/10">
            <img id="beat-image" src="https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=2070&auto=format&fit=crop" alt="Sunset Groove" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
            <div id="image-fallback" class="hidden absolute inset-0 items-center justify-center">
                <svg class="h-16 w-16 text-gray-500/20" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>
            </div>
            <div class="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-gray-900/40 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                <button id="play-button-main" class="h-14 w-14 rounded-full bg-pink-600 hover:bg-pink-700 shadow-lg transform scale-90 group-hover:scale-100 transition-transform duration-300 flex items-center justify-center">
                    <svg id="play-icon-main" class="h-6 w-6 ml-0.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="m5 3 14 9-14 9Z"/></svg>
                    <svg id="pause-icon-main" class="h-6 w-6 hidden" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                </button>
            </div>
            <div class="absolute top-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button id="favorite-button" class="h-8 w-8 rounded-full bg-gray-900/80 backdrop-blur-sm hover:bg-gray-800 flex items-center justify-center">
                    <svg id="favorite-loader" class="h-4 w-4 animate-spin hidden" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                    <svg id="favorite-icon" class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                </button>
                <div class="relative">
                    <button id="more-button" class="h-8 w-8 rounded-full bg-gray-900/80 backdrop-blur-sm hover:bg-gray-800 flex items-center justify-center">
                      <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>
                    </button>
                    <div id="dropdown-menu" class="hidden absolute right-0 mt-2 w-48 bg-gray-800 border border-gray-700 rounded-md shadow-lg z-10">
                        <a id="details-link" href="#" class="flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"><svg class="mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"/></svg>View Details</a>
                        <button id="share-button" class="w-full text-left flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"><svg class="mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>Share</button>
                        <button id="download-button" class="w-full text-left flex items-center px-4 py-2 text-sm text-gray-300 hover:bg-gray-700"><svg class="mr-2 h-4 w-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>Download Preview</button>
                    </div>
                </div>
            </div>
            <div id="playing-badge" class="hidden absolute top-2 left-2 items-center gap-1 px-2 py-1 rounded-full bg-pink-600/90 backdrop-blur-sm">
                <svg class="h-3 w-3 text-white" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/></svg>
                <span class="text-xs font-medium text-white">Playing</span>
            </div>
        </div>
        <div class="p-4">
            <div class="flex items-start justify-between gap-2 mb-2">
                <div class="flex-1 min-w-0">
                    <h3 id="beat-title" class="font-semibold text-base truncate group-hover:text-pink-600 transition-colors"></h3>
                    <p id="beat-artist" class="text-xs text-gray-400 truncate"></p>
                </div>
                <div class="text-right">
                    <div id="beat-price" class="text-lg font-bold text-pink-600 whitespace-nowrap"></div>
                    <span id="licenses-more" class="text-[10px] text-gray-500"></span>
                </div>
            </div>
            <div id="beat-tags" class="flex flex-wrap items-center gap-2 mb-4"></div>
            <div class="flex gap-2">
                <button id="add-to-cart-button" class="flex-1 flex items-center justify-center text-sm bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-white font-bold py-2 px-4 rounded transition-colors">
                    <span id="add-to-cart-default">
                        <svg class="mr-2 h-4 w-4 inline" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.16"/></svg>
                        Add to Cart
                    </span>
                    <span id="add-to-cart-loading" class="hidden">
                        <svg class="mr-2 h-4 w-4 inline animate-spin" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                        Adding...
                    </span>
                </button>
                <button id="play-button-bottom" class="p-2 bg-gray-700 hover:bg-gray-600 rounded">
                    <svg id="play-icon-bottom" class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="m5 3 14 9-14 9Z"/></svg>
                    <svg id="pause-icon-bottom" class="h-4 w-4 hidden" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                </button>
            </div>
        </div>
        <div class="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-pink-600 via-gray-500 to-pink-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
    </div>

    <!-- License Dialog -->
    <div id="license-dialog" class="hidden fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
        <div id="license-dialog-content" class="w-full max-w-md bg-gray-800 border border-gray-700 rounded-lg shadow-xl" role="dialog" aria-modal="true">
            <div class="p-6">
                <div class="mb-4">
                    <h2 class="text-lg font-bold">Select License Type</h2>
                    <p class="text-sm text-gray-400">Choose a license for "<span id="dialog-beat-title"></span>"</p>
                </div>
                <div id="license-options" class="space-y-3 my-4">
                    <!-- License options will be injected here by JS -->
                </div>
                <div class="flex gap-2 mt-6">
                    <button id="cancel-dialog-button" class="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-md text-sm font-semibold transition-colors">Cancel</button>
                    <button id="confirm-cart-button" class="flex-1 flex items-center justify-center px-4 py-2 bg-pink-600 hover:bg-pink-700 rounded-md text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                       <span id="confirm-cart-default">
                            <svg class="mr-2 h-4 w-4 inline" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.16"/></svg>
                            Add to Cart
                        </span>
                        <span id="confirm-cart-loading" class="hidden">
                            <svg class="mr-2 h-4 w-4 inline animate-spin" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                            Adding...
                        </span>
                    </button>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Toast Notification -->
    <div id="toast" class="hidden fixed top-5 right-5 bg-gray-800 border border-gray-700 text-white px-4 py-3 rounded-lg shadow-lg">
        <p id="toast-message"></p>
    </div>


<script>
document.addEventListener('DOMContentLoaded', () => {
    // --- DATA ---
    const beat = {
        id: 'beat-1',
        title: 'Sunset Groove',
        artist: 'BeatMaster Flex',
        genre: 'Lo-fi',
        bpm: 88,
        key_signature: 'C Minor',
        price: 29.99,
        imageUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=2070&auto=format&fit=crop',
        previewUrl: '#', // Dummy URL
        licenses: [
            { id: 'basic', name: 'Basic License', price_cents: 2999, description: 'Get an MP3 version of the beat.' },
            { id: 'premium', name: 'Premium License', price_cents: 7999, description: 'Get MP3 and WAV files.' },
            { id: 'exclusive', name: 'Exclusive License', price_cents: 29999, description: 'Get exclusive rights to the beat.' },
        ]
    };

    // --- STATE ---
    let isCurrentlyPlaying = false;
    let isFavorite = false;
    let isAddingToCart = false;
    let selectedLicense = '';

    // --- DOM ELEMENTS ---
    const beatCard = document.getElementById('beat-card');
    const beatImage = document.getElementById('beat-image');
    const imageFallback = document.getElementById('image-fallback');
    const playButtonMain = document.getElementById('play-button-main');
    const playIconMain = document.getElementById('play-icon-main');
    const pauseIconMain = document.getElementById('pause-icon-main');
    const favoriteButton = document.getElementById('favorite-button');
    const favoriteIcon = document.getElementById('favorite-icon');
    const favoriteLoader = document.getElementById('favorite-loader');
    const moreButton = document.getElementById('more-button');
    const dropdownMenu = document.getElementById('dropdown-menu');
    const playingBadge = document.getElementById('playing-badge');
    const addToCartButton = document.getElementById('add-to-cart-button');
    const addToCartDefault = document.getElementById('add-to-cart-default');
    const addToCartLoading = document.getElementById('add-to-cart-loading');
    const playButtonBottom = document.getElementById('play-button-bottom');
    const playIconBottom = document.getElementById('play-icon-bottom');
    const pauseIconBottom = document.getElementById('pause-icon-bottom');
    const licenseDialog = document.getElementById('license-dialog');
    const licenseDialogContent = document.getElementById('license-dialog-content');
    const cancelDialogButton = document.getElementById('cancel-dialog-button');
    const confirmCartButton = document.getElementById('confirm-cart-button');
    const confirmCartDefault = document.getElementById('confirm-cart-default');
    const confirmCartLoading = document.getElementById('confirm-cart-loading');
    const licenseOptionsContainer = document.getElementById('license-options');

    // --- TOAST NOTIFICATION ---
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    let toastTimeout;

    function showToast(message) {
        clearTimeout(toastTimeout);
        toastMessage.textContent = message;
        toast.classList.remove('hidden');
        toastTimeout = setTimeout(() => {
            toast.classList.add('hidden');
        }, 3000);
    }
    
    // --- DATA INITIALIZATION ---
    function initializeCard() {
        document.getElementById('beat-title').textContent = beat.title;
        document.getElementById('beat-artist').textContent = beat.artist;
        document.getElementById('beat-price').textContent = `$${beat.price.toFixed(2)}`;
        if (beat.licenses.length > 1) {
            document.getElementById('licenses-more').textContent = '+ more';
        }

        const tagsContainer = document.getElementById('beat-tags');
        if (beat.genre) tagsContainer.innerHTML += `<span class="px-2 py-1 text-xs font-semibold text-gray-200 bg-gray-700 rounded-full">${beat.genre}</span>`;
        if (beat.bpm) tagsContainer.innerHTML += `<span class="px-2 py-1 text-xs font-semibold text-gray-300 border border-gray-600 rounded-full">${beat.bpm} BPM</span>`;
        if (beat.key_signature) tagsContainer.innerHTML += `<span class="px-2 py-1 text-xs font-semibold text-gray-300 border border-gray-600 rounded-full">${beat.key_signature}</span>`;
        
        document.getElementById('dialog-beat-title').textContent = beat.title;
    }
    
    // --- RENDER FUNCTIONS ---
    function updatePlayState() {
        const isPlaying = isCurrentlyPlaying;
        playIconMain.classList.toggle('hidden', isPlaying);
        pauseIconMain.classList.toggle('hidden', !isPlaying);
        playIconBottom.classList.toggle('hidden', isPlaying);
        pauseIconBottom.classList.toggle('hidden', !isPlaying);
        playingBadge.classList.toggle('hidden', !isPlaying);
        playingBadge.classList.toggle('flex', isPlaying);
    }

    function updateFavoriteState(loading = false) {
        favoriteLoader.classList.toggle('hidden', !loading);
        favoriteIcon.classList.toggle('hidden', loading);
        favoriteButton.disabled = loading;

        if (!loading) {
            if (isFavorite) {
                favoriteIcon.classList.add('text-red-500', 'fill-current');
            } else {
                favoriteIcon.classList.remove('text-red-500', 'fill-current');
            }
        }
    }
    
    function updateCartButtonState(isLoading) {
        isAddingToCart = isLoading;
        addToCartButton.disabled = isLoading;
        addToCartDefault.classList.toggle('hidden', isLoading);
        addToCartLoading.classList.toggle('hidden', !isLoading);
        addToCartLoading.classList.toggle('flex', isLoading);
        addToCartLoading.classList.toggle('items-center', isLoading);
    }

    function updateDialogCartButtonState(isLoading) {
        isAddingToCart = isLoading;
        confirmCartButton.disabled = isLoading || !selectedLicense;
        confirmCartDefault.classList.toggle('hidden', isLoading);
        confirmCartLoading.classList.toggle('hidden', !isLoading);
        confirmCartLoading.classList.toggle('flex', isLoading);
        confirmCartLoading.classList.toggle('items-center', isLoading);
    }

    // --- EVENT HANDLERS ---
    function handlePlayToggle(e) {
        e.stopPropagation();
        isCurrentlyPlaying = !isCurrentlyPlaying;
        updatePlayState();
    }

    function handleFavoriteToggle(e) {
        e.stopPropagation();
        updateFavoriteState(true); // Show loader
        setTimeout(() => { // Simulate API call
            isFavorite = !isFavorite;
            updateFavoriteState(false);
            showToast(isFavorite ? 'Added to favorites' : 'Removed from favorites');
        }, 500);
    }

    function handleMoreMenuToggle(e) {
        e.stopPropagation();
        dropdownMenu.classList.toggle('hidden');
    }

    function handleAddToCart(e) {
        e.stopPropagation();
        if (beat.licenses.length > 1) {
            openLicenseDialog();
        } else {
            performAddToCart(beat.licenses[0].id);
        }
    }

    function performAddToCart(licenseId) {
        if (!licenseId) {
            showToast("Please select a license first.");
            return;
        }

        const buttonUpdater = licenseDialog.classList.contains('hidden') ? updateCartButtonState : updateDialogCartButtonState;
        buttonUpdater(true);

        console.log(`Adding to cart: beat ${beat.id}, license ${licenseId}`);

        // Simulate API call with error handling
        setTimeout(() => {
            try {
                // --- Simulation of an error ---
                // This simulates the scenario where the item is already in the cart, as seen in the React code.
                const simulation = {
                    success: false,
                    error: {
                        code: "23505", // Simulate a unique constraint violation
                        message: "Duplicate key value violates unique constraint."
                    }
                };

                // To test the success case, you could use this instead:
                // const simulation = { success: true, error: null };

                if (simulation.error) {
                    throw simulation.error;
                }
                
                // This part only runs on success
                showToast("Added to cart successfully!");
                closeLicenseDialog();

            } catch (error) {
                // Improved error logging, as requested
                console.error("Full error object when adding to cart:", error);

                if (error.code === "23505") { // Handle unique constraint violation
                    showToast("This item is already in your cart.");
                } else {
                    showToast("Error adding to cart: " + (error.message || "An unknown error occurred."));
                }
            } finally {
                // This will always run, ensuring the button is re-enabled.
                buttonUpdater(false);
            }
        }, 1000);
    }

    function openLicenseDialog() {
        licenseOptionsContainer.innerHTML = ''; // Clear previous options
        beat.licenses.forEach(license => {
            const formatPrice = (cents) => (cents / 100).toFixed(2);
            const optionId = `license-${license.id}`;
            const isSelected = selectedLicense === license.id;

            const optionHTML = `
                <label for="${optionId}" class="flex items-start space-x-3 p-4 rounded-lg border-2 transition-colors cursor-pointer ${isSelected ? 'border-pink-600 bg-pink-600/5' : 'border-gray-700 hover:border-pink-500/50'}">
                    <input type="radio" id="${optionId}" name="license" value="${license.id}" class="custom-radio-item">
                    <div class="mt-1 w-4 h-4 rounded-full border-2 ${isSelected ? 'border-pink-600 bg-pink-600' : 'border-gray-500'} flex-shrink-0 flex items-center justify-center"><div class="w-1.5 h-1.5 rounded-full bg-gray-800"></div></div>
                    <div class="flex-1">
                        <div class="flex items-center justify-between mb-1">
                            <span class="font-semibold">${license.name}</span>
                            <span class="text-lg font-bold text-pink-600">$${formatPrice(license.price_cents)}</span>
                        </div>
                        <p class="text-sm text-gray-400">${license.description || ''}</p>
                    </div>
                </label>
            `;
            licenseOptionsContainer.innerHTML += optionHTML;
        });
        
        licenseDialog.classList.remove('hidden');
        confirmCartButton.disabled = !selectedLicense;

        // Add event listeners to new radio buttons
        document.querySelectorAll('input[name="license"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                selectedLicense = e.target.value;
                openLicenseDialog(); // Re-render to update styles
            });
        });
    }

    function closeLicenseDialog() {
        licenseDialog.classList.add('hidden');
        selectedLicense = '';
    }

    // --- EVENT LISTENERS ---
    playButtonMain.addEventListener('click', handlePlayToggle);
    playButtonBottom.addEventListener('click', handlePlayToggle);
    favoriteButton.addEventListener('click', handleFavoriteToggle);
    moreButton.addEventListener('click', handleMoreMenuToggle);
    addToCartButton.addEventListener('click', handleAddToCart);
    
    // Dropdown actions
    document.getElementById('details-link').addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        showToast('Navigating to details page...');
        dropdownMenu.classList.add('hidden');
    });
    document.getElementById('share-button').addEventListener('click', (e) => {
        e.stopPropagation();
        navigator.clipboard.writeText(window.location.href).then(() => {
            showToast('Link copied to clipboard!');
        });
        dropdownMenu.classList.add('hidden');
    });
    document.getElementById('download-button').addEventListener('click', (e) => {
        e.stopPropagation();
        showToast('Starting download...');
        dropdownMenu.classList.add('hidden');
    });
    
    // Dialog actions
    cancelDialogButton.addEventListener('click', closeLicenseDialog);
    confirmCartButton.addEventListener('click', () => performAddToCart(selectedLicense));
    licenseDialog.addEventListener('click', (e) => {
        if (e.target === licenseDialog) closeLicenseDialog();
    });
    licenseDialogContent.addEventListener('click', e => e.stopPropagation());

    // Close dropdown on outside click
    window.addEventListener('click', (e) => {
        if (!dropdownMenu.classList.contains('hidden') && !moreButton.contains(e.target)) {
            dropdownMenu.classList.add('hidden');
        }
    });

    // Image error handler
    beatImage.onerror = () => {
        beatImage.classList.add('hidden');
        imageFallback.classList.remove('hidden');
        imageFallback.classList.add('flex');
    };
    
    // Card click navigates (simulated)
    beatCard.addEventListener('click', () => {
      // Prevent navigation when clicking on interactive elements inside the card
      // This is a simplified check
      let target = event.target;
      while(target != beatCard) {
        if (target.tagName === 'BUTTON' || target.tagName === 'A' || target.tagName === 'INPUT' || target.id === 'license-dialog') {
          return;
        }
        target = target.parentNode;
      }
      showToast('Navigating to beat details...');
    });

    // --- INITIALIZE ---
    initializeCard();
});
</script>

</body>
</html>