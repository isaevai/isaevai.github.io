(() => {
  const counter = 114261468;
  const script = document.currentScript;
  const active = script.dataset.enabled === "true" && location.origin === "https://isaevai.github.io";
  const allowed = new Set(["holiday_plan_view", "holiday_checklist_use", "holiday_checklist_reset",
    "material_print", "recipe_servings_use", "recipe_units_use", "recipe_checklist_use", "recipe_filter_use",
    "holiday_guide_click", "glp_meal_guide_click", "full_guide_click", "new_year_reset_click"]);
  const page = document.body.dataset.material || "home";
  const tags = new URLSearchParams(location.search);
  const isQA = tags.get("utm_source")?.toLowerCase() === "audit_qa" || tags.get("utm_medium") === "internal_test";
  const resetProduct = "https://app.lava.top/products/e545dd58-8b45-478f-9d7f-f8c4b6323884";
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
    for (const [key, regex] of Object.entries(validValues)) {
      const value = tags.get(key);
      if (value && regex.test(value)) safeURL.searchParams.set(key, value);
    }
    // Retain only the origin of a referring site. Outbound tracking checks the existing URL goal.
    let referrer = "";
    try { referrer = document.referrer ? new URL(document.referrer).origin : ""; } catch {}
    window.ym(counter, "init", { defer: true, trackLinks: true, trackHash: false, clickmap: false, webvisor: false });
    window.ym(counter, "hit", safeURL.href, { title: document.title, referer: referrer });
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
    window.pinterestStageEvent(event);
  });
})();
