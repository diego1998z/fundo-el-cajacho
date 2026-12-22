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

(() => {
  const planner = document.querySelector(".visit-planner");
  if (!planner) return;

  const find = (id) => planner.querySelector(`#visit-${id}`);
  const availability = find("availability");
  const payment = find("payment");
  const paymentStart = find("payment-start");
  const method = find("payment-method");
  const scenario = find("payment-scenario");
  const verify = find("payment-verify");
  const result = find("payment-result");
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;
  const peruDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const datePart = (type) => peruDate.find((part) => part.type === type).value;
  const today = Date.parse(`${datePart("year")}-${datePart("month")}-${datePart("day")}T00:00:00Z`);
  const dateValue = (date) => new Date(date).toISOString().slice(0, 10);
  const busy = today + 3 * day;
  const free = today + 4 * day;
  // Demo intervals share the venue; the end of one interval can touch the start of another.
  const bookings = [[today + 2 * day + 10 * hour, today + 2 * day + 14 * hour], [busy, busy + day]];
  const currentMode = () => planner.querySelector('[name="visit-mode"]:checked').value;

  planner.querySelectorAll('input[type="date"]').forEach((input) => { input.min = dateValue(today); });

  const selectedInterval = () => {
    const mode = currentMode();
    const fields = [...find(mode).querySelectorAll("input")];
    if (!fields.every((input) => input.value && input.validity.valid)) return null;
    const [first, second, third] = fields.map((input) => input.valueAsNumber);
    if (mode === "hours") return [first + second, first + third];
    if (mode === "stay") return [first, second];
    return [first, first + day];
  };

  const updateAvailability = () => {
    const interval = selectedInterval();
    const reserved = interval && bookings.some(([start, end]) => interval[0] < end && interval[1] > start);
    availability.textContent = !interval ? "Completá una fecha y un rango válidos para consultar la disponibilidad de prueba."
      : reserved ? "Reservado en la demo. Probá otra fecha u horario."
      : "Disponible en la demo. Podés continuar al pago de prueba.";
    availability.dataset.state = !interval ? "" : reserved ? "busy" : "free";
    paymentStart.disabled = !interval || reserved;
    payment.hidden = true;
    method.value = "";
    scenario.value = "paid";
    verify.disabled = true;
    result.textContent = "";
  };

  const onSelectionChange = (event) => {
    if (event.target.matches('.visit-panel input, [name="visit-mode"]')) updateAvailability();
  };
  planner.addEventListener("input", onSelectionChange);
  planner.addEventListener("change", onSelectionChange);

  planner.querySelectorAll("[data-demo-example]").forEach((button) => {
    const isBusy = button.dataset.demoExample === "busy";
    const date = isBusy ? busy : free;
    const label = new Intl.DateTimeFormat("es-PE", { day: "numeric", month: "short", timeZone: "UTC" }).format(date);
    button.textContent = `Probar ${isBusy ? "fecha ocupada" : "fecha libre"}: ${label}`;
    button.hidden = false;
    button.addEventListener("click", () => {
      const mode = currentMode();
      const inputs = [...find(mode).querySelectorAll("input")];
      inputs[0].value = dateValue(date);
      if (mode === "hours") [inputs[1].value, inputs[2].value] = ["10:00", "12:00"];
      if (mode === "stay") inputs[1].value = dateValue(date + day);
      inputs.at(-1).dispatchEvent(new Event("input", { bubbles: true }));
    });
  });

  paymentStart.addEventListener("click", () => {
    if (paymentStart.disabled) return;
    payment.hidden = false;
    method.focus();
  });

  payment.addEventListener("input", () => {
    verify.disabled = !method.value;
    result.textContent = "";
  });
  verify.addEventListener("click", () => {
    if (paymentStart.disabled || payment.hidden || !method.value) return;
    const provider = method.selectedOptions[0].textContent;
    result.textContent = scenario.value === "paid"
      ? `Reserva de prueba confirmada. Pago simulado con ${provider}; no se realizó ningún cobro.`
      : `Pago no encontrado en la simulación con ${provider}. La reserva de prueba no se confirmó.`;
  });

  updateAvailability();
})();
