/**
 * Settings Service
 * Manages user settings and API keys stored in localStorage
 */

export interface AIProviderSettings {
  provider: 'gemini' | 'openai' | 'claude' | 'openrouter';
  apiKey: string;
}

export interface AppSettings {
  aiProvider: AIProviderSettings;
  googleDrive: {
    clientId: string;
    apiKey: string;
  };
  pinecone: {
    apiKey: string;
    environment: string;
  };
}

const SETTINGS_KEY = 'corevantis_settings';

/**
 * Get default settings
 */
const getDefaultSettings = (): AppSettings => ({
  aiProvider: {
    provider: 'gemini',
    apiKey: ''
  },
  googleDrive: {
    clientId: '',
    apiKey: ''
  },
  pinecone: {
    apiKey: '',
    environment: ''
  }
});

/**
 * Load settings from localStorage
 */
export const loadSettings = (): AppSettings => {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Merge with defaults to ensure all fields exist
      return {
        ...getDefaultSettings(),
        ...parsed
      };
    }
  } catch (error) {
    console.error('Failed to load settings:', error);
  }
  return getDefaultSettings();
};

/**
 * Save settings to localStorage
 */
export const saveSettings = (settings: AppSettings): void => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save settings:', error);
    throw new Error('Failed to save settings');
  }
};

/**
 * Get AI API key (checks localStorage first, then falls back to env)
 */
export const getAIApiKey = (): { provider: string; apiKey: string } => {
  const settings = loadSettings();

  // If user has configured an API key in settings, use it
  if (settings.aiProvider.apiKey) {
    return {
      provider: settings.aiProvider.provider,
      apiKey: settings.aiProvider.apiKey
    };
  }

  // Fall back to environment variable for backwards compatibility
  const envKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (envKey) {
    return {
      provider: 'gemini',
      apiKey: envKey
    };
  }

  return {
    provider: settings.aiProvider.provider,
    apiKey: ''
  };
};

/**
 * Get Google Drive credentials (checks localStorage first, then falls back to env)
 */
export const getGoogleDriveCredentials = (): { clientId: string; apiKey: string } => {
  const settings = loadSettings();

  // If user has configured credentials in settings, use them
  if (settings.googleDrive.clientId && settings.googleDrive.apiKey) {
    return settings.googleDrive;
  }

  // Fall back to environment variables
  return {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    apiKey: process.env.GOOGLE_API_KEY || ''
  };
};

/**
 * Clear all settings
 */
export const clearSettings = (): void => {
  localStorage.removeItem(SETTINGS_KEY);
};

/**
 * Check if AI is configured
 */
export const isAIConfigured = (): boolean => {
  const { apiKey } = getAIApiKey();
  return apiKey.length > 0;
};

/**
 * Check if Google Drive is configured
 */
export const isGoogleDriveConfigured = (): boolean => {
  const { clientId, apiKey } = getGoogleDriveCredentials();
  return clientId.length > 0 && apiKey.length > 0;
};

/**
 * Get Pinecone credentials (checks localStorage first, then falls back to env)
 */
export const getPineconeCredentials = (): { apiKey: string; environment: string } => {
  const settings = loadSettings();

  // If user has configured credentials in settings, use them
  if (settings.pinecone?.apiKey && settings.pinecone?.environment) {
    return settings.pinecone;
  }

  // Fall back to environment variables
  return {
    apiKey: process.env.PINECONE_API_KEY || '',
    environment: process.env.PINECONE_ENVIRONMENT || ''
  };
};

/**
 * Check if Pinecone is configured
 */
export const isPineconeConfigured = (): boolean => {
  const { apiKey, environment } = getPineconeCredentials();
  return apiKey.length > 0 && environment.length > 0;
};
