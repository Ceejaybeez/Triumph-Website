document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.querySelector(".menu-toggle");
  const navbar = document.querySelector(".navbar");
  const navLinks = document.querySelectorAll(".nav-links a");

  // MOBILE NAVIGATION
  if (menuToggle && navbar) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navbar.classList.toggle("menu-visible");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Toggle navigation");
      menuToggle.textContent = isOpen ? "✕" : "☰";
      document.body.classList.toggle("menu-open", isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navbar.classList.remove("menu-visible");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Toggle navigation");
        menuToggle.textContent = "☰";
        document.body.classList.remove("menu-open");
      });
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 600) {
        navbar.classList.remove("menu-visible");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
        document.body.classList.remove("menu-open");
      }
    });
  }

  // MOTORCYCLE SEARCH
  const searchForm = document.querySelector("#bike-search");
  const searchInput = document.querySelector("#search-input");
  const vehicleCards = Array.from(document.querySelectorAll(".vehicle-card"));

  if (searchForm && searchInput && vehicleCards.length) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const searchTerm = searchInput.value.trim().toLowerCase();
      let matchCount = 0;

      vehicleCards.forEach((card) => {
        const searchableText = card.textContent.toLowerCase();
        const matches = !searchTerm || searchableText.includes(searchTerm);

        card.hidden = !matches;
        if (matches) matchCount++;
      });

      const featuredSection = document.querySelector("#featured");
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
        vehicleCards.forEach((card) => {
          card.hidden = false;
        });

        const message = document.querySelector("#search-message");
        if (message) message.textContent = "";
      }
    });
  }

  // FEATURED VEHICLE DOTS
  // The current HTML contains four vehicles and three dots.
  // Each dot selects a different visible group on smaller screens.
  const dots = Array.from(document.querySelectorAll(".carousel-dots .dot"));

  if (dots.length && vehicleCards.length) {
    const getCardsPerPage = () => {
      if (window.innerWidth <= 600) return 2;
      if (window.innerWidth <= 900) return 2;
      return 4;
    };

    const showPage = (pageIndex) => {
      const cardsPerPage = getCardsPerPage();
      const start = pageIndex * cardsPerPage;
      const end = start + cardsPerPage;

      vehicleCards.forEach((card, index) => {
        card.hidden = window.innerWidth > 900
          ? false
          : index < start || index >= end;
      });

      dots.forEach((dot, index) => {
        const selected = index === pageIndex;
        dot.classList.toggle("selected", selected);
        dot.setAttribute("aria-pressed", String(selected));
      });
    };

    dots.forEach((dot, index) => {
      dot.setAttribute("aria-pressed", index === 0 ? "true" : "false");
      dot.addEventListener("click", () => showPage(index));
    });

    window.addEventListener("resize", () => {
      const activeIndex = dots.findIndex((dot) => dot.classList.contains("selected"));
      showPage(Math.max(0, activeIndex));
    });

    showPage(0);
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
  const sections = Array.from(
  document.querySelectorAll("main section[id]")
);
  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navLinks.forEach((link) => {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === `#${entry.target.id}`
            );
          });
        });
      },
      {
        rootMargin: "-30% 0px -60% 0px",
        threshold: 0
      }
    );

    sections.forEach((section) => observer.observe(section));
  }
});