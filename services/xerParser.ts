/**
 * XER (Oracle eXchange ERport) File Parser
 * Parses Primavera P6 XER files and extracts project data
 */

import { P6ParsedTables, P6CostLoadedSchedule, P6Activity, P6ResourceAssignment } from '../types/p6Types';

export class XERParser {
  private lines: string[];
  private currentIndex: number = 0;

  constructor(fileContent: string) {
    this.lines = fileContent.split('\n').map(line => line.trim());
  }

  /**
   * Main parsing method - extracts all tables from XER file
   */
  public parse(): P6ParsedTables {
    const tables: P6ParsedTables = {};

    while (this.currentIndex < this.lines.length) {
      const line = this.lines[this.currentIndex];

      if (line.startsWith('%T')) {
        // Table marker - extract table name
        const parts = line.split('\t');
        const tableName = parts.length > 1 ? parts[1].trim() : '';

        if (tableName) {
          const tableData = this.parseTable();
          tables[tableName] = tableData;
        }
      }

      this.currentIndex++;
    }

    return tables;
  }

  /**
   * Parse a single table (from %F through all %R lines)
   */
  private parseTable(): Record<string, any>[] {
    const records: Record<string, any>[] = [];

    // Move to %F (field names) line
    this.currentIndex++;
    if (this.currentIndex >= this.lines.length) {
      return records;
    }

    const fieldsLine = this.lines[this.currentIndex];
    if (!fieldsLine.startsWith('%F')) {
      return records;
    }

    // Extract field names (skip %F marker)
    const fields = fieldsLine.split('\t').slice(1).map(f => f.trim());

    // Move to first %R (record) line
    this.currentIndex++;

    // Parse all records
    while (this.currentIndex < this.lines.length) {
      const line = this.lines[this.currentIndex].trim();

      // Stop if we hit another table marker or end marker
      if (!line.startsWith('%R')) {
        this.currentIndex--; // Step back so main loop can process this line
        break;
      }

      // Extract values (skip %R marker)
      const values = line.split('\t').slice(1);
      const record: Record<string, any> = {};

      fields.forEach((field, index) => {
        record[field] = values[index] || null;
      });

      records.push(record);
      this.currentIndex++;
    }

    return records;
  }

  /**
   * Build a cost-loaded schedule from parsed tables
   */
  public buildSchedule(tables: P6ParsedTables): P6CostLoadedSchedule | null {
    const projectTable = tables.PROJECT || [];
    const taskTable = tables.TASK || [];
    const taskrsrcTable = tables.TASKRSRC || [];
    const rsrcTable = tables.RSRC || [];
    const wbsTable = tables.PROJWBS || [];

    if (projectTable.length === 0 || taskTable.length === 0) {
      throw new Error('Invalid XER file: Missing required PROJECT or TASK tables');
    }

    const project = projectTable[0];

    // Build resource lookup map
    const resources = new Map<string, any>(
      rsrcTable.map(r => [r.rsrc_id, r])
    );

    // Build WBS lookup map for hierarchy
    const wbsMap = new Map<string, any>(
      wbsTable.map(w => [w.wbs_id, w])
    );

    // Build activity costs from TASKRSRC
    const activityCosts = new Map<string, {
      planned: number;
      actual: number;
      remaining: number;
      resources: P6ResourceAssignment[];
    }>();

    taskrsrcTable.forEach(tr => {
      if (!activityCosts.has(tr.task_id)) {
        activityCosts.set(tr.task_id, {
          planned: 0,
          actual: 0,
          remaining: 0,
          resources: []
        });
      }

      const cost = activityCosts.get(tr.task_id)!;
      const resource = resources.get(tr.rsrc_id);

      const targetCost = parseFloat(tr.target_cost || '0');
      const actualCost = parseFloat(tr.act_reg_cost || '0') + parseFloat(tr.act_ot_cost || '0');
      const remainingCost = parseFloat(tr.remain_cost || '0');

      cost.planned += targetCost;
      cost.actual += actualCost;
      cost.remaining += remainingCost;

      if (resource) {
        cost.resources.push({
          resourceId: tr.rsrc_id,
          resourceName: resource.rsrc_name || resource.rsrc_short_name,
          plannedUnits: parseFloat(tr.target_qty || '0'),
          unitCost: parseFloat(resource.unit_price || '0'),
          plannedCost: targetCost,
          actualCost: actualCost
        });
      }
    });

    // Build activities
    const activities: P6Activity[] = taskTable
      .filter(task => task.proj_id === project.proj_id) // Only tasks from this project
      .map(task => {
        const costData = activityCosts.get(task.task_id) || {
          planned: 0,
          actual: 0,
          remaining: 0,
          resources: []
        };

        // Get WBS path
        const wbs = wbsMap.get(task.wbs_id);
        const wbsPath = wbs ? this.buildWBSPath(wbs.wbs_id, wbsMap) : task.wbs_id;

        // Parse dates (handle various P6 date formats)
        const plannedStart = this.parseP6Date(task.target_start_date);
        const plannedFinish = this.parseP6Date(task.target_end_date);

        return {
          taskId: task.task_id,
          taskCode: task.task_code || task.task_id,
          taskName: task.task_name || 'Unnamed Task',
          wbsId: task.wbs_id,
          wbsPath,
          plannedStart,
          plannedFinish,
          actualStart: task.act_start_date ? this.parseP6Date(task.act_start_date) : undefined,
          actualFinish: task.act_end_date ? this.parseP6Date(task.act_end_date) : undefined,
          plannedDuration: parseFloat(task.target_drtn_hr_cnt || '0') / 8, // Convert hours to days
          remainingDuration: parseFloat(task.remain_drtn_hr_cnt || '0') / 8,
          percentComplete: parseFloat(task.phys_complete_pct || '0'),
          plannedCost: costData.planned,
          actualCost: costData.actual,
          remainingCost: costData.remaining,
          resources: costData.resources
        };
      });

    if (activities.length === 0) {
      throw new Error('No activities found in XER file');
    }

    // Calculate project start and finish from activities
    const projectStart = new Date(Math.min(...activities.map(a => a.plannedStart.getTime())));
    const projectFinish = new Date(Math.max(...activities.map(a => a.plannedFinish.getTime())));

    // Calculate totals
    const totalPlannedCost = activities.reduce((sum, a) => sum + a.plannedCost, 0);
    const totalActualCost = activities.reduce((sum, a) => sum + a.actualCost, 0);
    const totalRemainingCost = activities.reduce((sum, a) => sum + a.remainingCost, 0);

    return {
      projectId: project.proj_id,
      projectName: project.proj_name || 'Unnamed Project',
      projectShortName: project.proj_short_name || project.proj_id,
      projectStart,
      projectFinish,
      activities,
      totalPlannedCost,
      totalActualCost,
      totalRemainingCost
    };
  }

  /**
   * Build WBS path from hierarchy (e.g., "Level1 > Level2 > Level3")
   */
  private buildWBSPath(wbsId: string, wbsMap: Map<string, any>): string {
    const path: string[] = [];
    let current = wbsMap.get(wbsId);

    while (current) {
      path.unshift(current.wbs_short_name || current.wbs_name);
      current = current.parent_wbs_id ? wbsMap.get(current.parent_wbs_id) : null;
    }

    return path.join(' > ');
  }

  /**
   * Parse P6 date format to JavaScript Date
   * P6 dates can be in various formats: YYYY-MM-DD HH:MM, YYYY-MM-DD, etc.
   */
  private parseP6Date(dateStr: string): Date {
    if (!dateStr) {
      return new Date();
    }

    // Try parsing as ISO date
    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
      return date;
    }

    // Fallback to current date if parsing fails
    console.warn(`Failed to parse P6 date: ${dateStr}`);
    return new Date();
  }
}

/**
 * Parse XER file content and build cost-loaded schedule
 */
export const parseXERFile = (fileContent: string): P6CostLoadedSchedule => {
  const parser = new XERParser(fileContent);
  const tables = parser.parse();
  return parser.buildSchedule(tables);
};
