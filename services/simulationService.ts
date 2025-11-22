
import { CashFlowInput, SimulationResult } from '../types';
import { calculateCashFlow } from './cashflowEngine';

/**
 * Runs a Monte Carlo simulation by varying key project parameters.
 * Uses a non-blocking chunking strategy to keep the UI responsive.
 */
export const runMonteCarloSimulation = async (
    baseInput: CashFlowInput, 
    iterations: number,
    onProgress: (progress: number) => void
): Promise<SimulationResult[]> => {
    
    return new Promise((resolve) => {
        const allResults: number[][] = [];
        // Calculate maximum possible duration to initialize array buckets
        // Base duration + 15% variation + DLP + buffer
        const maxDuration = Math.ceil(baseInput.durationMonths * 1.25) + baseInput.rectificationPeriodMonths + 5;

        // Initialize array of arrays for bucketing results per month
        for (let m = 0; m <= maxDuration; m++) {
            allResults[m] = [];
        }

        const CHUNK_SIZE = 500; // Process 500 iterations per frame
        let currentIter = 0;

        const processChunk = () => {
            const end = Math.min(currentIter + CHUNK_SIZE, iterations);

            for (let i = currentIter; i < end; i++) {
                // 1. Randomize Inputs with controlled variance
                const valueVariation = 1 + (Math.random() * 0.2 - 0.1); // +/- 10%
                const durationVariation = 1 + (Math.random() * 0.3 - 0.15); // +/- 15%
                
                // Curve shape noise
                const cNoise = (Math.random() * 0.2 - 0.1); 
                const kNoise = (Math.random() * 2 - 1);

                const simInput: CashFlowInput = {
                    ...baseInput,
                    contractValue: baseInput.contractValue * valueVariation,
                    durationMonths: Math.max(1, Math.round(baseInput.durationMonths * durationVariation)),
                    // Only vary DHSS parameters if using DHSS
                    cParameter: Math.max(-0.9, Math.min(0.9, baseInput.cParameter + cNoise)),
                    kParameter: Math.max(5, baseInput.kParameter + kNoise),
                    calculationMethod: baseInput.calculationMethod // Preserve method
                };

                const result = calculateCashFlow(simInput);

                // 2. Collect Cumulative Net values for each month
                result.data.forEach(month => {
                    // Ensure we have a bucket for this month
                    if (!allResults[month.monthIndex]) {
                        allResults[month.monthIndex] = [];
                    }
                    allResults[month.monthIndex].push(month.cumulativeNet);
                });
            }

            currentIter = end;
            onProgress(Math.round((currentIter / iterations) * 100));

            if (currentIter < iterations) {
                // Schedule next chunk to allow UI updates
                setTimeout(processChunk, 0);
            } else {
                // 3. Aggregation Phase (Finished)
                const finalResults: SimulationResult[] = [];
                
                allResults.forEach((monthValues, index) => {
                    if (!monthValues || monthValues.length === 0) return;

                    // Sort numeric values to find percentiles
                    monthValues.sort((a, b) => a - b);
                    
                    const p10Index = Math.floor(monthValues.length * 0.1);
                    const p50Index = Math.floor(monthValues.length * 0.5);
                    const p90Index = Math.floor(monthValues.length * 0.9);

                    finalResults.push({
                        monthIndex: index,
                        p10: monthValues[p10Index],
                        p50: monthValues[p50Index],
                        p90: monthValues[p90Index]
                    });
                });

                resolve(finalResults);
            }
        };

        // Start the processing loop
        setTimeout(processChunk, 0);
    });
};
