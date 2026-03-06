import { formatCurrency } from "../utils/format.js";
import { calculateLoanAmortization } from "../utils/financial.js";

export function createMortgageCalculator(root) {
  const container = document.createElement("div");
  container.className = "calculator";

  container.innerHTML = `
    <section class="card">
      <h2>Préstamo Hipotecario</h2>
      <div class="form-grid">
        <label>
          Precio de la propiedad
          <input type="number" min="0" step="100" name="price" value="250000" />
        </label>
        <label>
          Pago inicial
          <input type="number" min="0" step="100" name="downPayment" value="50000" />
        </label>
        <label>
          Tasa anual (%)
          <input type="number" min="0" step="0.01" name="rate" value="4" />
        </label>
        <label>
          Plazo (años)
          <input type="number" min="1" step="1" name="years" value="20" />
        </label>
        <label>
          Impuestos + seguros (mensual)
          <input type="number" min="0" step="1" name="taxes" value="250" />
        </label>
      </div>

      <div class="results">
        <div class="result-card">
          <p class="label">Cuota mensual estimada</p>
          <p class="value" data-value="monthlyPayment">--</p>
        </div>
        <div class="result-card">
          <p class="label">Pago mensual total</p>
          <p class="value" data-value="monthlyTotal">--</p>
        </div>
        <div class="result-card">
          <p class="label">Total intereses</p>
          <p class="value" data-value="totalInterest">--</p>
        </div>
      </div>

      <section class="amortization">
        <h3>Cronograma de amortización</h3>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Mes</th>
                <th>Pago</th>
                <th>Interés</th>
                <th>Capital</th>
                <th>Saldo</th>
              </tr>
            </thead>
            <tbody data-body="amortization"></tbody>
          </table>
        </div>
      </section>
    </section>
  `;

  root.appendChild(container);

  const inputs = Array.from(container.querySelectorAll("input"));
  const output = {
    monthlyPayment: container.querySelector("[data-value=monthlyPayment]"),
    monthlyTotal: container.querySelector("[data-value=monthlyTotal]"),
    totalInterest: container.querySelector("[data-value=totalInterest]"),
    amortizationBody: container.querySelector("[data-body=amortization]"),
  };

  function update() {
    const price = Number(container.querySelector("input[name=price]").value);
    const downPayment = Number(container.querySelector("input[name=downPayment]").value);
    const rate = Number(container.querySelector("input[name=rate]").value);
    const years = Number(container.querySelector("input[name=years]").value);
    const taxes = Number(container.querySelector("input[name=taxes]").value);

    const principal = Math.max(price - downPayment, 0);
    const months = years * 12;

    const amortization = calculateLoanAmortization({
      principal,
      annualRate: rate,
      months,
      fee: 0,
      insuranceMonthly: 0,
    });

    const monthlyTotal = amortization.monthlyPayment + taxes;

    output.monthlyPayment.textContent = formatCurrency(amortization.monthlyPayment);
    output.monthlyTotal.textContent = formatCurrency(monthlyTotal);
    output.totalInterest.textContent = formatCurrency(amortization.totalInterest);
    renderAmortizationTable(amortization.schedule);
  }

  const debounce = (fn, delay = 240) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => fn(...args), delay);
    };
  };

  const handleChange = debounce(() => update());
  inputs.forEach((input) => input.addEventListener("input", handleChange));

  update();
}

function renderAmortizationTable(schedule) {
  const body = document.querySelector("[data-body=amortization]");
  body.innerHTML = "";

  schedule.forEach((line) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${line.month}</td>
      <td>${formatCurrency(line.payment)}</td>
      <td>${formatCurrency(line.interest)}</td>
      <td>${formatCurrency(line.principal)}</td>
      <td>${formatCurrency(line.balance)}</td>
    `;
    body.appendChild(row);
  });
}
