
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { CashFlowInput, CashFlowResult, MonteCarloResults } from "../types";
import { formatCurrency } from "./cashflowEngine";

export const downloadPDF = (
  inputs: CashFlowInput,
  results: CashFlowResult,
  monteCarloResults?: MonteCarloResults
) => {
  const doc = new jsPDF();
  
  // Colors
  const coreBlack = "#0D0E12";
  const accentBlue = "#006FBB";
  
  // Header
  doc.setFillColor(coreBlack);
  doc.rect(0, 0, 210, 20, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("COREVANTIS", 14, 13);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Commercial Intelligence", 60, 13);

  // Project Info
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(inputs.projectName, 14, 35);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const today = new Date().toLocaleDateString();
  doc.text(`Generated: ${today}`, 14, 42);

  // Summary Box
  doc.setDrawColor(200, 200, 200);
  doc.setFillColor(245, 245, 245);
  doc.rect(14, 48, 182, 25, 'FD');

  doc.setFontSize(9);
  doc.text(`Contract Value: ${formatCurrency(inputs.contractValue, inputs.currency)}`, 18, 56);
  doc.text(`Duration: ${inputs.durationMonths} Months`, 18, 62);
  doc.text(`Start Date: ${inputs.startDate}`, 18, 68);

  doc.text(`Retention: ${inputs.retentionPercent}%`, 100, 56);
  doc.text(`Total Retained (Peak): ${formatCurrency(results.summary.totalRetained, inputs.currency)}`, 100, 62);
  doc.text(`Final Account: ${results.summary.finalAccountMonth}`, 100, 68);

  // Table Data Preparation
  const tableBody = results.data.map(row => [
    row.monthIndex,
    row.monthLabel,
    formatCurrency(row.grossValuation, inputs.currency),
    row.retentionDeducted > 0 ? `(${formatCurrency(row.retentionDeducted, inputs.currency)})` : "-",
    formatCurrency(row.netPayment, inputs.currency),
    formatCurrency(row.cumulativeNet, inputs.currency)
  ]);

  // Table
  autoTable(doc, {
    startY: 80,
    head: [['Month', 'Date', 'Gross Val', 'Retention', 'Net Payment', 'Cumulative']],
    body: tableBody,
    theme: 'grid',
    headStyles: {
      fillColor: accentBlue,
      textColor: 255,
      fontStyle: 'bold'
    },
    styles: {
      fontSize: 9,
      cellPadding: 3
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245]
    },
    columnStyles: {
      2: { halign: 'right' }, // Gross
      3: { halign: 'right', textColor: [180, 51, 44] }, // Retention (Red)
      4: { halign: 'right', fontStyle: 'bold', textColor: [0, 111, 187] }, // Net (Blue)
      5: { halign: 'right', fontStyle: 'bold', textColor: [198, 166, 100] } // Cumulative (Gold)
    }
  });

  // Monte Carlo Section (if available)
  if (monteCarloResults && monteCarloResults.simulations.length > 0) {
    doc.addPage();

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(0, 0, 0);
    doc.text("Monte Carlo Risk Analysis", 14, 20);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Simulation Iterations: ${monteCarloResults.iterationCount.toLocaleString()}`, 14, 28);
    doc.text(`Variance: ${monteCarloResults.varianceSettings.contractValue} Contract Value, ${monteCarloResults.varianceSettings.duration} Duration`, 14, 34);

    // Monte Carlo Table
    const mcTableBody = monteCarloResults.simulations
      .filter((_, i) => i % 2 === 0 || i === monteCarloResults.simulations.length - 1) // Sample every 2nd month
      .map(row => [
        row.monthIndex,
        formatCurrency(row.p10, inputs.currency),
        formatCurrency(row.p50, inputs.currency),
        formatCurrency(row.p90, inputs.currency)
      ]);

    autoTable(doc, {
      startY: 42,
      head: [['Month', 'P10 (Low)', 'P50 (Median)', 'P90 (High)']],
      body: mcTableBody,
      theme: 'grid',
      headStyles: {
        fillColor: [198, 166, 100], // Gold color
        textColor: 255,
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 9,
        cellPadding: 3
      },
      columnStyles: {
        1: { halign: 'right', textColor: [34, 197, 94] }, // P10 Green
        2: { halign: 'right', fontStyle: 'bold', textColor: [198, 166, 100] }, // P50 Gold
        3: { halign: 'right', textColor: [239, 68, 68] } // P90 Red
      }
    });

    // Risk interpretation box
    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setDrawColor(200, 200, 200);
    doc.setFillColor(245, 245, 245);
    doc.rect(14, finalY, 182, 30, 'FD');

    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Risk Interpretation:", 18, finalY + 6);
    doc.setFont("helvetica", "normal");
    doc.text("P10 (Low): Best case scenario - 10% chance of lower cash requirements", 18, finalY + 12);
    doc.text("P50 (Median): Most likely outcome - 50% probability", 18, finalY + 18);
    doc.text("P90 (High): Worst case scenario - 90% chance actual cost will be below this", 18, finalY + 24);
  }

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for(let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} of ${pageCount} - Corevantis Commercial Intelligence`, 105, 290, { align: 'center' });
  }

  doc.save(`Corevantis_CashFlow_${inputs.projectName.replace(/\s+/g, '_')}.pdf`);
};

export const downloadExcel = (
  inputs: CashFlowInput,
  results: CashFlowResult,
  monteCarloResults?: MonteCarloResults
) => {
  // 1. Prepare Summary Data
  const summaryData = [
    ["COREVANTIS COMMERCIAL INTELLIGENCE"],
    ["Project Cash Flow Forecast"],
    [],
    ["Project Name", inputs.projectName],
    ["Contract Value", inputs.contractValue],
    ["Currency", inputs.currency],
    ["Start Date", inputs.startDate],
    ["Duration (Months)", inputs.durationMonths],
    ["Retention %", inputs.retentionPercent],
    ["Advance Payment %", inputs.advancePaymentPercent || 0],
    ["DLP (Months)", inputs.rectificationPeriodMonths],
    [],
    ["Total Gross", results.summary.totalGross],
    ["Peak Retention", results.summary.totalRetained],
    ["Total Advance", results.summary.totalAdvance]
  ];

  // 2. Prepare Schedule Data
  const hasAdvance = results.summary.totalAdvance > 0;
  
  const headers = [
    "Month No", 
    "Date", 
    "Gross Valuation", 
    "Retention Deducted",
    ...(hasAdvance ? ["Advance Payment", "Advance Recovery"] : []),
    "Retention Released", 
    "Net Payment", 
    "Cumulative Payment",
    "Status"
  ];

  const scheduleData = results.data.map(row => {
    const r: any[] = [
      row.monthIndex,
      row.monthLabel,
      row.grossValuation,
      row.retentionDeducted
    ];

    if (hasAdvance) {
        r.push(row.advancePayment);
        r.push(row.advanceRecovery);
    }

    r.push(row.retentionReleased);
    r.push(row.netPayment);
    r.push(row.cumulativeNet);
    r.push(row.isRectificationPeriod ? "DLP" : "Construction");
    
    return r;
  });

  // 3. Create Workbook
  const wb = XLSX.utils.book_new();

  // Create Worksheets
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  const wsSchedule = XLSX.utils.aoa_to_sheet([headers, ...scheduleData]);

  // Append Sheets
  XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");
  XLSX.utils.book_append_sheet(wb, wsSchedule, "Cash Flow Schedule");

  // Monte Carlo Sheet (if available)
  if (monteCarloResults && monteCarloResults.simulations.length > 0) {
    const mcData = [
      ["MONTE CARLO RISK ANALYSIS"],
      [],
      ["Iterations", monteCarloResults.iterationCount],
      ["Contract Value Variance", monteCarloResults.varianceSettings.contractValue],
      ["Duration Variance", monteCarloResults.varianceSettings.duration],
      [],
      ["Month", "P10 (Low)", "P50 (Median)", "P90 (High)"],
      ...monteCarloResults.simulations.map(row => [
        row.monthIndex,
        row.p10,
        row.p50,
        row.p90
      ]),
      [],
      ["Risk Interpretation:"],
      ["P10 (Low)", "Best case - 10% chance of lower cash requirements"],
      ["P50 (Median)", "Most likely outcome - 50% probability"],
      ["P90 (High)", "Worst case - 90% chance actual cost will be below this"]
    ];

    const wsMonteCarlo = XLSX.utils.aoa_to_sheet(mcData);
    XLSX.utils.book_append_sheet(wb, wsMonteCarlo, "Monte Carlo Analysis");
  }

  // 4. Download
  XLSX.writeFile(wb, `Corevantis_CashFlow_${inputs.projectName.replace(/\s+/g, '_')}.xlsx`);
};
