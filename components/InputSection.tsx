
import React, { useState, useEffect } from 'react';
import { CashFlowInput } from '../types';
import { Save, FolderOpen, Trash2, Settings2, PlusCircle, Calculator } from 'lucide-react';

interface InputSectionProps {
  inputs: CashFlowInput;
  setInputs: React.Dispatch<React.SetStateAction<CashFlowInput>>;
  onGenerate: () => void;
}

const DEFAULT_PARAMS = {
  cParameter: 0,
  kParameter: 10
};

const GCC_CURRENCIES = ['SAR', 'AED', 'QAR', 'KWD', 'OMR', 'BHD'];

export const InputSection: React.FC<InputSectionProps> = ({ inputs, setInputs, onGenerate }) => {
  const [savedProjects, setSavedProjects] = useState<CashFlowInput[]>([]);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Load saved projects on mount
  useEffect(() => {
    const saved = localStorage.getItem('corevantis_projects');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
            setSavedProjects(parsed);
        }
      } catch (e) {
        console.error("Failed to load saved projects", e);
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setInputs(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value
    }));
  };

  const handleSave = () => {
    const existingIndex = savedProjects.findIndex(p => p.id === inputs.id);
    let newSaved;
    if (existingIndex >= 0) {
        // Update existing
        newSaved = [...savedProjects];
        newSaved[existingIndex] = inputs;
    } else {
        // Create new
        newSaved = [...savedProjects, inputs];
    }
    setSavedProjects(newSaved);
    localStorage.setItem('corevantis_projects', JSON.stringify(newSaved));
    
    const btn = document.getElementById('save-btn');
    if(btn) {
        const originalText = btn.innerText;
        btn.innerText = "Saved!";
        setTimeout(() => btn.innerText = originalText, 1000);
    }
  };

  const handleLoad = (project: CashFlowInput) => {
    setInputs({
      ...DEFAULT_PARAMS,
      calculationMethod: 'DHSS', // Default if missing in legacy data
      ...project
    });
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this saved project?")) {
        const newSaved = savedProjects.filter(p => p.id !== id);
        setSavedProjects(newSaved);
        localStorage.setItem('corevantis_projects', JSON.stringify(newSaved));
    }
  };

  const handleNewProject = () => {
      setInputs(prev => ({
          ...prev,
          id: crypto.randomUUID(),
          projectName: 'New Project',
          contractValue: 0,
          startDate: new Date().toISOString().split('T')[0],
          calculationMethod: 'DHSS'
      }));
  };

  const isGCC = GCC_CURRENCIES.includes(inputs.currency);

  return (
    <div className="bg-[#282A30] p-6 rounded-lg border border-gray-800 h-full flex flex-col shadow-2xl">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-[#E5E6EA] text-xl font-semibold flex items-center gap-2">
            <span className="w-1 h-6 bg-[#006FBB] rounded-full"></span>
            Project Parameters
        </h2>
        <button 
            onClick={handleNewProject}
            className="text-xs flex items-center gap-1 text-gray-400 hover:text-[#006FBB] transition-colors"
            title="Start New Project"
        >
            <PlusCircle size={14} />
            New
        </button>
      </div>

      <div className="space-y-5 flex-1 overflow-y-auto pr-2 custom-scrollbar">
        {/* Project Name */}
        <div>
          <label className="block text-gray-400 text-sm mb-1.5 uppercase tracking-wide">Project Name</label>
          <input
            type="text"
            name="projectName"
            value={inputs.projectName}
            onChange={handleChange}
            className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#006FBB] focus:outline-none transition-colors"
          />
        </div>

        {/* Calculation Method Selector */}
        <div className="bg-[#1A1C23] p-3 rounded border border-gray-700">
            <label className="block text-[#C6A664] text-xs mb-1.5 uppercase tracking-wide font-semibold flex items-center gap-2">
                <Calculator size={12} />
                Forecasting Model
            </label>
            <select
                name="calculationMethod"
                value={inputs.calculationMethod || 'DHSS'}
                onChange={handleChange}
                className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#C6A664] focus:outline-none transition-colors"
            >
                <option value="DHSS">DHSS (Hudson)</option>
                <option value="BROMILOW">Bromilow (Polynomial)</option>
                <option value="KENLEY">Kenley (Logistic/Logit)</option>
                <option value="KAKA_PRICE">Kaka & Price (Risk-Adjusted)</option>
            </select>
            <p className="text-gray-500 text-[10px] mt-1">
                {inputs.calculationMethod === 'BROMILOW'
                    ? "Standard cubic polynomial curve (y = 3x² - 2x³)."
                    : inputs.calculationMethod === 'KENLEY'
                    ? "Logistic S-curve model with α and β parameters (median fit: 2.5%)."
                    : inputs.calculationMethod === 'KAKA_PRICE'
                    ? "Risk-adjusted polynomial model with stochastic elements."
                    : "Industry-standard DHSS formula with adjustable C & K parameters."}
            </p>
        </div>

        {/* Currency & Value */}
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-1">
             <label className="block text-gray-400 text-sm mb-1.5 uppercase tracking-wide">Currency</label>
             <select 
                name="currency" 
                value={inputs.currency} 
                onChange={handleChange}
                className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#006FBB] focus:outline-none transition-colors"
             >
                <optgroup label="Major">
                  <option value="GBP">£ GBP</option>
                  <option value="USD">$ USD</option>
                  <option value="EUR">€ EUR</option>
                  <option value="NZD">$ NZD</option>
                  <option value="AUD">A$ AUD</option>
                  <option value="CAD">C$ CAD</option>
                </optgroup>
                <optgroup label="GCC / Middle East">
                  <option value="SAR">SAR (Saudi)</option>
                  <option value="AED">AED (UAE)</option>
                  <option value="QAR">QAR (Qatar)</option>
                  <option value="KWD">KWD (Kuwait)</option>
                  <option value="OMR">OMR (Oman)</option>
                  <option value="BHD">BHD (Bahrain)</option>
                </optgroup>
             </select>
          </div>
          <div className="col-span-2">
            <label className="block text-gray-400 text-sm mb-1.5 uppercase tracking-wide">Contract Value</label>
            <input
              type="number"
              name="contractValue"
              value={inputs.contractValue}
              onChange={handleChange}
              className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#006FBB] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Start Date */}
        <div>
          <label className="block text-gray-400 text-sm mb-1.5 uppercase tracking-wide">Start Date</label>
          <input
            type="date"
            name="startDate"
            value={inputs.startDate}
            onChange={handleChange}
            className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#006FBB] focus:outline-none transition-colors"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Duration */}
          <div>
            <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide">Duration (Months)</label>
            <input
              type="number"
              name="durationMonths"
              value={inputs.durationMonths}
              onChange={handleChange}
              className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#006FBB] focus:outline-none transition-colors"
            />
          </div>
           {/* Retention */}
           <div>
            <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide">Retention (%)</label>
            <input
              type="number"
              name="retentionPercent"
              value={inputs.retentionPercent}
              onChange={handleChange}
              step="0.1"
              className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#006FBB] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Advance Payment - GCC Conditional */}
        {isGCC && (
          <div className="bg-[#1A1C23] p-3 rounded border border-[#C6A664]/30 animate-in fade-in">
            <label className="block text-[#C6A664] text-xs mb-1.5 uppercase tracking-wide font-semibold">
                Advance Payment (%)
            </label>
            <input
              type="number"
              name="advancePaymentPercent"
              value={inputs.advancePaymentPercent ?? 0}
              onChange={handleChange}
              step="1"
              max="50"
              className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#C6A664] focus:outline-none transition-colors"
            />
            <p className="text-gray-500 text-[10px] mt-1">Recovered pro-rata over duration</p>
          </div>
        )}

        {/* Rectification Period */}
        <div>
          <label className="block text-gray-400 text-sm mb-1.5 uppercase tracking-wide">Rectification Period (Months)</label>
          <input
            type="number"
            name="rectificationPeriodMonths"
            value={inputs.rectificationPeriodMonths}
            onChange={handleChange}
            className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#006FBB] focus:outline-none transition-colors"
          />
          <p className="text-gray-500 text-xs mt-1">Defects Liability Period (DLP)</p>
        </div>

        {/* Advanced DHSS Settings - Only visible if DHSS is selected */}
        {inputs.calculationMethod === 'DHSS' && (
            <div className="pt-2 border-t border-gray-700">
            <button
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-[#C6A664] text-xs uppercase font-semibold tracking-wide hover:text-white transition-colors mb-3"
            >
                <Settings2 size={14} />
                DHSS Parameters (Advanced)
            </button>

            {showAdvanced && (
                <div className="grid grid-cols-2 gap-4 bg-[#1A1C23] p-3 rounded border border-gray-700 animate-in fade-in slide-in-from-top-2">
                <div>
                    <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide" title="Parameter C controls curve skew (-1 to 1)">Parameter C</label>
                    <input
                    type="number"
                    name="cParameter"
                    value={inputs.cParameter ?? 0}
                    onChange={handleChange}
                    step="0.1"
                    min="-1"
                    max="1"
                    className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-2 text-sm focus:border-[#C6A664] focus:outline-none"
                    />
                </div>
                <div>
                    <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide" title="Parameter K controls steepness">Parameter K</label>
                    <input
                    type="number"
                    name="kParameter"
                    value={inputs.kParameter ?? 10}
                    onChange={handleChange}
                    step="1"
                    className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-2 text-sm focus:border-[#C6A664] focus:outline-none"
                    />
                </div>
                </div>
            )}
            </div>
        )}

        {/* Kenley Logistic Model Parameters */}
        {inputs.calculationMethod === 'KENLEY' && (
            <div className="pt-2 border-t border-gray-700">
                <div className="flex items-center gap-2 text-[#C6A664] text-xs uppercase font-semibold tracking-wide mb-3">
                    <Settings2 size={14} />
                    Kenley Logit Parameters
                </div>
                <div className="grid grid-cols-2 gap-4 bg-[#1A1C23] p-3 rounded border border-gray-700">
                    <div>
                        <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide" title="Alpha - Position parameter (typical: 0)">Alpha (α)</label>
                        <input
                        type="number"
                        name="kenleyAlpha"
                        value={inputs.kenleyAlpha ?? 0}
                        onChange={handleChange}
                        step="0.1"
                        className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-2 text-sm focus:border-[#C6A664] focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide" title="Beta - Steepness parameter (typical: 1.6)">Beta (β)</label>
                        <input
                        type="number"
                        name="kenleyBeta"
                        value={inputs.kenleyBeta ?? 1.6}
                        onChange={handleChange}
                        step="0.1"
                        className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-2 text-sm focus:border-[#C6A664] focus:outline-none"
                        />
                    </div>
                </div>
                <p className="text-gray-500 text-[10px] mt-2">
                    α controls the position, β controls the steepness. Default values (α=0, β=1.6) produce a standard logistic S-curve.
                </p>
            </div>
        )}

        {/* Kaka & Price Model Parameters */}
        {inputs.calculationMethod === 'KAKA_PRICE' && (
            <div className="pt-2 border-t border-gray-700">
                <div className="flex items-center gap-2 text-[#C6A664] text-xs uppercase font-semibold tracking-wide mb-3">
                    <Settings2 size={14} />
                    Kaka & Price Risk Parameters
                </div>
                <div className="bg-[#1A1C23] p-3 rounded border border-gray-700">
                    <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide" title="Risk factor affects curve variation (0=conservative, 1=aggressive)">Risk Factor</label>
                    <input
                    type="number"
                    name="kakaRiskFactor"
                    value={inputs.kakaRiskFactor ?? 0.5}
                    onChange={handleChange}
                    step="0.1"
                    min="0"
                    max="1"
                    className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-2 text-sm focus:border-[#C6A664] focus:outline-none"
                    />
                    <p className="text-gray-500 text-[10px] mt-2">
                        Risk factor (0-1): 0.5 = balanced, &lt;0.5 = conservative (slower early spend), &gt;0.5 = aggressive (faster early spend).
                    </p>
                </div>
            </div>
        )}

        {/* Actions */}
        <div className="pt-4 border-t border-gray-700">
            <button 
                id="save-btn"
                onClick={handleSave}
                className="w-full flex items-center justify-center gap-2 bg-[#0D0E12] border border-[#006FBB] text-[#006FBB] hover:bg-[#006FBB] hover:text-white py-2 rounded transition-all font-medium text-sm"
            >
                <Save size={16} />
                Save Project
            </button>
        </div>

        {/* Saved Projects List */}
        {savedProjects.length > 0 && (
            <div className="pt-4 border-t border-gray-700">
                <h3 className="text-gray-400 text-xs uppercase mb-3 font-semibold tracking-wide flex items-center gap-2">
                    <FolderOpen size={12} />
                    Saved Projects
                </h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                    {savedProjects.map(p => (
                        <div 
                            key={p.id} 
                            onClick={() => handleLoad(p)}
                            className={`group flex items-center justify-between p-2 rounded cursor-pointer transition-all border ${
                                inputs.id === p.id 
                                ? 'bg-[#1A1C23] border-[#006FBB]' 
                                : 'bg-[#1A1C23] border-transparent hover:border-gray-600'
                            }`}
                        >
                            <span className={`text-sm truncate flex-1 ${inputs.id === p.id ? 'text-[#006FBB] font-medium' : 'text-gray-300'}`}>
                                {p.projectName}
                            </span>
                            <button 
                                onClick={(e) => handleDelete(p.id, e)}
                                className="text-gray-600 hover:text-[#B4332C] p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Delete Project"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
