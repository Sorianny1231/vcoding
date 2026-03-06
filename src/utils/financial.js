/**
 * Calcula la amortización de un préstamo con cuota fija (sistema francés).
 *
 * @param {object} params
 * @param {number} params.principal - Monto inicial del préstamo.
 * @param {number} params.annualRate - Tasa de interés anual en porcentaje (ej: 12 para 12%).
 * @param {number} params.months - Plazo en meses.
 * @param {number} params.fee - Comisión fija que se suma al total pagado.
 * @param {number} params.insuranceMonthly - Seguro mensual que se suma a la cuota.
 *
 * @returns {object} Un objeto con la cuota mensual, total pagado, intereses y el cronograma.
 */
export function calculateLoanAmortization({
  principal,
  annualRate,
  months,
  fee = 0,
  insuranceMonthly = 0,
}) {
  const monthlyRate = annualRate / 100 / 12;

  const monthlyPayment =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));

  const schedule = [];
  let balance = principal;
  let totalInterest = 0;

  for (let month = 1; month <= months; month += 1) {
    const interest = balance * monthlyRate;
    const principalPayment = monthlyPayment - interest;
    balance -= principalPayment;

    totalInterest += interest;

    schedule.push({
      month,
      payment: monthlyPayment + insuranceMonthly,
      interest,
      principal: principalPayment,
      balance: Math.max(balance, 0),
    });
  }

  const totalPaid = monthlyPayment * months + fee + insuranceMonthly * months;

  return {
    monthlyPayment: monthlyPayment + insuranceMonthly,
    totalPaid,
    totalInterest,
    schedule,
  };
}

/**
 * Calcula el valor futuro de una inversión con aportes periódicos.
 *
 * @param {object} params
 * @param {number} params.initial - Monto inicial invertido.
 * @param {number} params.monthly - Aporte mensual.
 * @param {number} params.annualRate - Tasa anual (%) esperada.
 * @param {number} params.years - Plazo en años.
 * @param {"monthly"|"annual"} params.compound - Frecuencia de capitalización.
 *
 * @returns {object} Valor futuro y cronograma anual.
 */
export function calculateInvestmentGrowth({
  initial,
  monthly,
  annualRate,
  years,
  compound,
}) {
  const rateDecimal = annualRate / 100;
  const months = years * 12;
  const monthlyRate = rateDecimal / 12;
  const yearlyRate = rateDecimal;

  const yearly = [];
  let balance = initial;
  let contributed = initial;

  for (let year = 1; year <= years; year += 1) {
    if (compound === "annual") {
      // Capitalización anual: cada año se aplica interés sobre el saldo actual + aportes del año
      balance *= 1 + yearlyRate;
      balance += monthly * 12;
    } else {
      // Capitalización mensual: cada mes aplica interés y se agrega aporte mensual
      for (let month = 1; month <= 12; month += 1) {
        balance *= 1 + monthlyRate;
        balance += monthly;
      }
    }

    contributed += monthly * 12;

    yearly.push({
      year,
      balance,
      contributed,
      earned: balance - contributed,
    });
  }

  return {
    futureValue: balance,
    totalContributed: contributed,
    gains: balance - contributed,
    yearly,
  };
}
