
import React, { useState, useEffect, useRef } from 'react';
import { InputSection } from './components/InputSection';
import { ChartSection } from './components/ChartSection';
import { TableSection } from './components/TableSection';
import { AiAssistant } from './components/AiAssistant';
import { MonteCarloTab } from './components/MonteCarloTab';
import { FileUploadSection } from './components/FileUploadSection';
import { ManualDataImport } from './components/ManualDataImport';
import { GoogleDriveButton } from './components/GoogleDriveButton';
import { SettingsTab } from './components/SettingsTab';
import { ProjectManager } from './components/ProjectManager';
import { Button } from './components/Button';
import { CashFlowInput, CashFlowResult, TabView, MonteCarloResults } from './types';
import { P6CostLoadedSchedule } from './types/p6Types';
import { SavedProject, exportProjectToJSON } from './services/projectService';
import { calculateCashFlow } from './services/cashflowEngine';
import { downloadPDF, downloadExcel } from './services/exportService';
import { parseXERFile } from './services/xerParser';
import { mapP6ToCashFlowInput } from './services/p6Mapper';
import { LayoutDashboard, Table as TableIcon, Sparkles, TrendingUp, FileDown, FileText, FileSpreadsheet, ChevronDown, Settings, FolderOpen, BookOpen, HelpCircle } from 'lucide-react';

// External Links
const BLOG_URL = 'https://corevantisci.com/blog';
const SUPPORT_URL = 'https://corevantisci.com/support';

const DEFAULT_INPUTS: CashFlowInput = {
  id: 'default-1',
  projectName: 'Corevantis HQ Development',
  currency: 'GBP',
  contractValue: 1500000,
  startDate: new Date().toISOString().split('T')[0],
  durationMonths: 12,
  retentionPercent: 3.0,
  advancePaymentPercent: 0,
  rectificationPeriodMonths: 12,
  cParameter: 0, // Standard symmetrical DHSS
  kParameter: 10, // Standard smoothing
  calculationMethod: 'DHSS' // Default method
};

const App: React.FC = () => {
  const [inputs, setInputs] = useState<CashFlowInput>(DEFAULT_INPUTS);
  const [results, setResults] = useState<CashFlowResult | null>(null);
  const [activeTab, setActiveTab] = useState<TabView>(TabView.CHART);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [p6Schedule, setP6Schedule] = useState<P6CostLoadedSchedule | null>(null);
  const [monteCarloResults, setMonteCarloResults] = useState<MonteCarloResults | null>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  // Ensure Inputs always has an ID (handling legacy state if any)
  useEffect(() => {
    if (!inputs.id) {
        setInputs(prev => ({ ...prev, id: crypto.randomUUID() }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setIsExportOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Auto-calculate on load and on input changes
  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputs]);

  const handleGenerate = () => {
    const calculated = calculateCashFlow(inputs);
    setResults(calculated);
  };

  const handleExportPDF = () => {
    if (results) downloadPDF(inputs, results, monteCarloResults || undefined);
    setIsExportOpen(false);
  };

  const handleExportExcel = () => {
    if (results) downloadExcel(inputs, results, monteCarloResults || undefined);
    setIsExportOpen(false);
  };

  const handleP6Import = (cashFlowInput: CashFlowInput, schedule: P6CostLoadedSchedule) => {
    setInputs(cashFlowInput);
    setP6Schedule(schedule);
  };

  const handleGoogleDriveUpload = async () => {
    if (!results) return { fileName: '', content: new Blob(), mimeType: '' };

    // Create a JSON export of the current project
    const projectData = {
      inputs,
      results,
      monteCarloResults,
      exportDate: new Date().toISOString()
    };

    const content = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
    const fileName = `Corevantis_${inputs.projectName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;

    return {
      fileName,
      content,
      mimeType: 'application/json'
    };
  };

  const handleGoogleDriveFileSelect = (fileContent: string, fileName: string) => {
    try {
      if (fileName.endsWith('.xer')) {
        // Parse XER file
        const schedule = parseXERFile(fileContent);
        const cashFlowInput = mapP6ToCashFlowInput(
          schedule,
          inputs.currency,
          inputs.retentionPercent,
          inputs.advancePaymentPercent || 0,
          inputs.rectificationPeriodMonths
        );
        handleP6Import(cashFlowInput, schedule);
      } else if (fileName.endsWith('.json')) {
        // Load saved project
        const projectData = JSON.parse(fileContent);
        if (projectData.inputs) {
          setInputs(projectData.inputs);
        }
        if (projectData.results) {
          setResults(projectData.results);
        }
        if (projectData.monteCarloResults) {
          setMonteCarloResults(projectData.monteCarloResults);
        }
      }
    } catch (error) {
      console.error('Failed to load file:', error);
      alert('Failed to load file from Google Drive');
    }
  };

  const handleLoadProject = (
    projectInputs: CashFlowInput,
    projectResults: CashFlowResult,
    projectMonteCarloResults?: MonteCarloResults
  ) => {
    setInputs(projectInputs);
    setResults(projectResults);
    setMonteCarloResults(projectMonteCarloResults || null);
  };

  const handleUploadProjectToGoogleDrive = async (project: SavedProject) => {
    // This function will be called by ProjectManager to upload to Google Drive
    // We need to use the GoogleDriveButton's upload functionality
    // For now, we'll use a simplified approach
    throw new Error('Please use the Google Drive button in the header to upload projects');
  };

  const handleManualDataImport = (result: CashFlowResult) => {
    // When manual data is imported, set it as the current result
    // and switch to the chart tab to view it
    setResults(result);
    setActiveTab(TabView.CHART);
  };

  return (
    <div className="min-h-screen bg-[#0D0E12] text-[#E5E6EA] flex flex-col font-sans selection:bg-[#006FBB] selection:text-white">
      {/* Header */}
      <header className="h-16 border-b border-[#282A30] bg-[#0D0E12] flex items-center justify-between px-6 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#E5E6EA] flex items-center justify-center">
            <div className="w-5 h-5 border border-[#E5E6EA] rounded-full flex items-center justify-center">
               {/* Lines removed for cleaner look */}
            </div>
          </div>
          <span className="text-xl font-bold tracking-widest text-[#E5E6EA]">COREVANTIS</span>
          <span className="hidden md:inline ml-2 px-2 py-0.5 bg-[#282A30] rounded text-[10px] text-gray-400 font-medium tracking-wide border border-gray-700">COMMERCIAL INTELLIGENCE</span>
        </div>

        <div className="flex items-center gap-3">
            {/* Blog Link */}
            <a
              href={BLOG_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded bg-[#282A30] hover:bg-[#32353C] border border-gray-700 text-[#E5E6EA] text-xs font-medium transition-colors"
              title="Technical Blog & Resources"
            >
              <BookOpen size={16} className="text-[#C6A664]" />
              <span className="hidden lg:inline">Blog</span>
            </a>

            {/* Support Link */}
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-2 rounded bg-[#282A30] hover:bg-[#32353C] border border-gray-700 text-[#E5E6EA] text-xs font-medium transition-colors"
              title="Get Support"
            >
              <HelpCircle size={16} className="text-[#006FBB]" />
              <span className="hidden lg:inline">Support</span>
            </a>

            <GoogleDriveButton
              uploadFile={handleGoogleDriveUpload}
              onFileSelect={handleGoogleDriveFileSelect}
            />

            <div className="relative" ref={exportMenuRef}>
              <button
                  onClick={() => setIsExportOpen(!isExportOpen)}
                  disabled={!results}
                  className="flex items-center gap-2 px-4 py-2 rounded bg-[#282A30] hover:bg-[#32353C] border border-gray-700 text-[#E5E6EA] text-xs font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                  <FileDown size={16} className="text-[#C6A664]" />
                  <span>Export Report</span>
                  <ChevronDown size={14} className={`transition-transform ${isExportOpen ? 'rotate-180' : ''}`} />
              </button>

            {isExportOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[#282A30] border border-[#4B5563] rounded shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2">
                    <div className="p-1">
                        <button 
                            onClick={handleExportPDF}
                            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-[#006FBB] hover:text-white rounded transition-colors text-left"
                        >
                            <FileText size={16} />
                            Export as PDF
                        </button>
                        <button 
                            onClick={handleExportExcel}
                            className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-[#006FBB] hover:text-white rounded transition-colors text-left"
                        >
                            <FileSpreadsheet size={16} />
                            Export as Excel
                        </button>
                    </div>
                </div>
            )}
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-hidden flex flex-col md:flex-row gap-6">

        {/* Left Sidebar: Inputs */}
        <aside className="w-full md:w-80 flex-shrink-0 h-full overflow-y-auto space-y-6">
          <InputSection
            inputs={inputs}
            setInputs={setInputs}
            onGenerate={handleGenerate}
          />

          <FileUploadSection
            onImportSuccess={handleP6Import}
            currentCurrency={inputs.currency}
            currentRetention={inputs.retentionPercent}
            currentAdvancePayment={inputs.advancePaymentPercent || 0}
            currentRectificationPeriod={inputs.rectificationPeriodMonths}
          />

          <ManualDataImport
            onDataImported={handleManualDataImport}
          />
        </aside>

        {/* Right Content */}
        <div className="flex-1 flex flex-col bg-[#282A30] rounded-lg border border-gray-800 shadow-2xl overflow-hidden">
          
          {/* Tabs */}
          <div className="flex border-b border-[#0D0E12] bg-[#1A1C23]">
            <button
              onClick={() => setActiveTab(TabView.CHART)}
              className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                activeTab === TabView.CHART 
                  ? 'text-[#006FBB] border-b-2 border-[#006FBB] bg-[#282A30]' 
                  : 'text-gray-400 hover:text-white hover:bg-[#282A30]'
              }`}
            >
              <LayoutDashboard size={18} />
              <span className="hidden sm:inline">Forecast</span>
            </button>
            <button
              onClick={() => setActiveTab(TabView.TABLE)}
              className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                activeTab === TabView.TABLE 
                  ? 'text-[#006FBB] border-b-2 border-[#006FBB] bg-[#282A30]' 
                  : 'text-gray-400 hover:text-white hover:bg-[#282A30]'
              }`}
            >
              <TableIcon size={18} />
              <span className="hidden sm:inline">Schedule</span>
            </button>
            <button
              onClick={() => setActiveTab(TabView.MONTE_CARLO)}
              className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                activeTab === TabView.MONTE_CARLO 
                  ? 'text-[#006FBB] border-b-2 border-[#006FBB] bg-[#282A30]' 
                  : 'text-gray-400 hover:text-white hover:bg-[#282A30]'
              }`}
            >
              <TrendingUp size={18} />
              <span className="hidden sm:inline">Monte Carlo</span>
            </button>
            <button
              onClick={() => setActiveTab(TabView.AI_INSIGHTS)}
              className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                activeTab === TabView.AI_INSIGHTS
                  ? 'text-[#C6A664] border-b-2 border-[#C6A664] bg-[#282A30]'
                  : 'text-gray-400 hover:text-white hover:bg-[#282A30]'
              }`}
            >
              <Sparkles size={18} className={activeTab === TabView.AI_INSIGHTS ? "text-[#C6A664]" : ""} />
              <span className="hidden sm:inline">AI Insights</span>
            </button>
            <button
              onClick={() => setActiveTab(TabView.PROJECTS)}
              className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                activeTab === TabView.PROJECTS
                  ? 'text-[#006FBB] border-b-2 border-[#006FBB] bg-[#282A30]'
                  : 'text-gray-400 hover:text-white hover:bg-[#282A30]'
              }`}
            >
              <FolderOpen size={18} />
              <span className="hidden sm:inline">Projects</span>
            </button>
            <button
              onClick={() => setActiveTab(TabView.SETTINGS)}
              className={`flex-1 py-4 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
                activeTab === TabView.SETTINGS
                  ? 'text-[#006FBB] border-b-2 border-[#006FBB] bg-[#282A30]'
                  : 'text-gray-400 hover:text-white hover:bg-[#282A30]'
              }`}
            >
              <Settings size={18} />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 p-6 overflow-hidden relative">
            {activeTab === TabView.SETTINGS ? (
              <SettingsTab />
            ) : activeTab === TabView.PROJECTS ? (
              <ProjectManager
                currentInputs={inputs}
                currentResults={results}
                currentMonteCarloResults={monteCarloResults}
                onLoadProject={handleLoadProject}
                onUploadToGoogleDrive={handleUploadProjectToGoogleDrive}
                onBackToForecast={() => setActiveTab(TabView.CHART)}
              />
            ) : results ? (
              <>
                {activeTab === TabView.CHART && <ChartSection result={results} currency={inputs.currency} />}
                {activeTab === TabView.TABLE && <TableSection result={results} currency={inputs.currency} />}
                {activeTab === TabView.MONTE_CARLO && (
                  <MonteCarloTab
                    inputs={inputs}
                    onResultsChange={setMonteCarloResults}
                  />
                )}
                {activeTab === TabView.AI_INSIGHTS && <AiAssistant inputs={inputs} results={results} />}
              </>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                Generating forecast...
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
