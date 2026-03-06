import { formatCurrency, formatPercentage } from "../utils/format.js";
import { calculateLoanAmortization } from "../utils/financial.js";

export function createLoanCalculator(root) {
  const container = document.createElement("div");
  container.className = "calculator";

  container.innerHTML = `
    <section class="card">
      <h2>Préstamo de Consumo</h2>
      <div class="form-grid">
        <label>
          Monto del préstamo
          <input type="number" min="0" step="100" name="principal" value="10000" />
        </label>
        <label>
          Tasa anual (%)
          <input type="number" min="0" step="0.01" name="rate" value="12" />
        </label>
        <label>
          Plazo (meses)
          <input type="number" min="1" step="1" name="term" value="36" />
        </label>
        <label>
          Comisión (monto)
          <input type="number" min="0" step="1" name="fee" value="0" />
        </label>
        <label>
          Seguro (mensual)
          <input type="number" min="0" step="1" name="insurance" value="0" />
        </label>
      </div>

      <div class="results">
        <div class="result-card">
          <p class="label">Cuota mensual</p>
          <p class="value" data-value="monthlyPayment">--</p>
        </div>
        <div class="result-card">
          <p class="label">Total pagado</p>
          <p class="value" data-value="totalPaid">--</p>
        </div>
        <div class="result-card">
          <p class="label">Total intereses</p>
          <p class="value" data-value="totalInterest">--</p>
        </div>
      </div>

      <section class="amortization">
        <h3>Tabla de amortización</h3>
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
    totalPaid: container.querySelector("[data-value=totalPaid]"),
    totalInterest: container.querySelector("[data-value=totalInterest]"),
    amortizationBody: container.querySelector("[data-body=amortization]"),
  };

  function update() {
    const principal = Number(container.querySelector("input[name=principal]").value);
    const rate = Number(container.querySelector("input[name=rate]").value);
    const term = Number(container.querySelector("input[name=term]").value);
    const fee = Number(container.querySelector("input[name=fee]").value);
    const insurance = Number(container.querySelector("input[name=insurance]").value);

    const amortization = calculateLoanAmortization({
      principal,
      annualRate: rate,
      months: term,
      fee,
      insuranceMonthly: insurance,
    });

    output.monthlyPayment.textContent = formatCurrency(amortization.monthlyPayment);
    output.totalPaid.textContent = formatCurrency(amortization.totalPaid);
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
