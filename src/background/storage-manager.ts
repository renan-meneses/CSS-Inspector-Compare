import { analysisRepository } from '../lib/storage/analysis-repository';
import { settingsRepository } from '../lib/storage/settings-repository';

export class StorageManager {
  async initialize(): Promise<void> {
    const settings = await settingsRepository.getSettings();
    if (!settings) {
      await settingsRepository.resetSettings();
    }
  }

  async getStorageUsage(): Promise<{ used: number; quota: number; percentage: number }> {
    return new Promise((resolve) => {
      chrome.storage.local.getBytesInUse(null, (used) => {
        const quota = chrome.storage.local.QUOTA_BYTES;
        resolve({
          used,
          quota,
          percentage: quota > 0 ? Math.round((used / quota) * 100) : 0,
        });
      });
    });
  }

  async getProjectCount(): Promise<number> {
    const projects = await analysisRepository.getAllProjects();
    return projects.length;
  }

  async cleanupOldProjects(maxProjects: number = 50): Promise<void> {
    const projects = await analysisRepository.getAllProjects();
    if (projects.length > maxProjects) {
      const toDelete = projects.slice(maxProjects);
      for (const project of toDelete) {
        await analysisRepository.deleteProject(project.id);
      }
    }
  }
}

export const storageManager = new StorageManager();
