/* -------------------------------------------------------------
 * Lumina Image Gallery Logic
 * ------------------------------------------------------------- */

// Image database
const images = [
  {
    id: 1,
    title: "Chroma Aurora",
    description: "The emerald bands of the Aurora Borealis cascade over snow-laden alpine spires. Captured on a freezing arctic night, reflecting perfectly across a mirror-still caldera lake.",
    category: "nature",
    src: "./images/nature_aurora.png",
    resolution: "3840 x 2560",
    date: "Dec 2025"
  },
  {
    id: 2,
    title: "Solitude Peak",
    description: "The dying embers of dusk cast purple and amber hues across the jagged faces of a remote mountain range. Wispy pine silhouettes complete this quiet monument of time.",
    category: "nature",
    src: "./images/nature_mountains.png",
    resolution: "3840 x 2560",
    date: "Jan 2026"
  },
  {
    id: 3,
    title: "Neo Grid City",
    description: "Cyberpunk urban sprawl drenched in neon hues. Rainwater on asphalt mirrors towering holographic advertisements and glowing signs in shades of magenta, violet, and electric cyan.",
    category: "architecture",
    src: "./images/arch_neon_city.png",
    resolution: "3840 x 2560",
    date: "Feb 2026"
  },
  {
    id: 4,
    title: "Eco-Biome Dome",
    description: "A colossal geodesic greenhouse nestled in a verdant alpine valley. Clean minimalist architecture meets botanical conservation, illuminated by the gold of sunrise.",
    category: "architecture",
    src: "./images/arch_futuristic_dome.png",
    resolution: "3840 x 2560",
    date: "Mar 2026"
  },
  {
    id: 5,
    title: "Tundra Guardian",
    description: "A close-up study of a primeval white wolf. Its ice-blue eyes hold the wisdom of the frozen north, set against a background of soft, snow-laden mist and evergreen pine branches.",
    category: "animals",
    src: "./images/animal_mystic_wolf.png",
    resolution: "3840 x 2560",
    date: "Apr 2026"
  },
  {
    id: 6,
    title: "Apex Synthetix",
    description: "A biomechanical black panther designed with carbon-fiber plating and glowing violet circuitry. Photographed in a high-tech laboratory setting, highlighting its sleek synthetic anatomy.",
    category: "animals",
    src: "./images/animal_cyber_panther.png",
    resolution: "3840 x 2560",
    date: "May 2026"
  },
  {
    id: 7,
    title: "Celestia Nebula",
    description: "An awe-inspiring cluster of stellar gas and stardust forming gold, violet, and rose nebular clouds. Thousands of newborn stars glitter in the velvet infinite space.",
    category: "scifi",
    src: "./images/scifi_cosmic_nebula.png",
    resolution: "3840 x 2560",
    date: "Jun 2026"
  },
  {
    id: 8,
    title: "Vanguard Station",
    description: "A massive, multi-ring orbital space station suspended above the sapphire curve of a gas giant planet. Intricate docking arms and solar panels extend into the absolute void.",
    category: "scifi",
    src: "./images/scifi_space_station.png",
    resolution: "3840 x 2560",
    date: "Jul 2026"
  }, ];

// App State
let currentFilteredImages = [...images];
let currentImageIndex = 0;
let isZoomed = false;
let lastFocusedElement = null;

// DOM Elements
const galleryGrid = document.getElementById("gallery-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxLoader = document.getElementById("lightbox-loader");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxCategory = document.getElementById("lightbox-category");
const lightboxDescription = document.getElementById("lightbox-description");
const lightboxResolution = document.getElementById("lightbox-resolution");
const lightboxDate = document.getElementById("lightbox-date");
const lightboxZoomIcon = document.getElementById("zoom-icon");

// Lightbox navigation triggers
const closeBtn = document.getElementById("lightbox-btn-close");
const closeOverlay = document.getElementById("lightbox-close-overlay");
const prevBtn = document.getElementById("lightbox-btn-prev");
const nextBtn = document.getElementById("lightbox-btn-next");
const zoomBtn = document.getElementById("lightbox-btn-zoom");

// Initialize application
function init() {
  renderGallery();
  setupFilterListeners();
  setupLightboxListeners();
}

// Render gallery items dynamically
function renderGallery() {
  galleryGrid.innerHTML = "";
  
  images.forEach((img, idx) => {
    const card = document.createElement("article");
    card.className = "gallery-card fade-in";
    card.setAttribute("data-category", img.category);
    card.setAttribute("data-id", img.id);
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View ${img.title} details`);
    
    card.innerHTML = `
      <div class="card-img-wrapper">
        <img class="card-img" src="${img.src}" alt="${img.title}" loading="lazy" />
      </div>
      <div class="card-overlay">
        <span class="card-category">${img.category}</span>
        <h3 class="card-title">${img.title}</h3>
        <p class="card-description">${img.description}</p>
        <span class="card-action">
          <span>Explore Frame</span>
          <i data-lucide="arrow-right"></i>
        </span>
      </div>
    `;
    
    // Open lightbox on click
    card.addEventListener("click", () => {
      lastFocusedElement = card;
      const indexInFiltered = currentFilteredImages.findIndex(item => item.id === img.id);
      if (indexInFiltered !== -1) {
        openLightbox(indexInFiltered);
      }
    });

    // Support keyboard Enter/Space to open lightbox
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        lastFocusedElement = card;
        const indexInFiltered = currentFilteredImages.findIndex(item => item.id === img.id);
        if (indexInFiltered !== -1) {
          openLightbox(indexInFiltered);
        }
      }
    });
    
    galleryGrid.appendChild(card);
  });

  // Re-generate Lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// Category filter logic
function setupFilterListeners() {
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      // Toggle active states
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      
      const filterValue = btn.getAttribute("data-filter");
      filterGallery(filterValue);
    });
  });
}

function filterGallery(category) {
  const cards = document.querySelectorAll(".gallery-card");
  
  if (category === "all") {
    currentFilteredImages = [...images];
  } else {
    currentFilteredImages = images.filter(img => img.category === category);
  }
  
  cards.forEach(card => {
    const cardCategory = card.getAttribute("data-category");
    
    if (category === "all" || cardCategory === category) {
      card.classList.remove("hidden");
      card.classList.remove("fade-in");
      // Force repaint to re-trigger CSS animations
      void card.offsetWidth;
      card.classList.add("fade-in");
    } else {
      card.classList.add("hidden");
    }
  });
}

// Lightbox controller
function openLightbox(index) {
  currentImageIndex = index;
  isZoomed = false;
  lightboxImg.classList.remove("zoomed");
  updateZoomIcon();
  
  lightbox.classList.add("active");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden"; // Disable background scrolling
  
  loadLightboxImage();
  
  // Focus close button for accessibility
  closeBtn.focus();
  
  // Setup keyboard controls when lightbox is active
  document.addEventListener("keydown", handleKeyboardNav);
}

function closeLightbox() {
  lightbox.classList.remove("active");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = ""; // Re-enable background scrolling
  lightboxImg.src = "";
  lightboxImg.classList.remove("loaded");
  
  // Return focus to last element
  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
  
  document.removeEventListener("keydown", handleKeyboardNav);
}

function loadLightboxImage() {
  const item = currentFilteredImages[currentImageIndex];
  if (!item) return;
  
  // Show spinner and hide image until loaded
  lightboxLoader.classList.add("active");
  lightboxImg.classList.remove("loaded");
  
  // Update content fields
  lightboxImg.src = item.src;
  lightboxImg.alt = item.title;
  lightboxTitle.textContent = item.title;
  lightboxCategory.textContent = item.category;
  lightboxDescription.textContent = item.description;
  lightboxResolution.textContent = item.resolution;
  lightboxDate.textContent = item.date;
  
  lightboxImg.onload = () => {
    lightboxLoader.classList.remove("active");
    lightboxImg.classList.add("loaded");
  };
}

function navigateLightbox(direction) {
  if (currentFilteredImages.length <= 1) return;
  
  // Remove zoom when switching images
  isZoomed = false;
  lightboxImg.classList.remove("zoomed");
  updateZoomIcon();
  
  currentImageIndex = (currentImageIndex + direction + currentFilteredImages.length) % currentFilteredImages.length;
  loadLightboxImage();
}

function toggleZoom() {
  isZoomed = !isZoomed;
  if (isZoomed) {
    lightboxImg.classList.add("zoomed");
  } else {
    lightboxImg.classList.remove("zoomed");
  }
  updateZoomIcon();
}

function updateZoomIcon() {
  if (lightboxZoomIcon) {
    if (isZoomed) {
      lightboxZoomIcon.setAttribute("data-lucide", "zoom-out");
    } else {
      lightboxZoomIcon.setAttribute("data-lucide", "zoom-in");
    }
    if (window.lucide) {
      window.lucide.createIcons();
    }
  }
}

// Event Listeners for Lightbox Controls
function setupLightboxListeners() {
  closeBtn.addEventListener("click", closeLightbox);
  closeOverlay.addEventListener("click", closeLightbox);
  
  prevBtn.addEventListener("click", () => navigateLightbox(-1));
  nextBtn.addEventListener("click", () => navigateLightbox(1));
  
  zoomBtn.addEventListener("click", toggleZoom);
  lightboxImg.addEventListener("click", toggleZoom);
}

// Keyboard Navigation Handlers
function handleKeyboardNav(e) {
  if (e.key === "Escape") {
    closeLightbox();
  } else if (e.key === "ArrowLeft") {
    navigateLightbox(-1);
  } else if (e.key === "ArrowRight") {
    navigateLightbox(1);
  } else if (e.key.toLowerCase() === "z") {
    toggleZoom();
  } else if (e.key === "Tab") {
    // Focus Trap inside lightbox
    const focusableElements = lightbox.querySelectorAll('button, [tabindex="0"]');
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    if (e.shiftKey) { // Shift + Tab
      if (document.activeElement === firstElement) {
        lastElement.focus();
        e.preventDefault();
      }
    } else { // Tab
      if (document.activeElement === lastElement) {
        firstElement.focus();
        e.preventDefault();
      }
    }
  }
}

// Run app init on load
document.addEventListener("DOMContentLoaded", init);
