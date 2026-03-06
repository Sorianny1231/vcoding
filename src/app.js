import { createLoanCalculator } from "./components/LoanCalculator.js";
import { createMortgageCalculator } from "./components/MortgageCalculator.js";
import { createInvestmentCalculator } from "./components/InvestmentCalculator.js";

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".tab-panel");

function setActiveTab(tabId) {
  tabs.forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === tabId);
  });
  panels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === tabId);
  });
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    setActiveTab(tab.dataset.tab);
  });
});

// Inicializa cada calculadora en su panel
createLoanCalculator(document.getElementById("loan"));
createMortgageCalculator(document.getElementById("mortgage"));
createInvestmentCalculator(document.getElementById("investment"));
