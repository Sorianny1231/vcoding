// Este componente puede ser adaptado para renderizar un gráfico de crecimiento de capital.
// Actualmente se deja como plantilla para integrarse con una librería de gráficos como Chart.js.

export function createGrowthChart({ root, data }) {
  root.innerHTML = "";
  const placeholder = document.createElement("div");
  placeholder.className = "chart-placeholder";
  placeholder.textContent = "Aquí irá el gráfico de crecimiento (integre Chart.js, ApexCharts, etc.)";
  root.appendChild(placeholder);
}
