import React, { useState, useEffect } from 'react';
import { Cloud, CloudOff, Upload, Download, FolderOpen } from 'lucide-react';
import {
  initializeGoogleDrive,
  authenticateGoogleDrive,
  isAuthenticated,
  signOutGoogleDrive,
  uploadToGoogleDrive,
  listGoogleDriveFiles,
  downloadFromGoogleDrive
} from '../services/googleDriveService';

interface GoogleDriveButtonProps {
  onFileSelect?: (fileContent: string, fileName: string) => void;
  uploadFile?: () => Promise<{ fileName: string; content: Blob; mimeType: string }>;
}

export const GoogleDriveButton: React.FC<GoogleDriveButtonProps> = ({
  onFileSelect,
  uploadFile
}) => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [files, setFiles] = useState<any[]>([]);
  const [showFilePicker, setShowFilePicker] = useState(false);

  useEffect(() => {
    initializeGoogleDrive().catch(console.error);
  }, []);

  const handleAuth = async () => {
    try {
      setLoading(true);
      await authenticateGoogleDrive();
      setAuthenticated(isAuthenticated());
    } catch (error) {
      console.error('Auth failed:', error);
      alert('Failed to authenticate with Google Drive');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    signOutGoogleDrive();
    setAuthenticated(false);
    setShowMenu(false);
  };

  const handleUpload = async () => {
    if (!uploadFile) return;

    try {
      setLoading(true);
      const { fileName, content, mimeType } = await uploadFile();
      const fileId = await uploadToGoogleDrive(fileName, content, mimeType);
      alert(`File uploaded successfully to Google Drive!`);
      setShowMenu(false);
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload to Google Drive');
    } finally {
      setLoading(false);
    }
  };

  const handleShowFiles = async () => {
    try {
      setLoading(true);
      const driveFiles = await listGoogleDriveFiles();
      setFiles(driveFiles);
      setShowFilePicker(true);
    } catch (error) {
      console.error('Failed to list files:', error);
      alert('Failed to list files from Google Drive');
    } finally {
      setLoading(false);
    }
  };

  const handleFileDownload = async (fileId: string, fileName: string, mimeType: string) => {
    try {
      setLoading(true);
      const blob = await downloadFromGoogleDrive(fileId);

      // Convert blob to text if it's a text-based file
      if (mimeType.includes('text') || mimeType.includes('json') || fileName.endsWith('.xer')) {
        const text = await blob.text();
        if (onFileSelect) {
          onFileSelect(text, fileName);
        }
      } else {
        // For binary files, create download link
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(url);
      }

      setShowFilePicker(false);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download file from Google Drive');
    } finally {
      setLoading(false);
    }
  };

  if (!authenticated) {
    return (
      <button
        onClick={handleAuth}
        disabled={loading}
        className="flex items-center gap-2 px-3 py-2 bg-[#4285f4] hover:bg-[#357ae8] text-white rounded text-sm font-medium transition-colors disabled:opacity-50"
      >
        <Cloud size={16} />
        {loading ? 'Connecting...' : 'Connect Google Drive'}
      </button>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="flex items-center gap-2 px-3 py-2 bg-[#4285f4] hover:bg-[#357ae8] text-white rounded text-sm font-medium transition-colors"
      >
        <Cloud size={16} />
        Google Drive
      </button>

      {showMenu && (
        <div className="absolute right-0 mt-2 w-56 bg-[#282A30] border border-gray-700 rounded shadow-xl z-50">
          <div className="p-1">
            {uploadFile && (
              <button
                onClick={handleUpload}
                disabled={loading}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-[#006FBB] hover:text-white rounded transition-colors text-left disabled:opacity-50"
              >
                <Upload size={16} />
                Upload to Drive
              </button>
            )}

            {onFileSelect && (
              <button
                onClick={handleShowFiles}
                disabled={loading}
                className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-[#006FBB] hover:text-white rounded transition-colors text-left disabled:opacity-50"
              >
                <FolderOpen size={16} />
                Open from Drive
              </button>
            )}

            <button
              onClick={handleSignOut}
              className="w-full flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-red-600 hover:text-white rounded transition-colors text-left"
            >
              <CloudOff size={16} />
              Disconnect
            </button>
          </div>
        </div>
      )}

      {/* File Picker Modal */}
      {showFilePicker && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowFilePicker(false)}>
          <div className="bg-[#282A30] rounded-lg border border-gray-700 p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-[#E5E6EA] mb-4">Select File from Google Drive</h3>

            <div className="flex-1 overflow-y-auto">
              {files.length === 0 ? (
                <p className="text-gray-400 text-center py-8">No files found in Google Drive</p>
              ) : (
                <div className="space-y-2">
                  {files.map(file => (
                    <button
                      key={file.id}
                      onClick={() => handleFileDownload(file.id, file.name, file.mimeType)}
                      className="w-full flex items-center justify-between p-3 bg-[#1A1C23] hover:bg-[#006FBB] rounded transition-colors text-left"
                    >
                      <div className="flex-1">
                        <p className="text-[#E5E6EA] text-sm font-medium">{file.name}</p>
                        <p className="text-gray-400 text-xs mt-1">
                          {new Date(file.modifiedTime).toLocaleDateString()} • {(file.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                      <Download size={16} className="text-gray-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setShowFilePicker(false)}
              className="mt-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
