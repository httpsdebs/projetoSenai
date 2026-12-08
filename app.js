const form = document.querySelector("#enroll");
const status = document.querySelector("#status");
form.addEventListener("submit", event => {
  event.preventDefault();
  const entries = new FormData(form);
  const name = entries.get("name").trim();
  if (!name) {
    form.elements.namedItem("name").setCustomValidity("Informe seu nome.");
    form.reportValidity();
    return;
  }
  status.textContent = name + ", sua inscrição em " + entries.get("track") + " foi simulada.";
});
form.addEventListener("input", () => {
  form.elements.namedItem("name").setCustomValidity("");
  status.textContent = "";
});
form.addEventListener("reset", () => {
  form.elements.namedItem("name").setCustomValidity("");
  status.textContent = "";
});

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const modules = [...document.querySelectorAll(".module")];
let frame = 0;
const shown = new Set();
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) shown.add(entry.target);
    else shown.delete(entry.target);
  }
  queueDepth();
}, { rootMargin:"300px 0px" });
modules.forEach(module => observer.observe(module));
function queueDepth() {
  if (frame || motion.matches) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    const viewport = innerHeight;
    const positions = [...shown].map(module => {
      const parent = module.parentElement;
      const viewportY = parent.getBoundingClientRect().top + module.offsetTop + module.offsetHeight / 2;
      return { module, depth:-250 * Math.max(0, Math.min(1, (viewportY / viewport - .48) / .72)) };
    });
    for (const { module, depth } of positions) module.style.setProperty("--depth", depth.toFixed(1) + "px");
  });
}
window.addEventListener("scroll", queueDepth, { passive:true });
window.addEventListener("resize", queueDepth, { passive:true });
motion.addEventListener("change", queueDepth);

const components = {
  catalog:["<section>", "  <h2>Catálogo</h2>", "  <article>Produto em destaque</article>", "  <a href=\"./projeto/produtos.html\">Ver produtos</a>", "</section>"],
  contact:["<form>", "  <label>Seu e-mail", "    <input type=\"email\" required>", "  </label>", "  <button>Enviar</button>", "</form>"]
};
const trigger = document.querySelector("#build");
const target = document.querySelector("#target");
const buildStatus = document.querySelector("#build-status");
const wireframe = document.querySelector("#wireframe");
const source = document.querySelector("#source");
const bytes = document.querySelector("#byte-count");
const nodes = document.querySelector("#node-count");
const elapsed = document.querySelector("#elapsed");
const pause = ms => motion.matches ? Promise.resolve() : new Promise(resolve => window.setTimeout(resolve, ms));
trigger.addEventListener("click", async () => {
  if (trigger.getAttribute("aria-disabled") === "true") return;
  trigger.setAttribute("aria-disabled", "true");
  target.disabled = true;
  wireframe.replaceChildren();
  source.textContent = "";
  bytes.textContent = nodes.textContent = elapsed.textContent = "—";
  buildStatus.textContent = "Desenhando a estrutura.";
  const lines = components[target.value];
  const sourceText = lines.join("\n");
  for (const line of lines.filter(line => !line.trim().startsWith("</"))) {
    const block = document.createElement("span");
    block.style.marginInlineStart = (line.length - line.trimStart().length) * 7 + "px";
    wireframe.append(block);
    await pause(95);
  }
  buildStatus.textContent = "Gerando o HTML.";
  for (const line of lines) {
    source.append((source.textContent ? "\n" : "") + line);
    bytes.textContent = new TextEncoder().encode(source.textContent).length;
    await pause(100);
  }
  const start = performance.now();
  const template = document.createElement("template");
  template.innerHTML = sourceText;
  nodes.textContent = template.content.querySelectorAll("*").length;
  elapsed.textContent = (performance.now() - start).toLocaleString("pt-BR", { maximumFractionDigits:2 }) + " ms";
  buildStatus.textContent = "Montagem concluída. Métricas medidas nesta sessão.";
  target.disabled = false;
  trigger.removeAttribute("aria-disabled");
});
