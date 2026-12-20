// Extras only. The content is already in the page: node tools/build.mjs puts
// it there from site/content.json, so the page shows it without JavaScript,
// and search engines and AI agents read all of it.

// Signature move: fixed top navigation that marks the section in view,
// built from the page's own section headings so it stays in the site's language.
const NAV_LABELS = {
  en: "Sections",
  it: "Sezioni",
  de: "Abschnitte",
  fr: "Sections",
  es: "Secciones",
  pt: "Seções",
  nl: "Secties",
};

const targets = Array.from(document.querySelectorAll("main > [id]")).filter(
  (el) => !el.hidden && el.querySelector("h1, h2"),
);

if (targets.length > 1) {
  const lang = (document.documentElement.lang || "en").split("-")[0];
  const nav = document.createElement("nav");
  nav.className = "section-nav";
  nav.setAttribute("aria-label", NAV_LABELS[lang] ?? NAV_LABELS.en);

  const list = document.createElement("div");
  list.className = "section-nav-list";

  const links = targets.map((section) => {
    if (!section.hasAttribute("tabindex")) {
      section.setAttribute("tabindex", "-1");
    }
    const heading = section.querySelector("h2, h1");
    const link = document.createElement("a");
    link.href = `#${section.id}`;
    link.textContent = heading.textContent.trim();
    list.append(link);
    return link;
  });

  nav.append(list);
  document.body.prepend(nav);

  const setCurrent = (currentLink) => {
    links.forEach((link) => {
      const isActive = link === currentLink;
      link.setAttribute("aria-current", isActive ? "true" : "false");
    });
  };

  if (CSS.supports("scroll-target-group: auto")) {
    const syncAriaCurrent = () => {
      const currentLink = list.querySelector("a:target-current") ?? links[0];
      setCurrent(currentLink);
    };
    syncAriaCurrent();
    document.addEventListener("scrollend", syncAriaCurrent);
    window.addEventListener("hashchange", syncAriaCurrent);
  } else {
    const linkById = new Map(
      targets.map((section, index) => [section.id, links[index]]),
    );
    const setActiveById = (id) => {
      const currentLink = linkById.get(id);
      if (!currentLink) return;
      links.forEach((link) => {
        const isActive = link === currentLink;
        link.classList.toggle("target-current", isActive);
        link.setAttribute("aria-current", isActive ? "true" : "false");
      });
    };

    setActiveById(targets[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveById(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 },
    );

    targets.forEach((section) => observer.observe(section));
  }
}
