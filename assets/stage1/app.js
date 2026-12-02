(() => {
  const notify = (name, once) => window.pinterestStageEvent?.(name, once);
  const views = [...document.querySelectorAll("[data-view]")];
  const isPreview = views.length > 0;
  const route = () => {
    if (!isPreview) return;
    const target = location.hash.slice(1);
    if (target === "main") return;
    const next = views.find(view => view.dataset.view === target) || views[0];
    views.forEach(view => { view.hidden = view !== next; });
    document.body.dataset.material = next.dataset.material;
    document.title = next.dataset.title + " | Irina Isaeva";
    document.querySelectorAll("nav [data-top]").forEach(link => {
      if (link.dataset.top === next.dataset.section) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (next.dataset.material.startsWith("holiday-")) notify("holiday_plan_view");
  };
  const storage = {
    get(key) {
      try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
    }
  };
  document.documentElement.classList.add("js");
  document.querySelectorAll("[data-print]").forEach(button => {
    button.addEventListener("click", () => { notify("material_print", false); window.print(); });
  });
  document.querySelectorAll("[data-checklist]").forEach(list => {
    const inputs = [...list.querySelectorAll("input[type=checkbox]")];
    const material = document.body.dataset.material;
    const original = material === "holiday-list";
    const key = original ? "irina:holiday-8:shopping:v1" : "irina:checklist:" + material + ":v1";
    const previous = storage.get(key);
    const saved = new Set(Array.isArray(previous) ? previous : []);
    const progress = list.querySelector("[data-progress]");
    const reset = list.querySelector("[data-reset]");
    const update = () => {
      const selected = inputs.filter(input => input.checked);
      storage.set(key, selected.map(input => input.value));
      if (progress) progress.textContent = selected.length + " of " + inputs.length + " checked";
      if (reset) reset.disabled = !selected.length;
    };
    inputs.forEach(input => {
      input.checked = saved.has(input.value);
      input.addEventListener("change", () => { update(); if (original) notify("holiday_checklist_use"); else if (input.hasAttribute("data-ingredient-check")) notify("recipe_checklist_use"); });
    });
    reset?.addEventListener("click", () => {
      inputs.forEach(input => { input.checked = false; });
      update();
      if (original) notify("holiday_checklist_reset", false);
    });
    update();
  });

  function formatAmount(value, system) {
    if (system === "metric") return String(Math.round(value * 10) / 10);
    const fractions = [[0.125,"⅛"],[1/6,"⅙"],[0.25,"¼"],[1/3,"⅓"],[0.5,"½"],[2/3,"⅔"],[0.75,"¾"],[5/6,"⅚"],[0.875,"⅞"]];
    const whole = Math.floor(value + 1e-7);
    const rest = value - whole;
    if (rest < 1e-6) return String(whole);
    const fraction = fractions.find(([number]) => Math.abs(rest-number) < 1e-6);
    if (fraction) return (whole ? whole + " " : "") + fraction[1];
    return value.toFixed(2).replace(/\.?0+$/, "");
  }

  document.querySelectorAll("[data-recipe]").forEach(recipe => {
    const fields = [...recipe.querySelectorAll("[data-measures]")];
    const baseline = Number(recipe.dataset.servings);
    const portions = recipe.querySelector("[data-servings-number]");
    let servings = baseline;
    let system = "us";
    const buttons = [...recipe.querySelectorAll("[data-unit]")];
    const decrement = recipe.querySelector("[data-servings-step='-1']");
    const increment = recipe.querySelector("[data-servings-step='1']");
    const ingredientInputs = [...recipe.querySelectorAll("[data-ingredient-check]")];
    const update = () => {
      portions.textContent = servings;
      recipe.querySelector("[data-serving-label]").textContent = servings + (servings === 1 ? " serving" : " servings");
      decrement.disabled = servings <= 1;
      increment.disabled = servings >= 8;
      buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.unit === system)));
      fields.forEach(field => {
        const measure = JSON.parse(field.dataset.measures)[system];
        if (!measure) { field.textContent = "To taste"; return; }
        const [base, unit, detail] = measure;
        const scaled = base * servings / baseline;
        const label = unit === "can" || unit === "cup" || unit === "stalk" ? (scaled > 1 ? unit + "s" : unit) : unit;
        const suffix = unit === "can" && scaled === 1 ? detail.replace(" each", "") : detail;
        field.textContent = formatAmount(scaled, system) + (label ? " " + label : "") + suffix;
      });
    };
    const change = (step) => {
      servings = Math.max(1, Math.min(8, servings + step));
      update();
      notify("recipe_servings_use");
    };
    decrement.addEventListener("click", () => change(-1));
    increment.addEventListener("click", () => change(1));
    buttons.forEach(button => button.addEventListener("click", () => {
      if (system === button.dataset.unit) return;
      system = button.dataset.unit;
      update();
      notify("recipe_units_use");
    }));
    ingredientInputs.forEach(input => input.addEventListener("change", () => notify("recipe_checklist_use")));
    update();
  });
  document.querySelectorAll("[data-filters]").forEach(filters => {
    const category = filters.querySelector("[name=category]");
    const theme = filters.querySelector("[name=theme]");
    const list = filters.parentElement;
    const items = [...list.querySelectorAll("[data-category]")];
    const result = list.querySelector("[data-filter-result]");
    function apply() {
      items.forEach(item => {
        item.hidden = (category.value !== "all" && category.value !== item.dataset.category) ||
                      (theme.value !== "all" && theme.value !== item.dataset.theme);
      });
      const hits = items.filter(item => !item.hidden).length;
      result.textContent = hits ? hits + (hits === 1 ? " recipe" : " recipes") : "No recipes match these filters.";
    }
    filters.addEventListener("change", () => { apply(); notify("recipe_filter_use"); });
    apply();
  });
  if (isPreview) {
    window.addEventListener("hashchange", () => { route(); window.scrollTo(0, 0); });
    route();
  } else if (document.body.dataset.material.startsWith("holiday-")) notify("holiday_plan_view");
})();
