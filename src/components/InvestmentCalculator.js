import { formatCurrency } from "../utils/format.js";
import { calculateInvestmentGrowth } from "../utils/financial.js";

export function createInvestmentCalculator(root) {
  const container = document.createElement("div");
  container.className = "calculator";

  container.innerHTML = `
    <section class="card">
      <h2>Inversión</h2>
      <div class="form-grid">
        <label>
          Monto inicial
          <input type="number" min="0" step="100" name="initial" value="5000" />
        </label>
        <label>
          Aporte mensual
          <input type="number" min="0" step="50" name="monthly" value="200" />
        </label>
        <label>
          Tasa anual (%)
          <input type="number" min="0" step="0.01" name="rate" value="8" />
        </label>
        <label>
          Plazo (años)
          <input type="number" min="1" step="1" name="years" value="10" />
        </label>
        <label>
          Capitalización
          <select name="compound">
            <option value="monthly" selected>Mensual</option>
            <option value="annual">Anual</option>
          </select>
        </label>
      </div>

      <div class="results">
        <div class="result-card">
          <p class="label">Valor futuro</p>
          <p class="value" data-value="futureValue">--</p>
        </div>
        <div class="result-card">
          <p class="label">Total aportado</p>
          <p class="value" data-value="totalContributed">--</p>
        </div>
        <div class="result-card">
          <p class="label">Ganancias</p>
          <p class="value" data-value="gains">--</p>
        </div>
      </div>

      <section class="amortization">
        <h3>Crecimiento estimado</h3>
        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Año</th>
                <th>Saldo al final</th>
                <th>Aportes acumulados</th>
                <th>Intereses generados</th>
              </tr>
            </thead>
            <tbody data-body="growth"></tbody>
          </table>
        </div>
      </section>
    </section>
  `;

  root.appendChild(container);

  const inputs = Array.from(container.querySelectorAll("input, select"));
  const output = {
    futureValue: container.querySelector("[data-value=futureValue]"),
    totalContributed: container.querySelector("[data-value=totalContributed]"),
    gains: container.querySelector("[data-value=gains]"),
    growthBody: container.querySelector("[data-body=growth]"),
  };

  function update() {
    const initial = Number(container.querySelector("input[name=initial]").value);
    const monthly = Number(container.querySelector("input[name=monthly]").value);
    const rate = Number(container.querySelector("input[name=rate]").value);
    const years = Number(container.querySelector("input[name=years]").value);
    const compound = container.querySelector("select[name=compound]").value;

    const growth = calculateInvestmentGrowth({
      initial,
      monthly,
      annualRate: rate,
      years,
      compound,
    });

    output.futureValue.textContent = formatCurrency(growth.futureValue);
    output.totalContributed.textContent = formatCurrency(growth.totalContributed);
    output.gains.textContent = formatCurrency(growth.gains);
    renderGrowthTable(growth.yearly);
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

function renderGrowthTable(yearly) {
  const body = document.querySelector("[data-body=growth]");
  body.innerHTML = "";

  yearly.forEach((entry) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${entry.year}</td>
      <td>${formatCurrency(entry.balance)}</td>
      <td>${formatCurrency(entry.contributed)}</td>
      <td>${formatCurrency(entry.earned)}</td>
    `;
    body.appendChild(row);
  });
}
