(() => {
  const counter = 114261468;
  const script = document.currentScript;
  const active = script.dataset.enabled === "true" && location.origin === "https://isaevai.github.io";
  const allowed = new Set(["holiday_plan_view", "holiday_checklist_use", "holiday_checklist_reset",
    "material_print", "recipe_servings_use", "recipe_units_use", "recipe_checklist_use", "recipe_filter_use",
    "holiday_guide_click", "glp_meal_guide_click", "full_guide_click", "new_year_reset_click", "new_year_reset_kindle_click", "new_year_reset_paperback_click"]);
  const page = document.body.dataset.material || "home";
  const tags = new URLSearchParams(location.search);
  const taggedQA = tags.get("utm_source")?.toLowerCase() === "audit_qa" || tags.get("utm_medium") === "internal_test";
  let isQA = taggedQA;
  try {
    if (taggedQA) sessionStorage.setItem("pinterest_qa", "1");
    else if (tags.has("utm_source") || (document.referrer && new URL(document.referrer).origin !== location.origin)) sessionStorage.removeItem("pinterest_qa");
    isQA = taggedQA || sessionStorage.getItem("pinterest_qa") === "1";
  } catch { /* A tagged visit still works when browser storage is unavailable. */ }
  const resetProduct = "https://app.lava.top/products/e545dd58-8b45-478f-9d7f-f8c4b6323884";
  const resetAmazonProducts = new Map([
    ["new_year_reset_kindle_click", "https://www.amazon.com/dp/B0HW4C29C6"],
    ["new_year_reset_paperback_click", "https://www.amazon.com/dp/B0HW3PHXVB"]
  ]);
  const sent = new Set();
  if (active) {
    window.ym = window.ym || function (...args) { (window.ym.a = window.ym.a || []).push(args); };
    window.ym.l = Date.now();
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://mc.yandex.ru/metrika/tag.js?id=" + counter;
    document.head.append(tag);
    const safeURL = new URL(location.pathname, location.origin);
    const validValues = {
      utm_source: /^(Pinterest|audit_qa)$/i,
      utm_medium: /^(organic|internal_test)$/,
      utm_campaign: /^(christmas|glp1-meals|high-protein|adhd-home-food|glp1-journal|new-year-reset|qa_20261130_goals|qa_stage1)$/,
      utm_content: /^(\d{16,20}|(?:xmas|nyr)-[a-z0-9-]{1,48}|[a-z0-9-]+_\d{1,3})$/,
      utm_term: /^([a-z0-9]+(?:-[a-z0-9]+){0,12})$/,
    };
    const plannedContent = new Set([
      "nov-160-xmas-p14-prime-rib",
      "nov-161-adhd-16-sunday-refill",
      "nov-162-xmas-p17-shrimp-cocktail",
      "nov-163-cards-pin-65-chicken-enchiladas",
      "nov-170-xmas-video-3-20-minute-reset",
      "nov-171-adhd-page-06-zone-cards",
      "nov-172-xmas-p19-smoked-salmon-cucumber-bites",
      "nov-173-cards-pin-42-zuppa-toscana",
      "nov-179-glp-pin-35-chocolate-protein-mug-cake",
      "nov-180-xmas-p27-peppermint-chocolate-mousse",
      "nov-181-cards-pin-81-chicken-pot-pie",
      "nov-182-adhd-pin-01-shakshuka",
      "nov-189-cards-pin-54-chicken-tikka-masala",
      "nov-190-xmas-p18-christmas-tree-snack-board",
      "nov-191-adhd-video-7-meal-planning-flip",
      "nov-192-xmas-p15-honey-mustard-glazed-ham",
      "nov-193-glp-pin-24-turkey-taco-zucchini-boats",
      "nov-199-journal-page-19-weekly-review",
      "nov-200-xmas-p16-herb-crusted-salmon",
      "nov-201-glp-pin-18-creamy-tomato-soup-white-beans",
      "nov-202-adhd-page-45-ladder-tracker",
      "nov-203-cards-pin-47-beef-stroganoff",
      "nov-209-glp-pin-25-shrimp-tacos-lime-slaw",
      "nov-210-xmas-p20-cranberry-turkey-meatballs",
      "nov-211-cards-video-13-lighter-desserts",
      "nov-212-adhd-pin-30-tuna-cucumber-bites",
      "nov-213-glp-pin-39-ginger-peach-protein-smoothie",
      "season-119-xmas-pin-27-cranberry-orange-sauce",
      "season-137-xmas-pin-26-green-beans-almondine",
      "season-173-xmas-pin-14-iced-sugar-cookies",
      "season-301-xmas-pin-16-mini-cheesecakes-cranberry",
      "season-339-xmas-pin-25-peppermint-chocolate-yogurt-bites",
      "season-43-xmas-pin-10-greek-yogurt-mashed-potatoes",
      "season-447-xmas-pin-09-pork-tenderloin-cranberry-sauce",
      "season-483-xmas-pin-28-winter-salad-chickpeas-pomegranate",
      "season-501-xmas-pin-29-baked-pears-ricotta",
      "season-537-xmas-pin-18-gingerbread-protein-pancakes",
      "season-555-xmas-pin-20-eggnog-french-toast-bake",
      "season-63-xmas-pin-11-parmesan-brussels-sprouts",
      "season-689-jan-pin-07-adhd-new-year-reset",
      "season-707-jan-pin-06-glp1-what-to-track"
]);
    for (const [key, regex] of Object.entries(validValues)) {
      const value = tags.get(key);
      if (value && (regex.test(value) || (key === "utm_content" && plannedContent.has(value)))) safeURL.searchParams.set(key, value);
    }
    // Retain only the origin of a referring site. Outbound tracking checks the existing URL goal.
    let referrer = "";
    try { referrer = document.referrer ? new URL(document.referrer).origin : ""; } catch {}
    window.ym(counter, "init", { defer: true, trackLinks: true, trackHash: false, clickmap: false, webvisor: false });
    window.ym(counter, "hit", safeURL.href, { title: document.title, referer: referrer, params: { traffic: isQA ? "qa" : "visitor" } });
  }
  window.pinterestStageEvent = (event, once = true) => {
    if (!allowed.has(event)) return;
    const currentPage = document.body.dataset.material || page;
    const key = currentPage + ":" + event;
    if (once && sent.has(key)) return;
    if (once) sent.add(key);
    const params = { material: currentPage, traffic: isQA ? "qa" : "visitor" };
    if (active) window.ym(counter, "reachGoal", event, params);
    else window.dispatchEvent(new CustomEvent("stage-preview-event", { detail: {event, ...params} }));
  };
  document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-guide-event]");
    if (!link) return;
    const event = link.dataset.guideEvent;
    if (event === "new_year_reset_click" && (!link.matches("a[href]") || link.href !== resetProduct)) return;
    if (resetAmazonProducts.has(event) && (page !== "new-year-reset" || !link.matches("a[href]") || link.href !== resetAmazonProducts.get(event))) return;
    window.pinterestStageEvent(event);
  });
})();
