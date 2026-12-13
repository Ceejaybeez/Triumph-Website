document.addEventListener("DOMContentLoaded", () => {
    const menuToggle = document.querySelector(".menu-toggle");
    const navbar = document.querySelector(".navbar");
    const navLinks = document.querySelectorAll(".nav-links a");
    // ========================================
    // NAVIGATION SELECTED STATE
    // ========================================
    const homeLink = document.querySelector(".navbar .home-link");
    const navigationItems = document.querySelectorAll(".navbar .nav-links a, .navbar .home-link");
    function selectNavigation(selectedLink) {
        navigationItems.forEach((link) => {
            link.classList.remove("nav-selected");
        });
        if (selectedLink) {
            selectedLink.classList.add("nav-selected");
        }
    }
    // AMAZING DEALS SELECTED BY DEFAULT
    const defaultNavLink = document.querySelector('.navbar .nav-links a[href="#promotions"]');
    selectNavigation(defaultNavLink);
    // SELECT NAVIGATION WHEN CLICKED
    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            selectNavigation(link);
        });
    });
    // HOME ICON SELECTION
    if (homeLink) {
        homeLink.addEventListener("click", () => {
            selectNavigation(homeLink);
        });
    }
    // TABLET AND MOBILE NAVIGATION
    if (menuToggle && navbar) {
        function closeNavigation() {
            navbar.classList.remove("menu-visible");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Toggle navigation");
            menuToggle.textContent = "☰";
            document.body.classList.remove("menu-open");
        }
        menuToggle.addEventListener("click", () => {
            const isOpen = navbar.classList.toggle("menu-visible");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Toggle navigation");
            menuToggle.textContent = isOpen ? "✕" : "☰";
            document.body.classList.toggle("menu-open", isOpen);
        });
        navLinks.forEach((link) => {
            link.addEventListener("click", closeNavigation);
        });
        window.addEventListener("resize", () => {
            if (window.innerWidth > 900) {
                closeNavigation();
            }
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeNavigation();
            }
        });
    }
    // MOTORCYCLE SEARCH
    const featuredSection = document.querySelector("#featured");
    const searchForm = document.querySelector("#bike-search");
    const searchInput = document.querySelector("#search-input");
    const vehicleCards = Array.from(document.querySelectorAll(".vehicle-card"));
    if (searchForm && searchInput && vehicleCards.length) {
        searchForm.addEventListener("submit", (event) => {
            event.preventDefault();
            const searchTerm = searchInput.value.trim().toLowerCase();
            // SEARCH ALL CAROUSEL VEHICLES
            document.querySelectorAll("#featured .vehicle-card").forEach((card) => {
                const searchableText = card.textContent.toLowerCase();
                const matches = !searchTerm || searchableText.includes(searchTerm);
                card.hidden = !matches;
            });
            // COUNT ONLY ORIGINAL VEHICLES
            const matchCount = vehicleCards.filter((card) => {
                const searchableText = card.textContent.toLowerCase();
                return !searchTerm || searchableText.includes(searchTerm);
            }).length;
            let message = document.querySelector("#search-message");
            if (!message && featuredSection) {
                message = document.createElement("p");
                message.id = "search-message";
                message.setAttribute("aria-live", "polite");
                message.style.textAlign = "center";
                message.style.margin = "0 0 18px";
                featuredSection.querySelector(".section-heading")?.after(message);
            }
            if (message) {
                message.textContent = searchTerm
                    ? `${matchCount} motorcycle${matchCount === 1 ? "" : "s"} found.`
                    : "Showing all featured motorcycles.";
            }
            if (featuredSection) {
                featuredSection.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
        searchInput.addEventListener("input", () => {
            if (!searchInput.value.trim()) {
                document.querySelectorAll("#featured .vehicle-card").forEach((card) => {
                    card.hidden = false;
                });
                const message = document.querySelector("#search-message");
                if (message)
                    message.textContent = "";
            }
        });
    }
    // ========================================
    // FEATURED VEHICLES CAROUSEL
    // ========================================
    if (featuredSection) {
        const vehicleTrack = featuredSection.querySelector(".vehicle-grid");
        const vehicleDots = Array.from(featuredSection.querySelectorAll(".carousel-dots .dot"));
        if (vehicleTrack && vehicleDots.length && vehicleCards.length) {
            const originalVehicles = [...vehicleCards];
            let currentVehicleSlide = 0;
            let vehicleAutoPlay = null;
            let isHovering = false;
            let keyboardFocus = false;
            const vehicleSlideCount = vehicleDots.length;
            const vehiclePages = [];
            const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
            // CLEAR ORIGINAL GRID
            vehicleTrack.replaceChildren();
            vehicleTrack.classList.add("carousel-ready");
            // CREATE FOUR CAROUSEL PAGES
            for (let i = 0; i < vehicleSlideCount; i++) {
                const page = document.createElement("div");
                page.className = "vehicle-page";
                for (let j = 0; j < originalVehicles.length; j++) {
                    const vehicleIndex = (i + j) % originalVehicles.length;
                    const vehicle = originalVehicles[vehicleIndex].cloneNode(true);
                    page.appendChild(vehicle);
                }
                vehicleTrack.appendChild(page);
                vehiclePages.push(page);
            }
            // DISPLAY SELECTED CAROUSEL PAGE
            function showVehicleSlide(index) {
                currentVehicleSlide =
                    (index + vehicleSlideCount) % vehicleSlideCount;
                vehicleTrack.style.transform =
                    `translateX(-${currentVehicleSlide * 100}%)`;
                // UPDATE SELECTED DOT
                vehicleDots.forEach((dot, dotIndex) => {
                    const isSelected = dotIndex === currentVehicleSlide;
                    dot.classList.toggle("selected", isSelected);
                    dot.setAttribute("aria-pressed", String(isSelected));
                });
                // DISABLE OFF-SCREEN PAGES
                vehiclePages.forEach((page, pageIndex) => {
                    const isCurrent = pageIndex === currentVehicleSlide;
                    page.inert = !isCurrent;
                    page.setAttribute("aria-hidden", String(!isCurrent));
                });
            }
            // STOP AUTOMATIC CAROUSEL
            function stopVehicleAutoPlay() {
                clearInterval(vehicleAutoPlay);
                vehicleAutoPlay = null;
            }
            // START AUTOMATIC CAROUSEL
            function startVehicleAutoPlay() {
                stopVehicleAutoPlay();
                if (reducedMotion.matches ||
                    document.hidden ||
                    isHovering ||
                    keyboardFocus) {
                    return;
                }
                vehicleAutoPlay = setInterval(() => {
                    showVehicleSlide(currentVehicleSlide + 1);
                }, 5000);
            }
            // CAROUSEL DOT CLICK
            vehicleDots.forEach((dot, index) => {
                dot.addEventListener("click", () => {
                    showVehicleSlide(index);
                    startVehicleAutoPlay();
                });
            });
            // PAUSE WHEN HOVERING
            featuredSection.addEventListener("mouseenter", () => {
                isHovering = true;
                stopVehicleAutoPlay();
            });
            // RESUME WHEN MOUSE LEAVES
            featuredSection.addEventListener("mouseleave", () => {
                isHovering = false;
                startVehicleAutoPlay();
            });
            // KEYBOARD ACCESSIBILITY
            featuredSection.addEventListener("focusin", (event) => {
                keyboardFocus = event.target.matches(":focus-visible");
                if (keyboardFocus) {
                    stopVehicleAutoPlay();
                }
            });
            featuredSection.addEventListener("focusout", () => {
                setTimeout(() => {
                    keyboardFocus = Boolean(featuredSection.querySelector(":focus-visible"));
                    startVehicleAutoPlay();
                }, 0);
            });
            // PAUSE WHEN BROWSER TAB IS HIDDEN
            document.addEventListener("visibilitychange", startVehicleAutoPlay);
            reducedMotion.addEventListener("change", startVehicleAutoPlay);
            // INITIALIZE CAROUSEL
            showVehicleSlide(0);
            startVehicleAutoPlay();
        }
    }
    // STAFF CAROUSEL
    const staffGroups = Array.from(document.querySelectorAll(".team-group"));
    const staffDots = Array.from(document.querySelectorAll(".team-dot"));
    const staffPrev = document.querySelector(".team-prev");
    const staffNext = document.querySelector(".team-next");
    if (staffGroups.length && staffDots.length && staffPrev && staffNext) {
        let currentStaffGroup = 0;
        function showStaffGroup(index) {
            currentStaffGroup =
                (index + staffGroups.length) % staffGroups.length;
            staffGroups.forEach((group, i) => {
                group.classList.toggle("active", i === currentStaffGroup);
            });
            staffDots.forEach((dot, i) => {
                dot.classList.toggle("active", i === currentStaffGroup);
            });
        }
        staffNext.addEventListener("click", () => {
            showStaffGroup(currentStaffGroup + 1);
        });
        staffPrev.addEventListener("click", () => {
            showStaffGroup(currentStaffGroup - 1);
        });
        staffDots.forEach((dot, index) => {
            dot.addEventListener("click", () => {
                showStaffGroup(index);
            });
        });
        showStaffGroup(0);
    }
    // NEWSLETTER FORM
    const newsletterForm = document.querySelector("#newsletter-form");
    const emailInput = document.querySelector("#email");
    const formMessage = document.querySelector("#form-message");
    if (newsletterForm && emailInput && formMessage) {
        newsletterForm.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!emailInput.checkValidity()) {
                emailInput.reportValidity();
                formMessage.textContent = "Please enter a valid email address.";
                return;
            }
            // Front-end demonstration only: connect this form to an email
            // marketing service or backend to actually save subscriptions.
            formMessage.textContent = "Thank you for subscribing!";
            newsletterForm.reset();
        });
    }
    // UPDATE ACTIVE NAV LINK WHILE SCROLLING
    const sections = Array.from(document.querySelectorAll("main section[id]"));
    if ("IntersectionObserver" in window && sections.length && navLinks.length) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting)
                    return;
                navLinks.forEach((link) => {
                    link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
                });
            });
        }, {
            rootMargin: "-30% 0px -60% 0px",
            threshold: 0
        });
        sections.forEach((section) => observer.observe(section));
    }
});
/* ==============================
   FEATURED REVIEWS READ MORE
============================== */
document.addEventListener("click", (event) => {
    const button = event.target.closest(".review-carousel .review-more");
    if (!button)
        return;
    const reviewCard = button.closest(".review-card");
    if (!reviewCard)
        return;
    const extraText = reviewCard.querySelector(".review-extra");
    if (!extraText)
        return;
    /* CHECK CURRENT STATE */
    const isExpanded = button.getAttribute("aria-expanded") === "true";
    /* SHOW OR HIDE ADDITIONAL TEXT */
    extraText.hidden = isExpanded;
    /* UPDATE BUTTON STATE */
    button.setAttribute("aria-expanded", String(!isExpanded));
    /* UPDATE BUTTON TEXT */
    button.textContent =
        isExpanded ? "Read more" : "Read less";
    /* UPDATE REVIEW CARD CLASS */
    reviewCard.classList.toggle("expanded", !isExpanded);
});
/* ==============================
   FEATURED REVIEWS CAROUSEL
============================== */
document.addEventListener("DOMContentLoaded", () => {
    const carousel = document.querySelector(".review-carousel");
    if (!carousel)
        return;
    const viewport = carousel.querySelector(".review-viewport");
    const track = carousel.querySelector(".review-grid");
    const prevButton = carousel.querySelector(".review-prev");
    const nextButton = carousel.querySelector(".review-next");
    if (!viewport || !track || !prevButton || !nextButton)
        return;
    const originalReviews = Array.from(track.querySelectorAll(".review-card"));
    if (originalReviews.length < 2)
        return;
    let isAnimating = false;
    let autoSlide = null;
    let isHovered = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    /* DUPLICATE AND SHUFFLE EXISTING REVIEWS */
    const shuffledReviews = [...originalReviews];
    for (let i = shuffledReviews.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledReviews[i], shuffledReviews[j]] =
            [shuffledReviews[j], shuffledReviews[i]];
    }
    /* MAKE SURE THE ORDER IS DIFFERENT */
    if (shuffledReviews.every((review, index) => review === originalReviews[index])) {
        shuffledReviews.push(shuffledReviews.shift());
    }
    /* ADD DUPLICATED REVIEWS */
    shuffledReviews.forEach((review, index) => {
        const duplicate = review.cloneNode(true);
        const idMap = new Map();
        const elementsWithIds = [
            duplicate,
            ...duplicate.querySelectorAll("[id]")
        ];
        elementsWithIds.forEach((element) => {
            if (!element.id)
                return;
            const oldId = element.id;
            const newId = `${oldId}-duplicate-${index}`;
            idMap.set(oldId, newId);
            element.id = newId;
        });
        duplicate.querySelectorAll("[aria-controls]").forEach((element) => {
            const oldId = element.getAttribute("aria-controls");
            if (idMap.has(oldId)) {
                element.setAttribute("aria-controls", idMap.get(oldId));
            }
        });
        track.appendChild(duplicate);
    });
    /* GET REVIEW CARD WIDTH */
    function getSlideWidth() {
        const card = track.querySelector(".review-card");
        if (!card)
            return 0;
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        return card.getBoundingClientRect().width + gap;
    }
    /* CHECK EXPANDED REVIEWS */
    function hasExpandedReview() {
        return Boolean(track.querySelector('[aria-expanded="true"]'));
    }
    /* ANIMATION DURATION */
    function getDuration() {
        return reducedMotion.matches ? 0 : 550;
    }
    /* NEXT REVIEW */
    function nextSlide() {
        if (isAnimating)
            return;
        isAnimating = true;
        const distance = getSlideWidth();
        const duration = getDuration();
        track.style.transition =
            `transform ${duration}ms ease-in-out`;
        track.style.transform =
            `translateX(-${distance}px)`;
        setTimeout(() => {
            track.style.transition = "none";
            track.appendChild(track.firstElementChild);
            if (!dotNavigationActive) {
                updateReviewDots(currentReviewDot + 1);
            }
            track.style.transform = "translateX(0px)";
            void track.offsetWidth;
            track.style.transition = "";
            isAnimating = false;
        }, duration);
    }
    /* PREVIOUS REVIEW */
    function prevSlide() {
        if (isAnimating)
            return;
        isAnimating = true;
        const distance = getSlideWidth();
        const duration = getDuration();
        track.style.transition = "none";
        track.prepend(track.lastElementChild);
        if (!dotNavigationActive) {
            updateReviewDots(currentReviewDot - 1);
        }
        track.style.transform =
            `translateX(-${distance}px)`;
        void track.offsetWidth;
        track.style.transition =
            `transform ${duration}ms ease-in-out`;
        track.style.transform = "translateX(0px)";
        setTimeout(() => {
            track.style.transition = "";
            isAnimating = false;
        }, duration);
    }
    /* AUTOMATIC CAROUSEL */
    function stopAutoSlide() {
        clearInterval(autoSlide);
        autoSlide = null;
    }
    function startAutoSlide() {
        stopAutoSlide();
        if (reducedMotion.matches ||
            isHovered ||
            carousel.contains(document.activeElement))
            return;
        autoSlide = setInterval(() => {
            if (!hasExpandedReview()) {
                nextSlide();
            }
        }, 5000);
    }
    /* NEXT ARROW */
    nextButton.addEventListener("click", () => {
        nextSlide();
        startAutoSlide();
    });
    /* PREVIOUS ARROW */
    prevButton.addEventListener("click", () => {
        prevSlide();
        startAutoSlide();
    });
    /* PAUSE ON HOVER */
    carousel.addEventListener("mouseenter", () => {
        isHovered = true;
        stopAutoSlide();
    });
    carousel.addEventListener("mouseleave", () => {
        isHovered = false;
        startAutoSlide();
    });
    /* KEYBOARD FOCUS */
    carousel.addEventListener("focusin", stopAutoSlide);
    carousel.addEventListener("focusout", () => {
        setTimeout(startAutoSlide, 0);
    });
    /* TOUCH SWIPE */
    let touchStartX = 0;
    let touchStartY = 0;
    viewport.addEventListener("touchstart", (event) => {
        touchStartX = event.changedTouches[0].clientX;
        touchStartY = event.changedTouches[0].clientY;
        stopAutoSlide();
    }, { passive: true });
    viewport.addEventListener("touchend", (event) => {
        const distanceX = event.changedTouches[0].clientX - touchStartX;
        const distanceY = event.changedTouches[0].clientY - touchStartY;
        if (Math.abs(distanceX) > 45 &&
            Math.abs(distanceX) > Math.abs(distanceY)) {
            if (distanceX < 0) {
                nextSlide();
            }
            else {
                prevSlide();
            }
        }
        startAutoSlide();
    }, { passive: true });
    /* TABLET REVIEW CAROUSEL DOTS */
    const reviewDots = Array.from(document.querySelectorAll(".review-tablet-dots .review-dot"));
    let currentReviewDot = 0;
    let dotNavigationActive = false;
    function updateReviewDots(index) {
        if (!reviewDots.length)
            return;
        currentReviewDot =
            (index + reviewDots.length) % reviewDots.length;
        reviewDots.forEach((dot, dotIndex) => {
            const selected = dotIndex === currentReviewDot;
            dot.classList.toggle("selected", selected);
            dot.setAttribute("aria-pressed", String(selected));
        });
    }
    reviewDots.forEach((dot, index) => {
        dot.addEventListener("click", async () => {
            if (isAnimating || dotNavigationActive)
                return;
            if (index === currentReviewDot)
                return;
            dotNavigationActive = true;
            stopAutoSlide();
            const difference = index - currentReviewDot;
            const direction = difference > 0 ? 1 : -1;
            const steps = Math.abs(difference);
            for (let i = 0; i < steps; i++) {
                if (direction === 1) {
                    nextSlide();
                }
                else {
                    prevSlide();
                }
                await new Promise(resolve => {
                    setTimeout(resolve, getDuration() + 30);
                });
            }
            updateReviewDots(index);
            dotNavigationActive = false;
            startAutoSlide();
        });
    });
    updateReviewDots(0);
    /* START AUTOMATIC CAROUSEL */
    startAutoSlide();
});