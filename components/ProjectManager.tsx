import React, { useState, useEffect } from 'react';
import { Save, FolderOpen, Trash2, Download, Cloud, AlertCircle, CheckCircle, Upload, ArrowLeft } from 'lucide-react';
import {
  getAllProjects,
  saveProject,
  deleteProject,
  exportProjectToJSON,
  importProjectFromJSON,
  SavedProject
} from '../services/projectService';
import { CashFlowInput, CashFlowResult, MonteCarloResults } from '../types';
import { formatCurrency } from '../services/cashflowEngine';

interface ProjectManagerProps {
  currentInputs: CashFlowInput;
  currentResults: CashFlowResult | null;
  currentMonteCarloResults: MonteCarloResults | null;
  onLoadProject: (inputs: CashFlowInput, results: CashFlowResult, monteCarloResults?: MonteCarloResults) => void;
  onUploadToGoogleDrive: (project: SavedProject) => Promise<void>;
  onBackToForecast: () => void;
}

export const ProjectManager: React.FC<ProjectManagerProps> = ({
  currentInputs,
  currentResults,
  currentMonteCarloResults,
  onLoadProject,
  onUploadToGoogleDrive,
  onBackToForecast
}) => {
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [selectedProject, setSelectedProject] = useState<string | null>(null);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = () => {
    const allProjects = getAllProjects();
    setProjects(allProjects);
  };

  const handleSaveCurrentProject = () => {
    if (!currentResults) {
      alert('No project to save. Please generate a forecast first.');
      return;
    }

    try {
      setSaveStatus('saving');
      saveProject(currentInputs, currentResults, currentMonteCarloResults || undefined);
      setSaveStatus('saved');
      loadProjects();
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handleLoadProject = (project: SavedProject) => {
    onLoadProject(project.inputs, project.results, project.monteCarloResults);
    setSelectedProject(project.id);
  };

  const handleDeleteProject = (id: string) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      const success = deleteProject(id);
      if (success) {
        loadProjects();
        if (selectedProject === id) {
          setSelectedProject(null);
        }
      }
    }
  };

  const handleDownloadProject = (project: SavedProject) => {
    const blob = exportProjectToJSON(project);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${project.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportProject = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const project = importProjectFromJSON(content);

        // Save the imported project
        saveProject(project.inputs, project.results, project.monteCarloResults);
        loadProjects();
        alert('Project imported successfully!');
      } catch (error) {
        alert('Failed to import project. Please check the file format.');
      }
    };
    reader.readAsText(file);

    // Reset input
    event.target.value = '';
  };

  const handleUploadToGoogleDrive = async (project: SavedProject) => {
    try {
      await onUploadToGoogleDrive(project);
      alert('Project uploaded to Google Drive successfully!');
    } catch (error) {
      alert('Failed to upload to Google Drive. Please try again.');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-full flex flex-col overflow-y-auto">
      <div className="max-w-6xl mx-auto w-full">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-2xl font-bold text-[#E5E6EA] flex items-center gap-3">
              <FolderOpen size={28} className="text-[#C6A664]" />
              Project Manager
            </h2>
            <button
              onClick={onBackToForecast}
              className="flex items-center gap-2 px-4 py-2 bg-[#282A30] hover:bg-[#32353C] border border-gray-700 text-[#E5E6EA] rounded text-sm transition-colors"
            >
              <ArrowLeft size={16} />
              Back to Forecast
            </button>
          </div>
          <p className="text-gray-400 text-sm">
            Save, load, and manage your cash flow forecasts
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 mb-6 flex-wrap">
          <button
            onClick={handleSaveCurrentProject}
            disabled={!currentResults || saveStatus === 'saving'}
            className={`flex items-center gap-2 px-4 py-2 rounded font-medium transition-all ${
              saveStatus === 'saved'
                ? 'bg-green-600 text-white'
                : saveStatus === 'error'
                ? 'bg-red-600 text-white'
                : 'bg-[#C6A664] hover:bg-[#b09050] text-[#0D0E12] disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            {saveStatus === 'saved' ? (
              <>
                <CheckCircle size={16} />
                Saved!
              </>
            ) : saveStatus === 'error' ? (
              <>
                <AlertCircle size={16} />
                Error
              </>
            ) : (
              <>
                <Save size={16} />
                {saveStatus === 'saving' ? 'Saving...' : 'Save Current Project'}
              </>
            )}
          </button>

          <label className="flex items-center gap-2 px-4 py-2 bg-[#282A30] hover:bg-[#32353C] border border-gray-700 text-[#E5E6EA] rounded cursor-pointer transition-colors">
            <Upload size={16} />
            Import Project
            <input
              type="file"
              accept=".json"
              onChange={handleImportProject}
              className="hidden"
            />
          </label>

          <div className="text-xs text-gray-500 ml-auto">
            {projects.length} saved project{projects.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Projects List */}
        <div className="space-y-3 pb-4">
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <FolderOpen size={48} className="mb-3 opacity-50" />
              <p>No saved projects yet</p>
              <p className="text-sm">Save your current forecast to get started</p>
            </div>
          ) : (
            projects.map((project) => (
              <div
                key={project.id}
                className={`bg-[#1A1C23] rounded-lg border p-4 transition-all ${
                  selectedProject === project.id
                    ? 'border-[#C6A664] shadow-lg'
                    : 'border-gray-700 hover:border-gray-600'
                }`}
              >
                {/* Project Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-[#E5E6EA] mb-1">
                      {project.name}
                    </h3>
                    <div className="text-xs text-gray-400 space-y-1">
                      <div>Saved: {formatDate(project.savedAt)}</div>
                      {project.updatedAt !== project.savedAt && (
                        <div>Updated: {formatDate(project.updatedAt)}</div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Project Details */}
                <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                  <div className="text-gray-400">
                    Value: <span className="text-[#E5E6EA] font-medium">
                      {formatCurrency(project.inputs.contractValue, project.inputs.currency)}
                    </span>
                  </div>
                  <div className="text-gray-400">
                    Duration: <span className="text-[#E5E6EA] font-medium">
                      {project.inputs.durationMonths} months
                    </span>
                  </div>
                  <div className="text-gray-400">
                    Model: <span className="text-[#E5E6EA] font-medium">
                      {project.inputs.calculationMethod || 'DHSS'}
                    </span>
                  </div>
                  <div className="text-gray-400">
                    Currency: <span className="text-[#E5E6EA] font-medium">
                      {project.inputs.currency}
                    </span>
                  </div>
                </div>

                {project.monteCarloResults && (
                  <div className="mb-3 px-2 py-1 bg-[#282A30] rounded text-xs text-[#C6A664]">
                    ✓ Monte Carlo Analysis ({project.monteCarloResults.iterationCount.toLocaleString()} iterations)
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleLoadProject(project)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[#006FBB] hover:bg-[#005a99] text-white rounded text-sm transition-colors"
                  >
                    <FolderOpen size={14} />
                    Load
                  </button>
                  <button
                    onClick={() => handleDownloadProject(project)}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-[#282A30] hover:bg-[#32353C] border border-gray-700 text-[#E5E6EA] rounded text-sm transition-colors"
                    title="Download to computer"
                  >
                    <Download size={14} />
                  </button>
                  <button
                    onClick={() => handleUploadToGoogleDrive(project)}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-[#282A30] hover:bg-[#32353C] border border-gray-700 text-[#E5E6EA] rounded text-sm transition-colors"
                    title="Upload to Google Drive"
                  >
                    <Cloud size={14} />
                  </button>
                  <button
                    onClick={() => handleDeleteProject(project.id)}
                    className="flex items-center justify-center gap-2 px-3 py-2 bg-red-900/20 hover:bg-red-900/30 border border-red-500/50 text-red-400 rounded text-sm transition-colors"
                    title="Delete project"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
