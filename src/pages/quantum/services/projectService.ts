
import type { Project } from '../qv_types';

const PROJECTS_KEY = 'quantum_vision_projects';

export const saveProject = (projectData: Omit<Project, 'id' | 'timestamp'>): Project => {
  const projects = getProjects();
  const newProject: Project = {
    ...projectData,
    id: `proj_${Date.now()}`,
    timestamp: Date.now(),
  };
  projects.unshift(newProject);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects.slice(0, 50))); // Limit to 50 projects
  return newProject;
};

export const getProjects = (): Project[] => {
  const saved = localStorage.getItem(PROJECTS_KEY);
  return saved ? JSON.parse(saved) : [];
};

export const deleteProject = (projectId: string): Project[] => {
    let projects = getProjects();
    projects = projects.filter(p => p.id !== projectId);
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    return projects;
};
