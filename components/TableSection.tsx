
import React from 'react';
import { CashFlowResult } from '../types';
import { formatCurrency } from '../services/cashflowEngine';

interface TableSectionProps {
  result: CashFlowResult;
  currency: string;
}

export const TableSection: React.FC<TableSectionProps> = ({ result, currency }) => {
  const hasAdvance = result.summary.totalAdvance > 0;

  return (
    <div className="h-full overflow-hidden flex flex-col">
      <h3 className="text-[#E5E6EA] text-lg font-medium mb-4">Detailed Schedule</h3>
      <div className="flex-1 overflow-auto rounded border border-[#282A30] custom-scrollbar">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#1A1C23] sticky top-0 z-10">
            <tr>
              <th className="p-3 text-xs font-semibold tracking-wide text-gray-400 uppercase border-b border-[#282A30]">Month</th>
              <th className="p-3 text-xs font-semibold tracking-wide text-gray-400 uppercase border-b border-[#282A30]">Label</th>
              <th className="p-3 text-xs font-semibold tracking-wide text-gray-400 uppercase border-b border-[#282A30] text-right">Gross Val</th>
              <th className="p-3 text-xs font-semibold tracking-wide text-gray-400 uppercase border-b border-[#282A30] text-right text-red-400">Retention (-)</th>
              
              {hasAdvance && (
                <>
                  <th className="p-3 text-xs font-semibold tracking-wide text-gray-400 uppercase border-b border-[#282A30] text-right text-blue-400">Adv Pay (+)</th>
                  <th className="p-3 text-xs font-semibold tracking-wide text-gray-400 uppercase border-b border-[#282A30] text-right text-red-400">Adv Rec (-)</th>
                </>
              )}

              <th className="p-3 text-xs font-semibold tracking-wide text-gray-400 uppercase border-b border-[#282A30] text-right text-green-400">Release (+)</th>
              <th className="p-3 text-xs font-semibold tracking-wide text-gray-400 uppercase border-b border-[#282A30] text-right text-[#006FBB]">Net Pay</th>
              <th className="p-3 text-xs font-semibold tracking-wide text-gray-400 uppercase border-b border-[#282A30] text-right text-[#C6A664]">Cumulative</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#282A30] bg-[#0D0E12]">
            {result.data.map((row) => (
              <tr key={row.monthIndex} className={`hover:bg-[#1A1C23] transition-colors ${row.isRectificationPeriod ? 'bg-[#15161A]' : ''}`}>
                <td className="p-3 text-sm text-gray-300">
                    {row.monthIndex}
                    {row.isRectificationPeriod && <span className="ml-2 text-[10px] text-gray-500 border border-gray-700 rounded px-1">DLP</span>}
                </td>
                <td className="p-3 text-sm text-gray-300 font-medium">{row.monthLabel}</td>
                <td className="p-3 text-sm text-gray-300 text-right font-mono">{formatCurrency(row.grossValuation, currency)}</td>
                <td className="p-3 text-sm text-red-400 text-right font-mono">
                    {row.retentionDeducted > 0 ? `(${formatCurrency(row.retentionDeducted, currency)})` : '-'}
                </td>

                {hasAdvance && (
                    <>
                        <td className="p-3 text-sm text-blue-400 text-right font-mono">
                            {row.advancePayment > 0 ? formatCurrency(row.advancePayment, currency) : '-'}
                        </td>
                        <td className="p-3 text-sm text-red-400 text-right font-mono">
                            {row.advanceRecovery > 0 ? `(${formatCurrency(row.advanceRecovery, currency)})` : '-'}
                        </td>
                    </>
                )}

                <td className="p-3 text-sm text-green-400 text-right font-mono">
                    {row.retentionReleased > 0 ? formatCurrency(row.retentionReleased, currency) : '-'}
                </td>
                <td className="p-3 text-sm text-[#006FBB] font-bold text-right font-mono">{formatCurrency(row.netPayment, currency)}</td>
                <td className="p-3 text-sm text-[#C6A664] font-bold text-right font-mono">{formatCurrency(row.cumulativeNet, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
