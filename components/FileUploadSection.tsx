import React, { useState, useRef } from 'react';
import { Upload, FileText, AlertCircle, CheckCircle, X } from 'lucide-react';
import { parseXERFile } from '../services/xerParser';
import { mapP6ToCashFlowInput, getP6Summary } from '../services/p6Mapper';
import { CashFlowInput } from '../types';
import { P6CostLoadedSchedule } from '../types/p6Types';

interface FileUploadSectionProps {
  onImportSuccess: (inputs: CashFlowInput, schedule: P6CostLoadedSchedule) => void;
  currentCurrency: string;
  currentRetention: number;
  currentAdvancePayment: number;
  currentRectificationPeriod: number;
}

export const FileUploadSection: React.FC<FileUploadSectionProps> = ({
  onImportSuccess,
  currentCurrency,
  currentRetention,
  currentAdvancePayment,
  currentRectificationPeriod
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [schedulePreview, setSchedulePreview] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file extension
    if (!file.name.toLowerCase().endsWith('.xer')) {
      setError('Please select a valid .xer file');
      setSuccess(null);
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(null);
    setSchedulePreview(null);

    try {
      // Read file content
      const fileContent = await file.text();

      // Parse XER file
      const schedule = parseXERFile(fileContent);

      // Get summary for preview
      const summary = getP6Summary(schedule);
      setSchedulePreview(summary);

      // Map to CashFlowInput
      const cashFlowInput = mapP6ToCashFlowInput(
        schedule,
        currentCurrency,
        currentRetention,
        currentAdvancePayment,
        currentRectificationPeriod
      );

      // Trigger success callback
      onImportSuccess(cashFlowInput, schedule);

      setSuccess(`Successfully imported: ${schedule.projectName}`);
    } catch (err: any) {
      console.error('XER import error:', err);
      setError(err.message || 'Failed to parse XER file. Please check the file format.');
      setSchedulePreview(null);
    } finally {
      setIsUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const clearMessages = () => {
    setError(null);
    setSuccess(null);
    setSchedulePreview(null);
  };

  return (
    <div className="bg-[#282A30] p-6 rounded-lg border border-gray-800 shadow-2xl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-[#E5E6EA] text-lg font-semibold flex items-center gap-2">
          <FileText size={20} />
          Import from Primavera P6
        </h3>
      </div>

      <p className="text-gray-400 text-sm mb-4">
        Upload a cost-loaded Primavera P6 XER file to automatically populate project parameters.
      </p>

      {/* Upload Button */}
      <button
        onClick={triggerFileSelect}
        disabled={isUploading}
        className="w-full flex items-center justify-center gap-2 bg-[#006FBB] hover:bg-[#005A99] disabled:bg-gray-600 text-white py-3 px-4 rounded transition-colors font-medium"
      >
        <Upload size={18} />
        {isUploading ? 'Importing...' : 'Select XER File'}
      </button>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".xer"
        onChange={handleFileSelect}
        className="hidden"
      />

      {/* Error Message */}
      {error && (
        <div className="mt-4 p-3 bg-red-900/20 border border-red-500/50 rounded flex items-start gap-2">
          <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
          <button onClick={clearMessages} className="text-red-400 hover:text-red-300">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="mt-4 p-3 bg-green-900/20 border border-green-500/50 rounded flex items-start gap-2">
          <CheckCircle size={18} className="text-green-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-green-400 text-sm font-medium">{success}</p>
          </div>
          <button onClick={clearMessages} className="text-green-400 hover:text-green-300">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Schedule Preview */}
      {schedulePreview && (
        <div className="mt-4 p-4 bg-[#1A1C23] border border-gray-700 rounded">
          <h4 className="text-[#C6A664] text-xs uppercase font-semibold mb-3">Schedule Summary</h4>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-500">Activities:</span>
              <span className="text-[#E5E6EA] ml-2 font-medium">{schedulePreview.totalActivities}</span>
            </div>
            <div>
              <span className="text-gray-500">Duration:</span>
              <span className="text-[#E5E6EA] ml-2 font-medium">{schedulePreview.durationMonths} months</span>
            </div>
            <div>
              <span className="text-gray-500">Total Cost:</span>
              <span className="text-[#E5E6EA] ml-2 font-medium">
                {schedulePreview.totalPlannedCost.toLocaleString('en-GB', {
                  style: 'currency',
                  currency: currentCurrency,
                  minimumFractionDigits: 0
                })}
              </span>
            </div>
            <div>
              <span className="text-gray-500">Progress:</span>
              <span className="text-[#E5E6EA] ml-2 font-medium">
                {schedulePreview.overallProgress.toFixed(1)}%
              </span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-700">
            <div className="text-xs text-gray-400">
              <div className="flex justify-between">
                <span>Completed: {schedulePreview.completedActivities}</span>
                <span>In Progress: {schedulePreview.inProgressActivities}</span>
                <span>Not Started: {schedulePreview.notStartedActivities}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Note */}
      <div className="mt-4 p-3 bg-[#1A1C23] border border-gray-700 rounded">
        <p className="text-gray-400 text-xs">
          <strong className="text-gray-300">Note:</strong> The XER file should be exported from Primavera P6
          with cost-loaded activities. Project parameters (retention, advance payment, etc.) will use
          current settings from the form above.
        </p>
      </div>
    </div>
  );
};
