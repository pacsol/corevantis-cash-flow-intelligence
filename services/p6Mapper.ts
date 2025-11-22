/**
 * P6 to Cash Flow Mapper
 * Converts Primavera P6 schedule data to CashFlowInput format
 */

import { P6CostLoadedSchedule, P6Activity } from '../types/p6Types';
import { CashFlowInput, MonthlyData } from '../types';

/**
 * Map P6 cost-loaded schedule to CashFlowInput
 */
export const mapP6ToCashFlowInput = (
  schedule: P6CostLoadedSchedule,
  currency: string = 'GBP',
  retentionPercent: number = 3.0,
  advancePaymentPercent: number = 0,
  rectificationPeriodMonths: number = 12
): CashFlowInput => {
  // Calculate duration in months
  const durationDays = Math.ceil(
    (schedule.projectFinish.getTime() - schedule.projectStart.getTime()) / (1000 * 60 * 60 * 24)
  );
  const durationMonths = Math.max(1, Math.ceil(durationDays / 30));

  // Format start date
  const startDate = schedule.projectStart.toISOString().split('T')[0];

  return {
    id: schedule.projectId,
    projectName: schedule.projectName,
    currency,
    contractValue: schedule.totalPlannedCost,
    startDate,
    durationMonths,
    retentionPercent,
    advancePaymentPercent,
    rectificationPeriodMonths,
    cParameter: 0,
    kParameter: 10,
    calculationMethod: 'DHSS'
  };
};

/**
 * Generate monthly cash flow directly from P6 schedule activities
 * This distributes activity costs across their planned duration
 */
export const generateP6CashFlow = (
  schedule: P6CostLoadedSchedule
): MonthlyData[] => {
  const monthlyData: MonthlyData[] = [];
  const projectStart = schedule.projectStart;
  const projectFinish = schedule.projectFinish;

  // Create monthly buckets
  const currentDate = new Date(projectStart);
  let monthIndex = 1;

  while (currentDate <= projectFinish) {
    const monthStart = new Date(currentDate);
    const monthEnd = new Date(monthStart);
    monthEnd.setMonth(monthEnd.getMonth() + 1);

    // Sum costs for activities active in this month
    let monthlyGross = 0;

    schedule.activities.forEach(activity => {
      // Check if activity is active in this month
      if (activity.plannedStart < monthEnd && activity.plannedFinish >= monthStart) {
        // Calculate overlap between activity and month
        const overlapStart = new Date(Math.max(activity.plannedStart.getTime(), monthStart.getTime()));
        const overlapEnd = new Date(Math.min(activity.plannedFinish.getTime(), monthEnd.getTime()));

        // Calculate days of overlap
        const overlapDays = Math.ceil(
          (overlapEnd.getTime() - overlapStart.getTime()) / (1000 * 60 * 60 * 24)
        );

        // Distribute activity cost based on duration
        if (activity.plannedDuration > 0 && overlapDays > 0) {
          const dailyCost = activity.plannedCost / activity.plannedDuration;
          monthlyGross += dailyCost * overlapDays;
        }
      }
    });

    monthlyData.push({
      monthIndex,
      monthLabel: monthStart.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
      grossValuation: monthlyGross,
      cumulativeGross: 0, // Will be calculated below
      retentionDeducted: 0,
      retentionReleased: 0,
      advancePayment: 0,
      advanceRecovery: 0,
      netPayment: monthlyGross, // Simplified - no retention/advance applied
      cumulativeNet: 0,
      isRectificationPeriod: false
    });

    currentDate.setMonth(currentDate.getMonth() + 1);
    monthIndex++;
  }

  // Calculate cumulative values
  let cumulativeGross = 0;
  let cumulativeNet = 0;

  monthlyData.forEach(month => {
    cumulativeGross += month.grossValuation;
    month.cumulativeGross = cumulativeGross;

    cumulativeNet += month.netPayment;
    month.cumulativeNet = cumulativeNet;
  });

  return monthlyData;
};

/**
 * Get summary statistics from P6 schedule
 */
export const getP6Summary = (schedule: P6CostLoadedSchedule) => {
  const durationDays = Math.ceil(
    (schedule.projectFinish.getTime() - schedule.projectStart.getTime()) / (1000 * 60 * 60 * 24)
  );

  const completedActivities = schedule.activities.filter(a => a.percentComplete >= 100).length;
  const inProgressActivities = schedule.activities.filter(
    a => a.percentComplete > 0 && a.percentComplete < 100
  ).length;
  const notStartedActivities = schedule.activities.filter(a => a.percentComplete === 0).length;

  return {
    projectName: schedule.projectName,
    totalActivities: schedule.activities.length,
    completedActivities,
    inProgressActivities,
    notStartedActivities,
    durationDays,
    durationMonths: Math.ceil(durationDays / 30),
    totalPlannedCost: schedule.totalPlannedCost,
    totalActualCost: schedule.totalActualCost,
    totalRemainingCost: schedule.totalRemainingCost,
    overallProgress: schedule.totalPlannedCost > 0
      ? (schedule.totalActualCost / schedule.totalPlannedCost) * 100
      : 0
  };
};
