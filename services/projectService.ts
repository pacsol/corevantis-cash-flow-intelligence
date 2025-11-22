/**
 * Project Management Service
 * Handles saving, loading, and deleting projects in localStorage
 */

import { CashFlowInput, CashFlowResult, MonteCarloResults } from '../types';

export interface SavedProject {
  id: string;
  name: string;
  inputs: CashFlowInput;
  results: CashFlowResult;
  monteCarloResults?: MonteCarloResults;
  savedAt: string;
  updatedAt: string;
}

const PROJECTS_KEY = 'corevantis_projects';

/**
 * Get all saved projects
 */
export const getAllProjects = (): SavedProject[] => {
  try {
    const stored = localStorage.getItem(PROJECTS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load projects:', error);
  }
  return [];
};

/**
 * Get a single project by ID
 */
export const getProject = (id: string): SavedProject | null => {
  const projects = getAllProjects();
  return projects.find(p => p.id === id) || null;
};

/**
 * Save or update a project
 */
export const saveProject = (
  inputs: CashFlowInput,
  results: CashFlowResult,
  monteCarloResults?: MonteCarloResults
): SavedProject => {
  const projects = getAllProjects();
  const now = new Date().toISOString();

  // Check if project with this ID already exists
  const existingIndex = projects.findIndex(p => p.id === inputs.id);

  const project: SavedProject = {
    id: inputs.id,
    name: inputs.projectName,
    inputs,
    results,
    monteCarloResults,
    savedAt: existingIndex >= 0 ? projects[existingIndex].savedAt : now,
    updatedAt: now
  };

  if (existingIndex >= 0) {
    // Update existing project
    projects[existingIndex] = project;
  } else {
    // Add new project
    projects.push(project);
  }

  // Save to localStorage
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));

  return project;
};

/**
 * Delete a project by ID
 */
export const deleteProject = (id: string): boolean => {
  try {
    const projects = getAllProjects();
    const filtered = projects.filter(p => p.id !== id);

    if (filtered.length === projects.length) {
      // Project not found
      return false;
    }

    localStorage.setItem(PROJECTS_KEY, JSON.stringify(filtered));
    return true;
  } catch (error) {
    console.error('Failed to delete project:', error);
    return false;
  }
};

/**
 * Export project as JSON for download
 */
export const exportProjectToJSON = (project: SavedProject): Blob => {
  const json = JSON.stringify(project, null, 2);
  return new Blob([json], { type: 'application/json' });
};

/**
 * Import project from JSON
 */
export const importProjectFromJSON = (jsonContent: string): SavedProject => {
  try {
    const project = JSON.parse(jsonContent) as SavedProject;

    // Validate required fields
    if (!project.inputs || !project.results) {
      throw new Error('Invalid project file: missing required fields');
    }

    // Generate new ID if not present
    if (!project.id || !project.inputs.id) {
      const newId = crypto.randomUUID();
      project.id = newId;
      project.inputs.id = newId;
    }

    // Update timestamps
    project.updatedAt = new Date().toISOString();

    return project;
  } catch (error) {
    console.error('Failed to import project:', error);
    throw new Error('Invalid project file format');
  }
};

/**
 * Clear all projects
 */
export const clearAllProjects = (): void => {
  localStorage.removeItem(PROJECTS_KEY);
};

/**
 * Get project count
 */
export const getProjectCount = (): number => {
  return getAllProjects().length;
};
