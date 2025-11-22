import React, { useState } from 'react';
import { Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { downloadCashFlowTemplate, parseManualCashFlowData, validateAndConvertManualData } from '../services/templateService';
import { CashFlowResult } from '../types';

interface ManualDataImportProps {
  onDataImported: (result: CashFlowResult) => void;
}

export const ManualDataImport: React.FC<ManualDataImportProps> = ({ onDataImported }) => {
  const [importStatus, setImportStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleDownloadTemplate = () => {
    downloadCashFlowTemplate();
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImportStatus('processing');
    setErrorMessage('');

    try {
      // Parse the uploaded file
      const rawData = await parseManualCashFlowData(file);

      // Validate and convert to CashFlowResult format
      const result = validateAndConvertManualData(rawData);

      // Pass the result to parent component
      onDataImported(result);

      setImportStatus('success');
      setTimeout(() => setImportStatus('idle'), 3000);
    } catch (error) {
      setImportStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Failed to import data');
      setTimeout(() => {
        setImportStatus('idle');
        setErrorMessage('');
      }, 5000);
    }

    // Reset input
    event.target.value = '';
  };

  return (
    <div className="bg-[#1A1C23] rounded-lg border border-gray-700 p-4">
      <div className="flex items-center gap-2 mb-3">
        <FileSpreadsheet size={20} className="text-[#C6A664]" />
        <h3 className="text-[#E5E6EA] font-semibold">Import Manual Cash Flow Data</h3>
      </div>

      <p className="text-xs text-gray-400 mb-4">
        Upload your own cash flow data from Excel or CSV files. Use the template to ensure correct formatting.
      </p>

      {/* Info Box */}
      <div className="bg-[#282A30] border border-gray-700 rounded p-3 mb-4 text-xs text-gray-300">
        <div className="flex items-start gap-2">
          <Info size={14} className="text-[#006FBB] mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold mb-1">How it works:</p>
            <ol className="list-decimal list-inside space-y-1 text-gray-400">
              <li>Download the Excel template</li>
              <li>Fill in your monthly cash flow data</li>
              <li>Upload the completed file</li>
              <li>Your data will replace the calculated forecast</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="space-y-2">
        {/* Download Template Button */}
        <button
          onClick={handleDownloadTemplate}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#006FBB] hover:bg-[#005a99] text-white rounded text-sm font-medium transition-colors"
        >
          <Download size={16} />
          Download Excel Template
        </button>

        {/* Upload Data Button */}
        <label
          className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded text-sm font-medium transition-colors cursor-pointer ${
            importStatus === 'success'
              ? 'bg-green-600 text-white'
              : importStatus === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-[#282A30] hover:bg-[#32353C] border border-gray-700 text-[#E5E6EA]'
          }`}
        >
          {importStatus === 'processing' ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Processing...
            </>
          ) : importStatus === 'success' ? (
            <>
              <CheckCircle size={16} />
              Data Imported!
            </>
          ) : importStatus === 'error' ? (
            <>
              <AlertCircle size={16} />
              Import Failed
            </>
          ) : (
            <>
              <Upload size={16} />
              Upload Cash Flow Data
            </>
          )}
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileUpload}
            className="hidden"
            disabled={importStatus === 'processing'}
          />
        </label>

        {/* Error Message */}
        {errorMessage && (
          <div className="flex items-start gap-2 p-2 bg-red-900/20 border border-red-500/50 rounded text-xs text-red-400">
            <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Supported Formats */}
      <div className="mt-3 pt-3 border-t border-gray-700">
        <p className="text-[10px] text-gray-500">
          Supported formats: Excel (.xlsx, .xls), CSV (.csv)
        </p>
      </div>
    </div>
  );
};
