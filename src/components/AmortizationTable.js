// Este componente se puede usar para representar tablas de amortización en varias calculadoras.

export function createAmortizationTable({ root, rows }) {
  const table = document.createElement("table");
  table.className = "amortization-table";

  table.innerHTML = `
    <thead>
      <tr>
        <th>Mes</th>
        <th>Pago</th>
        <th>Interés</th>
        <th>Capital</th>
        <th>Saldo</th>
      </tr>
    </thead>
    <tbody>
      ${rows
        .map(
          (row) =>
            `<tr>
              <td>${row.month}</td>
              <td>${row.payment}</td>
              <td>${row.interest}</td>
              <td>${row.principal}</td>
              <td>${row.balance}</td>
            </tr>`
        )
        .join("")}
    </tbody>
  `;

  root.innerHTML = "";
  root.appendChild(table);
}
