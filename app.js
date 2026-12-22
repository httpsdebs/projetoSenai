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

const motion = window.studio.motion;
const modules = [...document.querySelectorAll(".module")];
const flight = document.querySelector(".flythrough");
const root = document.documentElement;
let frame = 0;
let pointer = { x:0, y:0 };
let shown = 0;
function queueDepth() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(drawDepth);
}
function drawDepth() {
  frame = 0;
  const viewport = innerHeight;
  const rect = flight.getBoundingClientRect();
  const itinerary = (viewport * .65 - rect.top) / Math.max(1,rect.height - viewport * .3);
  const progress = Math.round(100 * Math.max(0,Math.min(1,itinerary)));
  const values = modules.map(module => {
    // Measure layout coordinates before projection to avoid feedback from translateZ.
    const mid = rect.top + module.offsetTop + module.offsetHeight / 2;
    const depth = (mid / viewport - .53) * -350;
    return Math.max(-390,Math.min(44,depth));
  });
  shown += (progress - shown) * .38;
  document.querySelector("#depth-progress").value = motion.matches ? progress : shown;
  document.querySelector("#depth-value").value = "Z " + Math.round(-260 + 2.6 * shown);
  for (const [i,module] of modules.entries()) {
    module.style.setProperty("--depth", (motion.matches ? 0 : values[i]) + "px");
    module.style.setProperty("--pitch", (motion.matches ? 0 : values[i] / -60) + "deg");
    module.style.setProperty("--yaw", (motion.matches ? 0 : values[i] / 47 * (i % 2 ? 1 : -1)) + "deg");
  }
  root.style.setProperty("--pointer-x", pointer.x + "px");
  root.style.setProperty("--pointer-y", pointer.y + "px");
  const axis = document.querySelector("#axis-mark");
  axis.textContent = "X " + Math.round(pointer.x) + " / Y " + Math.round(pointer.y);
  if (!motion.matches && Math.abs(shown - progress) > .8) queueDepth();
}
window.addEventListener("scroll", queueDepth, { passive:true });
window.addEventListener("resize", queueDepth, { passive:true });
window.addEventListener("pointermove", event => {
  if (event.pointerType === "touch") return;
  pointer = { x:event.clientX, y:event.clientY };
  if (!motion.matches) queueDepth();
}, { passive:true });
window.addEventListener("pointerdown", event => {
  pointer = { x:event.clientX,y:event.clientY };
  if (!motion.matches) queueDepth();
}, { passive:true });
motion.addEventListener("change", queueDepth);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; }
  else queueDepth();
});
queueDepth();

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
const pause = async ms => {
  if (motion.matches) return;
  if (document.hidden) await new Promise(resolve => {
    function resume() {
      if (document.hidden) return;
      document.removeEventListener("visibilitychange", resume);
      resolve();
    }
    document.addEventListener("visibilitychange", resume);
  });
  await new Promise(resolve => window.setTimeout(resolve, ms));
};
const meter = document.querySelector("#build-progress");
const compiled = document.querySelector("#compiled-preview");
const runtime = document.querySelector("#runtime");
const runtimeStatus = document.querySelector("#runtime-status");
runtime.addEventListener("submit", event => {
  event.preventDefault();
  runtimeStatus.textContent = "Formulário compilado validado localmente.";
});

trigger.addEventListener("click", async () => {
  if (trigger.getAttribute("aria-disabled") === "true") return;
  trigger.setAttribute("aria-disabled", "true");
  target.disabled = true;
  meter.value = 0;
  compiled.hidden = true;
  runtime.replaceChildren();
  runtimeStatus.textContent = "";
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
  meter.value = 1;
  buildStatus.textContent = "Gerando o HTML.";
  for (const line of lines) {
    source.append((source.textContent ? "\n" : "") + line);
    bytes.textContent = new TextEncoder().encode(source.textContent).length;
    await pause(100);
  }
  const start = performance.now();
  const template = document.createElement("template");
  template.innerHTML = sourceText;
  meter.value = 2;
  nodes.textContent = template.content.querySelectorAll("*").length;
  runtime.append(template.content);
  compiled.hidden = false;
  if (!motion.matches && !document.hidden) compiled.animate([{opacity:0,translate:"0 12px"},{opacity:1,translate:"0 0"}],{duration:430});
  meter.value = 3;
  window.studio.play(5);
  elapsed.textContent = (performance.now() - start).toLocaleString("pt-BR", { maximumFractionDigits:2 }) + " ms";
  buildStatus.textContent = "Montagem concluída. Métricas medidas nesta sessão.";
  target.disabled = false;
  trigger.removeAttribute("aria-disabled");
});
