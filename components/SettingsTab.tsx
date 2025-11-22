import React, { useState, useEffect } from 'react';
import { Settings, Key, Cloud, Save, Eye, EyeOff, AlertCircle, CheckCircle, Trash2, Database } from 'lucide-react';
import { loadSettings, saveSettings, clearSettings, AppSettings } from '../services/settingsService';

export const SettingsTab: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(loadSettings());
  const [showApiKeys, setShowApiKeys] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const handleProviderChange = (provider: 'gemini' | 'openai' | 'claude' | 'openrouter') => {
    setSettings(prev => ({
      ...prev,
      aiProvider: {
        ...prev.aiProvider,
        provider
      }
    }));
  };

  const handleAIKeyChange = (apiKey: string) => {
    setSettings(prev => ({
      ...prev,
      aiProvider: {
        ...prev.aiProvider,
        apiKey
      }
    }));
  };

  const handleGoogleDriveChange = (field: 'clientId' | 'apiKey', value: string) => {
    setSettings(prev => ({
      ...prev,
      googleDrive: {
        ...prev.googleDrive,
        [field]: value
      }
    }));
  };

  const handlePineconeChange = (field: 'apiKey' | 'environment', value: string) => {
    setSettings(prev => ({
      ...prev,
      pinecone: {
        ...prev.pinecone,
        [field]: value
      }
    }));
  };

  const handleSave = () => {
    try {
      setSaveStatus('saving');
      saveSettings(settings);
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    } catch (error) {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all settings? This will remove all saved API keys.')) {
      clearSettings();
      setSettings(loadSettings());
      setSaveStatus('idle');
    }
  };

  const getProviderInfo = (provider: string) => {
    switch (provider) {
      case 'gemini':
        return {
          name: 'Google Gemini',
          description: 'Google\'s Gemini AI models',
          link: 'https://aistudio.google.com/app/apikey',
          models: 'gemini-2.5-flash, gemini-pro'
        };
      case 'openai':
        return {
          name: 'OpenAI',
          description: 'GPT models from OpenAI',
          link: 'https://platform.openai.com/api-keys',
          models: 'gpt-4, gpt-3.5-turbo'
        };
      case 'claude':
        return {
          name: 'Anthropic Claude',
          description: 'Claude AI models',
          link: 'https://console.anthropic.com/settings/keys',
          models: 'claude-3-opus, claude-3-sonnet'
        };
      case 'openrouter':
        return {
          name: 'OpenRouter',
          description: 'Access multiple AI models via one API',
          link: 'https://openrouter.ai/keys',
          models: 'All major models'
        };
      default:
        return {
          name: provider,
          description: '',
          link: '',
          models: ''
        };
    }
  };

  const currentProvider = getProviderInfo(settings.aiProvider.provider);

  return (
    <div className="h-full flex flex-col p-6 overflow-y-auto">
      <div className="max-w-4xl mx-auto w-full">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#E5E6EA] flex items-center gap-3 mb-2">
            <Settings size={28} className="text-[#C6A664]" />
            Settings
          </h2>
          <p className="text-gray-400 text-sm">
            Configure API keys and integrations. All data is stored locally in your browser.
          </p>
        </div>

        {/* AI Provider Settings */}
        <div className="bg-[#1A1C23] rounded-lg border border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Key size={20} className="text-[#C6A664]" />
            <h3 className="text-lg font-semibold text-[#E5E6EA]">AI Assistant Provider</h3>
          </div>

          <div className="space-y-4">
            {/* Provider Selection */}
            <div>
              <label className="block text-gray-400 text-sm mb-2">Select AI Provider</label>
              <div className="grid grid-cols-2 gap-3">
                {(['gemini', 'openai', 'claude', 'openrouter'] as const).map(provider => {
                  const info = getProviderInfo(provider);
                  return (
                    <button
                      key={provider}
                      onClick={() => handleProviderChange(provider)}
                      className={`p-4 rounded border-2 text-left transition-all ${
                        settings.aiProvider.provider === provider
                          ? 'border-[#C6A664] bg-[#C6A664]/10'
                          : 'border-gray-700 bg-[#282A30] hover:border-gray-600'
                      }`}
                    >
                      <div className="font-semibold text-[#E5E6EA] text-sm mb-1">{info.name}</div>
                      <div className="text-gray-400 text-xs">{info.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Provider Info */}
            <div className="bg-[#282A30] p-4 rounded border border-gray-700">
              <div className="text-sm text-gray-300 mb-2">
                <strong>Selected:</strong> {currentProvider.name}
              </div>
              <div className="text-xs text-gray-400 mb-2">
                <strong>Available Models:</strong> {currentProvider.models}
              </div>
              <a
                href={currentProvider.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#C6A664] hover:text-[#b09050] underline"
              >
                Get API Key →
              </a>
            </div>

            {/* API Key Input */}
            <div>
              <label className="block text-gray-400 text-sm mb-2">API Key</label>
              <div className="relative">
                <input
                  type={showApiKeys ? 'text' : 'password'}
                  value={settings.aiProvider.apiKey}
                  onChange={(e) => handleAIKeyChange(e.target.value)}
                  placeholder={`Enter your ${currentProvider.name} API key`}
                  className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 pr-12 focus:border-[#C6A664] focus:outline-none transition-colors font-mono text-sm"
                />
                <button
                  onClick={() => setShowApiKeys(!showApiKeys)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#E5E6EA]"
                >
                  {showApiKeys ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {!settings.aiProvider.apiKey && (
                <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                  <AlertCircle size={12} />
                  AI Insights will be unavailable without an API key
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Google Drive Settings */}
        <div className="bg-[#1A1C23] rounded-lg border border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Cloud size={20} className="text-[#4285f4]" />
            <h3 className="text-lg font-semibold text-[#E5E6EA]">Google Drive Integration</h3>
          </div>

          <div className="space-y-4">
            <div className="bg-[#282A30] p-4 rounded border border-gray-700 text-sm text-gray-300">
              <p className="mb-2">To enable Google Drive integration:</p>
              <ol className="list-decimal list-inside space-y-1 text-xs text-gray-400">
                <li>Go to <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" className="text-[#4285f4] underline">Google Cloud Console</a></li>
                <li>Create OAuth 2.0 Client ID (Web Application)</li>
                <li>Add <code className="bg-[#0D0E12] px-1 rounded">http://localhost:3002</code> to authorized origins</li>
                <li>Enable Google Drive API</li>
                <li>Copy credentials below</li>
              </ol>
            </div>

            {/* Client ID */}
            <div>
              <label className="block text-gray-400 text-sm mb-2">Client ID</label>
              <input
                type={showApiKeys ? 'text' : 'password'}
                value={settings.googleDrive.clientId}
                onChange={(e) => handleGoogleDriveChange('clientId', e.target.value)}
                placeholder="your-client-id.apps.googleusercontent.com"
                className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#4285f4] focus:outline-none transition-colors font-mono text-sm"
              />
            </div>

            {/* API Key */}
            <div>
              <label className="block text-gray-400 text-sm mb-2">API Key</label>
              <input
                type={showApiKeys ? 'text' : 'password'}
                value={settings.googleDrive.apiKey}
                onChange={(e) => handleGoogleDriveChange('apiKey', e.target.value)}
                placeholder="Enter your Google API key"
                className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#4285f4] focus:outline-none transition-colors font-mono text-sm"
              />
            </div>

            {!settings.googleDrive.clientId && (
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <AlertCircle size={12} />
                Google Drive features will be unavailable without credentials
              </p>
            )}
          </div>
        </div>

        {/* Pinecone Settings */}
        <div className="bg-[#1A1C23] rounded-lg border border-gray-700 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Database size={20} className="text-[#00D4AA]" />
            <h3 className="text-lg font-semibold text-[#E5E6EA]">Pinecone Vector Database</h3>
          </div>

          <div className="space-y-4">
            <div className="bg-[#282A30] p-4 rounded border border-gray-700 text-sm text-gray-300">
              <p className="mb-2">To enable Pinecone integration:</p>
              <ol className="list-decimal list-inside space-y-1 text-xs text-gray-400">
                <li>Go to <a href="https://app.pinecone.io/" target="_blank" rel="noopener noreferrer" className="text-[#00D4AA] underline">Pinecone Console</a></li>
                <li>Create a new project or select existing</li>
                <li>Navigate to API Keys section</li>
                <li>Copy your API key and environment name</li>
                <li>Paste credentials below</li>
              </ol>
            </div>

            {/* API Key */}
            <div>
              <label className="block text-gray-400 text-sm mb-2">API Key</label>
              <input
                type={showApiKeys ? 'text' : 'password'}
                value={settings.pinecone?.apiKey || ''}
                onChange={(e) => handlePineconeChange('apiKey', e.target.value)}
                placeholder="Enter your Pinecone API key"
                className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#00D4AA] focus:outline-none transition-colors font-mono text-sm"
              />
            </div>

            {/* Environment */}
            <div>
              <label className="block text-gray-400 text-sm mb-2">Environment</label>
              <input
                type="text"
                value={settings.pinecone?.environment || ''}
                onChange={(e) => handlePineconeChange('environment', e.target.value)}
                placeholder="e.g., us-east-1-aws"
                className="w-full bg-[#0D0E12] border border-gray-700 text-[#E5E6EA] rounded p-3 focus:border-[#00D4AA] focus:outline-none transition-colors font-mono text-sm"
              />
            </div>

            {!settings.pinecone?.apiKey && (
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <AlertCircle size={12} />
                Pinecone features will be unavailable without credentials
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={handleClear}
            className="flex items-center gap-2 px-4 py-2 bg-red-900/20 border border-red-500/50 text-red-400 hover:bg-red-900/30 rounded transition-colors"
          >
            <Trash2 size={16} />
            Clear All Settings
          </button>

          <button
            onClick={handleSave}
            disabled={saveStatus === 'saving'}
            className={`flex items-center gap-2 px-6 py-2 rounded font-medium transition-all ${
              saveStatus === 'saved'
                ? 'bg-green-600 text-white'
                : saveStatus === 'error'
                ? 'bg-red-600 text-white'
                : 'bg-[#C6A664] hover:bg-[#b09050] text-[#0D0E12]'
            }`}
          >
            {saveStatus === 'saved' ? (
              <>
                <CheckCircle size={16} />
                Saved!
              </>
            ) : saveStatus === 'error' ? (
              <>
                <AlertCircle size={16} />
                Error
              </>
            ) : (
              <>
                <Save size={16} />
                {saveStatus === 'saving' ? 'Saving...' : 'Save Settings'}
              </>
            )}
          </button>
        </div>

        {/* Privacy Notice */}
        <div className="mt-6 p-4 bg-[#282A30] border border-gray-700 rounded">
          <p className="text-xs text-gray-400">
            <strong className="text-gray-300">Privacy Notice:</strong> All settings and API keys are stored
            locally in your browser's localStorage. They are never sent to Corevantis servers. Your API keys
            are only used to communicate directly with the respective AI providers.
          </p>
        </div>
      </div>
    </div>
  );
};
