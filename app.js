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
