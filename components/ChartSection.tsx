
import React from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { CashFlowResult } from '../types';
import { formatCurrency } from '../services/cashflowEngine';

interface ChartSectionProps {
  result: CashFlowResult;
  currency: string;
}

export const ChartSection: React.FC<ChartSectionProps> = ({ result, currency }) => {
  const constructionEndIndex = result.data.findIndex(d => d.isRectificationPeriod);
  
  return (
    <div className="h-full flex flex-col">
      <h3 className="text-[#E5E6EA] text-lg font-medium mb-4">Cash Flow Forecast (S-Curve)</h3>
      <div className="flex-1 min-h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={result.data}
            margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#282A30" vertical={false} />
            <XAxis 
              dataKey="monthLabel" 
              stroke="#6B7280" 
              tick={{fill: '#9CA3AF', fontSize: 12}} 
            />
            <YAxis 
              yAxisId="left" 
              orientation="left" 
              stroke="#6B7280" 
              tick={{fill: '#9CA3AF', fontSize: 12}}
              tickFormatter={(val) => formatCurrency(val, currency).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,').split('.')[0]}
            />
            <YAxis 
              yAxisId="right" 
              orientation="right" 
              stroke="#6B7280" 
              tick={{fill: '#9CA3AF', fontSize: 12}}
              tickFormatter={(val) => formatCurrency(val, currency).replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,').split('.')[0]}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#282A30', borderColor: '#4B5563', color: '#E5E6EA' }}
              itemStyle={{ color: '#E5E6EA' }}
              formatter={(value: number) => formatCurrency(value, currency)}
            />
            <Legend wrapperStyle={{ paddingTop: '20px' }} />
            
            <Bar 
              yAxisId="left" 
              dataKey="netPayment" 
              name="Monthly Net Payment" 
              fill="#006FBB" 
              radius={[4, 4, 0, 0]} 
              barSize={20}
            />
            <Line 
              yAxisId="right" 
              type="monotone" 
              dataKey="cumulativeNet" 
              name="Cumulative Cash Flow" 
              stroke="#C6A664" 
              strokeWidth={3} 
              dot={false}
            />
            {constructionEndIndex > -1 && (
               <ReferenceLine x={result.data[constructionEndIndex].monthLabel} stroke="#B4332C" strokeDasharray="3 3" label={{ position: 'top', value: 'Pract. Completion', fill: '#B4332C', fontSize: 12 }} />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="bg-[#1A1C23] p-4 rounded border border-[#282A30]">
          <p className="text-gray-400 text-xs uppercase mb-1">Total Construction Value</p>
          <p className="text-[#E5E6EA] text-2xl font-bold">{formatCurrency(result.summary.totalGross, currency)}</p>
        </div>
        <div className="bg-[#1A1C23] p-4 rounded border border-[#282A30]">
          <p className="text-gray-400 text-xs uppercase mb-1">Peak Retention Held</p>
          <p className="text-[#E5E6EA] text-2xl font-bold">{formatCurrency(result.summary.totalRetained, currency)}</p>
        </div>
        <div className="bg-[#1A1C23] p-4 rounded border border-[#282A30]">
          <p className="text-gray-400 text-xs uppercase mb-1">Final Account Date</p>
          <p className="text-[#C6A664] text-2xl font-bold">{result.summary.finalAccountMonth}</p>
        </div>
      </div>
    </div>
  );
};
