
import React, { useState, useEffect } from 'react';
import { TOOLS } from '../qv_constants';
import { ToolPage } from '../components/ToolPage';
import { getProjects, deleteProject } from '../services/projectService';
import type { Project, PageId } from '../qv_types';

interface SavedProjectsProps {
  setCurrentPage: (page: PageId) => void;
}

const DeleteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>;

export const SavedProjects: React.FC<SavedProjectsProps> = ({ setCurrentPage }) => {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    setProjects(getProjects());
  }, []);

  const handleDelete = (projectId: string) => {
    const updatedProjects = deleteProject(projectId);
    setProjects(updatedProjects);
  };

  const tool = TOOLS.SavedProjects;

  if (projects.length === 0) {
    return (
      <ToolPage tool={tool}>
        <div className="h-full flex flex-col items-center justify-center text-center text-gray-500">
          <div className="w-16 h-16 mb-4">{React.cloneElement(tool.icon as React.ReactElement, { className: 'w-16 h-16' })}</div>
          <h3 className="text-2xl font-orbitron text-gray-300">No Saved Projects Yet</h3>
          <p className="max-w-md mt-2">
            When you save a creation from any tool, it will be stored here for you to view, share, or rebuild.
          </p>
        </div>
      </ToolPage>
    );
  }

  return (
    <ToolPage tool={tool}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {projects.map((project) => {
          const projectTool = TOOLS[project.toolId];
          const outputUrl = Array.isArray(project.outputUrl) ? project.outputUrl[0] : project.outputUrl;
          const isVideo = outputUrl?.startsWith('blob:');

          return (
            <div key={project.id} className="bg-gray-800/50 border border-cyan-500/20 rounded-lg flex flex-col overflow-hidden group">
              <div className="relative">
                {isVideo ? (
                    <video src={outputUrl} loop autoPlay muted className="w-full h-48 object-cover" />
                ) : (
                    <img src={outputUrl} alt={project.prompt} className="w-full h-48 object-cover" />
                )}
                <button 
                    onClick={() => handleDelete(project.id)}
                    className="absolute top-2 right-2 bg-red-600/70 hover:bg-red-500 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    aria-label="Delete project"
                >
                    <DeleteIcon />
                </button>
              </div>
              <div className="p-4 flex flex-col flex-1">
                <div className="flex items-center gap-2 text-cyan-400">
                  {React.cloneElement(projectTool.icon as React.ReactElement, { className: 'w-5 h-5' })}
                  <h4 className="font-orbitron text-sm font-bold">{projectTool.name}</h4>
                </div>
                <p className="text-gray-300 text-sm mt-2 flex-1 truncate" title={project.prompt}>
                  {project.prompt}
                </p>
                <p className="text-gray-500 text-xs mt-2">
                  {new Date(project.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </ToolPage>
  );
};
