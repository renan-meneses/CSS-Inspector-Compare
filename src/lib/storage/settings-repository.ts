import type { ExtensionSettings } from '../../types/settings';
import { DEFAULT_SETTINGS } from '../../types/settings';
import { getBrowserApi } from '../browser/browser-api';

const SETTINGS_KEY = 'css-inspector-settings';

export class SettingsRepository {
  private api = getBrowserApi();

  async getSettings(): Promise<ExtensionSettings> {
    const data = await this.api.storage.get(SETTINGS_KEY);
    const stored = data[SETTINGS_KEY] as Partial<ExtensionSettings> | undefined;
    return { ...DEFAULT_SETTINGS, ...stored };
  }

  async updateSettings(partial: Partial<ExtensionSettings>): Promise<ExtensionSettings> {
    const current = await this.getSettings();
    const updated = { ...current, ...partial };
    await this.api.storage.set({ [SETTINGS_KEY]: updated });
    return updated;
  }

  async resetSettings(): Promise<ExtensionSettings> {
    await this.api.storage.set({ [SETTINGS_KEY]: DEFAULT_SETTINGS });
    return DEFAULT_SETTINGS;
  }
}

export const settingsRepository = new SettingsRepository();
