import * as XLSX from 'xlsx';

/**
 * Generates a downloadable Excel template for manual cash flow data entry
 * Template includes all necessary columns with sample data and instructions
 */
export const downloadCashFlowTemplate = () => {
  // Create sample data with instructions
  const templateData = [
    {
      'Month': 1,
      'Label': 'Jan 2025',
      'Gross Valuation': 50000,
      'Retention Deducted': 1500,
      'Advance Payment': 0,
      'Advance Recovery': 0,
      'Retention Released': 0,
      'Net Payment': 48500,
      'Cumulative Net': 48500
    },
    {
      'Month': 2,
      'Label': 'Feb 2025',
      'Gross Valuation': 75000,
      'Retention Deducted': 2250,
      'Advance Payment': 0,
      'Advance Recovery': 0,
      'Retention Released': 0,
      'Net Payment': 72750,
      'Cumulative Net': 121250
    },
    {
      'Month': 3,
      'Label': 'Mar 2025',
      'Gross Valuation': 100000,
      'Retention Deducted': 3000,
      'Advance Payment': 0,
      'Advance Recovery': 0,
      'Retention Released': 0,
      'Net Payment': 97000,
      'Cumulative Net': 218250
    }
  ];

  // Create instructions sheet
  const instructions = [
    ['Cash Flow Data Import Template'],
    [''],
    ['INSTRUCTIONS:'],
    ['1. Fill in your monthly cash flow data in the "Cash Flow Data" sheet'],
    ['2. Keep all column headers exactly as shown'],
    ['3. Month: Sequential month number (1, 2, 3, ...)'],
    ['4. Label: Month name and year (e.g., "Jan 2025", "Feb 2025")'],
    ['5. Gross Valuation: Total work value for the month'],
    ['6. Retention Deducted: Amount held back as retention'],
    ['7. Advance Payment: Any advance received (usually month 1 only)'],
    ['8. Advance Recovery: Deduction to recover advance payment'],
    ['9. Retention Released: Retention released this month'],
    ['10. Net Payment: Actual cash received (Gross - Retention + Release)'],
    ['11. Cumulative Net: Running total of net payments'],
    [''],
    ['NOTES:'],
    ['- Delete the sample rows and add your own data'],
    ['- Ensure all numeric columns contain numbers (not text)'],
    ['- Save as Excel (.xlsx) or CSV (.csv) format'],
    ['- Upload using the "Import Cash Flow Data" section in the app']
  ];

  // Create workbook
  const workbook = XLSX.utils.book_new();

  // Add instructions sheet
  const instructionsSheet = XLSX.utils.aoa_to_sheet(instructions);
  XLSX.utils.book_append_sheet(workbook, instructionsSheet, 'Instructions');

  // Add data sheet
  const dataSheet = XLSX.utils.json_to_sheet(templateData);
  XLSX.utils.book_append_sheet(workbook, dataSheet, 'Cash Flow Data');

  // Generate file
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

  // Trigger download
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Cash_Flow_Template_${new Date().toISOString().split('T')[0]}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Parses uploaded Excel/CSV file containing manual cash flow data
 */
export const parseManualCashFlowData = (file: File): Promise<any[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        // Try to find the data sheet (either "Cash Flow Data" or first sheet)
        let sheetName = workbook.SheetNames.includes('Cash Flow Data')
          ? 'Cash Flow Data'
          : workbook.SheetNames[0];

        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        if (jsonData.length === 0) {
          reject(new Error('No data found in the uploaded file'));
          return;
        }

        resolve(jsonData);
      } catch (error) {
        reject(new Error('Failed to parse file. Please ensure it\'s a valid Excel or CSV file.'));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsArrayBuffer(file);
  });
};

/**
 * Validates and converts parsed data to MonthlyData format
 */
export const validateAndConvertManualData = (rawData: any[]): any => {
  const requiredColumns = ['Month', 'Label', 'Gross Valuation', 'Net Payment', 'Cumulative Net'];

  // Check if all required columns exist
  const firstRow = rawData[0];
  const missingColumns = requiredColumns.filter(col => !(col in firstRow));

  if (missingColumns.length > 0) {
    throw new Error(`Missing required columns: ${missingColumns.join(', ')}`);
  }

  // Convert to MonthlyData format
  const monthlyData = rawData.map((row, index) => ({
    monthIndex: Number(row['Month']) || index + 1,
    monthLabel: String(row['Label'] || `Month ${index + 1}`),
    grossValuation: Number(row['Gross Valuation']) || 0,
    cumulativeGross: 0, // Will be calculated
    retentionDeducted: Number(row['Retention Deducted']) || 0,
    retentionReleased: Number(row['Retention Released']) || 0,
    advancePayment: Number(row['Advance Payment']) || 0,
    advanceRecovery: Number(row['Advance Recovery']) || 0,
    netPayment: Number(row['Net Payment']) || 0,
    cumulativeNet: Number(row['Cumulative Net']) || 0,
    isRectificationPeriod: false
  }));

  // Calculate cumulative gross values
  let cumulativeGross = 0;
  monthlyData.forEach(month => {
    cumulativeGross += month.grossValuation;
    month.cumulativeGross = cumulativeGross;
  });

  // Calculate summary
  const totalGross = monthlyData.reduce((sum, m) => sum + m.grossValuation, 0);
  const totalRetained = monthlyData.reduce((sum, m) => sum + m.retentionDeducted, 0);
  const totalAdvance = monthlyData.reduce((sum, m) => sum + m.advancePayment, 0);
  const finalMonth = monthlyData[monthlyData.length - 1];

  return {
    data: monthlyData,
    summary: {
      totalGross,
      totalRetained,
      finalAccountMonth: finalMonth?.monthLabel || '',
      totalAdvance
    },
    isManualData: true // Flag to indicate this is manually entered data
  };
};
