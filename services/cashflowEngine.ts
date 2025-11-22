
import { CashFlowInput, CashFlowResult, MonthlyData } from '../types';

/**
 * Generates a cash flow forecast.
 * Supports:
 * 1. DHSS Model: y = x + Cx^2 - Cx - (6x^3 - 9x^2 + 3x)/K (Hudson's Formula)
 * 2. Bromilow's Polynomial: y = 3x^2 - 2x^3 (Standard Cubic S-Curve)
 * 3. Kenley's Logistic (Logit) Model: y = 1 / (1 + e^(-(α + βx)))
 * 4. Kaka & Price Model: Risk-adjusted polynomial with stochastic elements
 */
export const calculateCashFlow = (input: CashFlowInput): CashFlowResult => {
  const {
    contractValue,
    durationMonths,
    retentionPercent,
    advancePaymentPercent = 0,
    rectificationPeriodMonths,
    startDate,
    cParameter = 0,
    kParameter = 10,
    calculationMethod = 'DHSS', // Default to DHSS
    kenleyAlpha = 0,
    kenleyBeta = 1.6,
    kakaRiskFactor = 0.5
  } = input;
  
  const data: MonthlyData[] = [];
  let cumulativeGross = 0;
  let cumulativeNet = 0;
  let totalRetentionHeld = 0;
  let cumulativeAdvanceRecovered = 0;

  const totalAdvancePayment = contractValue * (advancePaymentPercent / 100);

  // 1. Determine dates
  const startObj = new Date(startDate);

  for (let i = 1; i <= durationMonths; i++) {
    // x represents cumulative time as a percentage (0 to 1)
    const x = i / durationMonths;
    let y = 0;

    if (calculationMethod === 'BROMILOW') {
        // Bromilow's Polynomial Model (Standard Cubic S-Curve approximation)
        // Formula: y = 3x^2 - 2x^3
        y = 3 * Math.pow(x, 2) - 2 * Math.pow(x, 3);
    } else if (calculationMethod === 'KENLEY') {
        // Kenley's Logistic (Logit) Model
        // Formula: y = 1 / (1 + e^(-(α + βx)))
        // Transform x to appropriate range for logit (-6 to +6 typically)
        const transformedX = (x - 0.5) * 12; // Center at 0.5, scale to ±6
        const z = kenleyAlpha + kenleyBeta * transformedX;
        y = 1 / (1 + Math.exp(-z));
    } else if (calculationMethod === 'KAKA_PRICE') {
        // Kaka & Price Model (Simplified implementation)
        // Uses polynomial base with risk adjustment
        // Base curve similar to DHSS but with stochastic risk factor
        const baseY = 3 * Math.pow(x, 2) - 2 * Math.pow(x, 3);

        // Add risk-adjusted variation
        // Risk factor affects the steepness and timing of the curve
        const riskAdjustment = 1 + (kakaRiskFactor - 0.5) * 0.2 * Math.sin(x * Math.PI);
        y = baseY * riskAdjustment;
    } else {
        // DHSS Formula Implementation (Default)
        // Formula: y = x + Cx^2 - Cx - (6x^3 - 9x^2 + 3x)/K
        const K = kParameter === 0 ? 0.1 : kParameter; // Avoid division by zero
        const C = cParameter;

        const term1 = x;
        const term2 = C * Math.pow(x, 2);
        const term3 = C * x;

        const numerator = 6 * Math.pow(x, 3) - 9 * Math.pow(x, 2) + 3 * x;
        const term4 = numerator / K;

        y = term1 + term2 - term3 - term4;
    }
    
    // Clamp y between 0 and 1
    y = Math.max(0, Math.min(1, y));

    // If it's the last month, force completion to exactly 100%
    if (i === durationMonths) {
      y = 1.0;
    }
    
    const targetCumulative = y * contractValue;
    const monthlyGross = Math.max(0, targetCumulative - cumulativeGross); // Ensure no negative valuations
    cumulativeGross = targetCumulative;

    // Retention Calculation
    // RICS: Retention is deducted from Gross Valuation
    const retentionDeduction = monthlyGross * (retentionPercent / 100);
    totalRetentionHeld += retentionDeduction;

    // Advance Payment Logic
    // Inflow: Month 1
    const advanceInflow = (i === 1) ? totalAdvancePayment : 0;
    
    // Recovery: Pro-rata based on monthly gross / total contract value
    let advanceRecovery = 0;
    if (totalAdvancePayment > 0) {
        advanceRecovery = (monthlyGross / contractValue) * totalAdvancePayment;
        
        // Floating point correction check
        if (cumulativeAdvanceRecovered + advanceRecovery > totalAdvancePayment) {
            advanceRecovery = totalAdvancePayment - cumulativeAdvanceRecovered;
        }
        cumulativeAdvanceRecovered += advanceRecovery;
        
        // Force full recovery on final month if small rounding error remains
        if (i === durationMonths && cumulativeAdvanceRecovered < totalAdvancePayment) {
             advanceRecovery += (totalAdvancePayment - cumulativeAdvanceRecovered);
        }
    }

    // Check for Practical Completion (PC) release in the LAST month of construction
    let retentionRelease = 0;
    if (i === durationMonths) {
      retentionRelease = totalRetentionHeld / 2; // Release first half
    }

    const netPayment = monthlyGross - retentionDeduction + retentionRelease + advanceInflow - advanceRecovery;
    cumulativeNet += netPayment;

    const date = new Date(startObj);
    date.setMonth(startObj.getMonth() + (i - 1));

    data.push({
      monthIndex: i,
      monthLabel: date.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
      grossValuation: monthlyGross,
      cumulativeGross: cumulativeGross,
      retentionDeducted: retentionDeduction,
      retentionReleased: retentionRelease,
      advancePayment: advanceInflow,
      advanceRecovery: advanceRecovery,
      netPayment: netPayment,
      cumulativeNet: cumulativeNet,
      isRectificationPeriod: false
    });
  }

  // 3. Calculate Rectification Period (Defects Liability Period)
  if (rectificationPeriodMonths > 0) {
    // Gap months (no payment)
    for (let j = 1; j < rectificationPeriodMonths; j++) {
       const date = new Date(startObj);
       date.setMonth(startObj.getMonth() + durationMonths + (j - 1));
       
       data.push({
        monthIndex: durationMonths + j,
        monthLabel: date.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
        grossValuation: 0,
        cumulativeGross: cumulativeGross,
        retentionDeducted: 0,
        retentionReleased: 0,
        advancePayment: 0,
        advanceRecovery: 0,
        netPayment: 0,
        cumulativeNet: cumulativeNet,
        isRectificationPeriod: true
       });
    }

    // Final Certificate Release
    const finalDate = new Date(startObj);
    finalDate.setMonth(startObj.getMonth() + durationMonths + rectificationPeriodMonths - 1);

    const finalRetentionRelease = totalRetentionHeld / 2; // Second half
    const finalNet = finalRetentionRelease;
    cumulativeNet += finalNet;

    data.push({
      monthIndex: durationMonths + rectificationPeriodMonths,
      monthLabel: finalDate.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
      grossValuation: 0,
      cumulativeGross: cumulativeGross,
      retentionDeducted: 0,
      retentionReleased: finalRetentionRelease,
      advancePayment: 0,
      advanceRecovery: 0,
      netPayment: finalNet,
      cumulativeNet: cumulativeNet,
      isRectificationPeriod: true
    });
  }

  return {
    data,
    summary: {
      totalGross: cumulativeGross,
      totalRetained: totalRetentionHeld,
      finalAccountMonth: data[data.length - 1].monthLabel,
      totalAdvance: totalAdvancePayment
    }
  };
};

export const formatCurrency = (val: number, currency: string = 'GBP') => {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val);
};
