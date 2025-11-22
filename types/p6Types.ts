/**
 * Primavera P6 Type Definitions
 * For parsing XER (Oracle eXchange ERport) files
 */

export interface P6Project {
  proj_id: string;
  proj_short_name: string;
  proj_name: string;
  clndr_id?: string;
}

export interface P6Task {
  task_id: string;
  task_code: string;
  task_name: string;
  wbs_id: string;
  target_start_date: string;
  target_end_date: string;
  target_drtn_hr_cnt?: string;
  remain_drtn_hr_cnt?: string;
  act_start_date?: string;
  act_end_date?: string;
  phys_complete_pct?: string;
  total_float_hr_cnt?: string;
  proj_id: string;
}

export interface P6TaskResource {
  taskrsrc_id: string;
  task_id: string;
  rsrc_id: string;
  target_qty?: string;
  remain_qty?: string;
  target_cost?: string;
  remain_cost?: string;
  act_reg_cost?: string;
  act_ot_cost?: string;
}

export interface P6Resource {
  rsrc_id: string;
  rsrc_short_name: string;
  rsrc_name: string;
  unit_price?: string;
  max_qty_per_hr?: string;
}

export interface P6WBS {
  wbs_id: string;
  parent_wbs_id?: string;
  wbs_short_name: string;
  wbs_name: string;
  proj_id: string;
}

export interface P6Activity {
  // Core identification
  taskId: string;
  taskCode: string;
  taskName: string;
  wbsId: string;
  wbsPath: string;

  // Dates
  plannedStart: Date;
  plannedFinish: Date;
  actualStart?: Date;
  actualFinish?: Date;

  // Duration (in days)
  plannedDuration: number;
  remainingDuration: number;

  // Progress
  percentComplete: number;

  // Costs
  plannedCost: number;
  actualCost: number;
  remainingCost: number;

  // Resources
  resources: P6ResourceAssignment[];
}

export interface P6ResourceAssignment {
  resourceId: string;
  resourceName: string;
  plannedUnits: number;
  unitCost: number;
  plannedCost: number;
  actualCost: number;
}

export interface P6CostLoadedSchedule {
  projectId: string;
  projectName: string;
  projectShortName: string;
  projectStart: Date;
  projectFinish: Date;
  activities: P6Activity[];
  totalPlannedCost: number;
  totalActualCost: number;
  totalRemainingCost: number;
}

export interface P6ParsedTables {
  PROJECT?: Record<string, any>[];
  TASK?: Record<string, any>[];
  TASKRSRC?: Record<string, any>[];
  RSRC?: Record<string, any>[];
  PROJWBS?: Record<string, any>[];
  [key: string]: Record<string, any>[] | undefined;
}
