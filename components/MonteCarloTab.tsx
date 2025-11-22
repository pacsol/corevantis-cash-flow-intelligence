
import React, { useState } from 'react';
import { CashFlowInput, SimulationResult, MonteCarloResults } from '../types';
import { runMonteCarloSimulation } from '../services/simulationService';
import { formatCurrency } from '../services/cashflowEngine';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { PlayCircle, TrendingUp, AlertTriangle } from 'lucide-react';

interface MonteCarloTabProps {
  inputs: CashFlowInput;
  onResultsChange?: (results: MonteCarloResults | null) => void;
}

export const MonteCarloTab: React.FC<MonteCarloTabProps> = ({ inputs, onResultsChange }) => {
  const [simResults, setSimResults] = useState<SimulationResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [iterationCount, setIterationCount] = useState(5000);

  const handleRun = async () => {
    setIsRunning(true);
    setProgress(0);

    try {
      const results = await runMonteCarloSimulation(inputs, iterationCount, (p) => setProgress(p));
      setSimResults(results);

      // Save results to parent component
      if (onResultsChange) {
        onResultsChange({
          simulations: results,
          iterationCount,
          varianceSettings: {
            contractValue: '±10%',
            duration: '±15%'
          }
        });
      }
    } catch (error) {
      console.error("Simulation failed", error);
    } finally {
      setIsRunning(false);
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#282A30] p-3 border border-[#4B5563] text-[#E5E6EA] rounded shadow-xl">
          <p className="font-bold mb-2">Month {label}</p>
          <p className="text-[#ef4444] text-sm">P90 (High): {formatCurrency(payload[2].value, inputs.currency)}</p>
          <p className="text-[#C6A664] text-sm">P50 (Median): {formatCurrency(payload[1].value, inputs.currency)}</p>
          <p className="text-[#22c55e] text-sm">P10 (Low): {formatCurrency(payload[0].value, inputs.currency)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6 border-b border-[#282A30] pb-4">
        <div>
            <h3 className="text-[#E5E6EA] text-lg font-medium flex items-center gap-2">
                <TrendingUp className="text-[#C6A664]" size={20} />
                Monte Carlo Simulation
            </h3>
            <p className="text-gray-400 text-xs mt-1">
                Probabilistic analysis of cash flow risk envelope (Contract Value ±10%, Duration ±15%)
            </p>
        </div>
        <div className="flex items-center gap-3">
            <select 
                value={iterationCount}
                onChange={(e) => setIterationCount(Number(e.target.value))}
                disabled={isRunning}
                className="bg-[#1A1C23] border border-gray-700 text-[#E5E6EA] rounded px-3 py-2 text-sm focus:border-[#C6A664]"
            >
                <option value="5000">5,000 Iterations</option>
                <option value="10000">10,000 Iterations</option>
                <option value="50000">50,000 Iterations</option>
            </select>
            
            <button
                onClick={handleRun}
                disabled={isRunning}
                className={`flex items-center gap-2 px-4 py-2 rounded font-medium transition-all text-sm ${
                    isRunning 
                    ? 'bg-gray-700 cursor-not-allowed text-gray-400' 
                    : 'bg-[#C6A664] hover:bg-[#b09050] text-[#0D0E12]'
                }`}
            >
                {isRunning ? (
                    <span className="flex items-center gap-2">Running {progress}%...</span>
                ) : (
                    <>
                        <PlayCircle size={16} />
                        Run Simulation
                    </>
                )}
            </button>
        </div>
      </div>

      {simResults.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-500 border border-dashed border-[#282A30] rounded-lg">
            <AlertTriangle size={40} className="mb-4 opacity-50" />
            <p>No simulation data available.</p>
            <p className="text-sm mt-2">Select iterations and click "Run Simulation" to generate risk envelope.</p>
        </div>
      ) : (
        <div className="flex-1 min-h-[400px]">
             <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={simResults} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorEnvelope" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#C6A664" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#C6A664" stopOpacity={0.05}/>
                        </linearGradient>
                    </defs>
                    <XAxis dataKey="monthIndex" stroke="#6B7280" tick={{fill: '#9CA3AF', fontSize: 12}} />
                    <YAxis 
                        stroke="#6B7280" 
                        tick={{fill: '#9CA3AF', fontSize: 12}}
                        tickFormatter={(val) => formatCurrency(val, inputs.currency).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,').split('.')[0]}
                    />
                    <CartesianGrid strokeDasharray="3 3" stroke="#282A30" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    
                    <Area 
                        type="monotone" 
                        dataKey="p90" 
                        name="P90 (High Risk)" 
                        stroke="#ef4444" 
                        fill="url(#colorEnvelope)" 
                        strokeWidth={1}
                    />
                     <Area 
                        type="monotone" 
                        dataKey="p50" 
                        name="P50 (Likely)" 
                        stroke="#C6A664" 
                        fill="transparent" 
                        strokeWidth={2} 
                    />
                    <Area 
                        type="monotone" 
                        dataKey="p10" 
                        name="P10 (Low Risk)" 
                        stroke="#22c55e" 
                        fill="#0D0E12" 
                        strokeWidth={1}
                        fillOpacity={0.6}
                    />
                </AreaChart>
             </ResponsiveContainer>
             <div className="mt-4 grid grid-cols-3 gap-4">
                <div className="bg-[#1A1C23] p-3 rounded border border-[#22c55e]/20">
                    <p className="text-[#22c55e] text-xs font-bold uppercase">P10 Scenario</p>
                    <p className="text-gray-400 text-xs mt-1">Best case duration & cost efficiency</p>
                </div>
                <div className="bg-[#1A1C23] p-3 rounded border border-[#C6A664]/20">
                    <p className="text-[#C6A664] text-xs font-bold uppercase">P50 Median</p>
                    <p className="text-gray-400 text-xs mt-1">Most likely outcome</p>
                </div>
                <div className="bg-[#1A1C23] p-3 rounded border border-[#ef4444]/20">
                    <p className="text-[#ef4444] text-xs font-bold uppercase">P90 Scenario</p>
                    <p className="text-gray-400 text-xs mt-1">Worst case / High contingency required</p>
                </div>
             </div>
        </div>
      )}
    </div>
  );
};
