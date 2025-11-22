
export interface CashFlowInput {
  id: string;
  projectName: string;
  currency: string;
  contractValue: number;
  startDate: string;
  durationMonths: number;
  retentionPercent: number;
  advancePaymentPercent?: number; // GCC specific
  rectificationPeriodMonths: number; // Defect Liability Period
  cParameter: number; // DHSS Parameter C (Curve skew)
  kParameter: number; // DHSS Parameter K (Steepness adjustment)
  calculationMethod?: 'DHSS' | 'BROMILOW' | 'KENLEY' | 'KAKA_PRICE'; // Model selection
  // Kenley Logistic Model parameters
  kenleyAlpha?: number; // Position parameter (default: 0)
  kenleyBeta?: number; // Steepness parameter (default: 1.6)
  // Kaka & Price Model parameters (simplified)
  kakaRiskFactor?: number; // Risk adjustment factor 0-1 (default: 0.5)
}

export interface MonthlyData {
  monthIndex: number; // 1-based
  monthLabel: string;
  grossValuation: number; // Value of work done this month
  cumulativeGross: number; // Value of work done to date
  retentionDeducted: number; // Amount held back this month
  retentionReleased: number; // Amount released this month
  advancePayment: number; // Inflow (typically month 1)
  advanceRecovery: number; // Deduction
  netPayment: number; // Actual cash paid
  cumulativeNet: number; // Total cash paid to date
  isRectificationPeriod: boolean;
}

export interface CashFlowResult {
  data: MonthlyData[];
  summary: {
    totalGross: number;
    totalRetained: number; // Peak retention held
    finalAccountMonth: string;
    totalAdvance: number;
  };
  isManualData?: boolean; // Flag to indicate manually imported data vs calculated
}

export interface SimulationResult {
  monthIndex: number;
  p10: number; // 10th percentile (Low cost scenario)
  p50: number; // Median
  p90: number; // 90th percentile (High cost scenario)
}

export interface MonteCarloResults {
  simulations: SimulationResult[];
  iterationCount: number;
  varianceSettings: {
    contractValue: string;
    duration: string;
  };
}

export enum TabView {
  CHART = 'CHART',
  TABLE = 'TABLE',
  AI_INSIGHTS = 'AI_INSIGHTS',
  MONTE_CARLO = 'MONTE_CARLO',
  PROJECTS = 'PROJECTS',
  SETTINGS = 'SETTINGS'
}
