import type { AnalysisProject } from '../../types/analysis';
import { getBrowserApi } from '../browser/browser-api';

const STORAGE_KEY = 'css-inspector-projects';
const CURRENT_KEY = 'css-inspector-current';

export class AnalysisRepository {
  private api = getBrowserApi();

  async saveProject(project: AnalysisProject): Promise<void> {
    const data = await this.api.storage.get(STORAGE_KEY);
    const projects = (data[STORAGE_KEY] as Record<string, AnalysisProject>) || {};
    projects[project.id] = project;
    await this.api.storage.set({ [STORAGE_KEY]: projects });
  }

  async getProject(id: string): Promise<AnalysisProject | null> {
    const data = await this.api.storage.get(STORAGE_KEY);
    const projects = (data[STORAGE_KEY] as Record<string, AnalysisProject>) || {};
    return projects[id] || null;
  }

  async getAllProjects(): Promise<AnalysisProject[]> {
    const data = await this.api.storage.get(STORAGE_KEY);
    const projects = (data[STORAGE_KEY] as Record<string, AnalysisProject>) || {};
    return Object.values(projects).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  }

  async deleteProject(id: string): Promise<void> {
    const data = await this.api.storage.get(STORAGE_KEY);
    const projects = (data[STORAGE_KEY] as Record<string, AnalysisProject>) || {};
    delete projects[id];
    await this.api.storage.set({ [STORAGE_KEY]: projects });
  }

  async renameProject(id: string, name: string): Promise<void> {
    const project = await this.getProject(id);
    if (project) {
      project.name = name;
      project.updatedAt = new Date().toISOString();
      await this.saveProject(project);
    }
  }

  async duplicateProject(id: string): Promise<AnalysisProject | null> {
    const project = await this.getProject(id);
    if (project) {
      const duplicate: AnalysisProject = {
        ...project,
        id: crypto.randomUUID(),
        name: `${project.name} (copy)`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await this.saveProject(duplicate);
      return duplicate;
    }
    return null;
  }

  async setCurrentAnalysis(project: AnalysisProject): Promise<void> {
    await this.api.storage.set({ [CURRENT_KEY]: project });
  }

  async getCurrentAnalysis(): Promise<AnalysisProject | null> {
    const data = await this.api.storage.get(CURRENT_KEY);
    return (data[CURRENT_KEY] as AnalysisProject) || null;
  }

  async clearCurrentAnalysis(): Promise<void> {
    await this.api.storage.remove(CURRENT_KEY);
  }

  async clearAll(): Promise<void> {
    await this.api.storage.remove(STORAGE_KEY);
    await this.api.storage.remove(CURRENT_KEY);
  }

  async exportProject(id: string): Promise<string | null> {
    const project = await this.getProject(id);
    if (!project) return null;
    return JSON.stringify(project, null, 2);
  }

  async importProject(json: string): Promise<AnalysisProject | null> {
    try {
      const project = JSON.parse(json) as AnalysisProject;
      if (!project.id || !project.pageUrl || !project.classes) {
        return null;
      }
      project.id = crypto.randomUUID();
      project.createdAt = new Date().toISOString();
      project.updatedAt = new Date().toISOString();
      await this.saveProject(project);
      return project;
    } catch {
      return null;
    }
  }
}

export const analysisRepository = new AnalysisRepository();
