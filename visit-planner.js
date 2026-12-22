document.querySelectorAll(".visit-planner [data-visit-range]").forEach((panel) => {
  const start = panel.querySelector("[data-visit-start]");
  const end = panel.querySelector("[data-visit-end]");
  const status = document.getElementById(end.getAttribute("aria-describedby"));
  const orderMessage = start.type === "time"
    ? "La hora de fin tiene que ser posterior a la de inicio."
    : "La fecha de salida tiene que ser posterior a la de llegada.";

  const validateOrder = () => {
    const outOfOrder = end.valueAsNumber <= start.valueAsNumber;
    const message = outOfOrder ? orderMessage : "";
    end.setCustomValidity(message);
    if (outOfOrder) end.setAttribute("aria-invalid", "true");
    else end.removeAttribute("aria-invalid");
    if (status.textContent !== message) status.textContent = message;
  };

  panel.addEventListener("input", validateOrder);
  panel.addEventListener("change", validateOrder);
  validateOrder();
});
