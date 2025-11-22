/**
 * Google Drive Integration Service
 * Handles file upload and download to/from Google Drive
 */

import { getGoogleDriveCredentials } from './settingsService';

// Google Drive API configuration
const DISCOVERY_DOCS = ['https://www.googleapis.com/discovery/v1/apis/drive/v3/rest'];
const SCOPES = 'https://www.googleapis.com/auth/drive.file';

let gapiInited = false;
let gisInited = false;
let tokenClient: any;

/**
 * Initialize Google API client
 */
export const initializeGoogleDrive = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Load the Google API script
    if (typeof gapi === 'undefined') {
      const script = document.createElement('script');
      script.src = 'https://apis.google.com/js/api.js';
      script.onload = () => initGapi().then(resolve).catch(reject);
      script.onerror = () => reject(new Error('Failed to load Google API'));
      document.body.appendChild(script);
    } else {
      initGapi().then(resolve).catch(reject);
    }
  });
};

const initGapi = async () => {
  const { clientId, apiKey } = getGoogleDriveCredentials();

  if (!clientId || !apiKey) {
    throw new Error('Google Drive credentials not configured. Please add them in the Settings tab.');
  }

  await new Promise((resolve) => {
    gapi.load('client', resolve);
  });

  await gapi.client.init({
    apiKey: apiKey,
    discoveryDocs: DISCOVERY_DOCS,
  });

  gapiInited = true;

  // Load GIS (Google Identity Services)
  await loadGIS();
};

const loadGIS = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    const { clientId } = getGoogleDriveCredentials();

    if (typeof google === 'undefined') {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onload = () => {
        tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: SCOPES,
          callback: '', // Will be defined when needed
        });
        gisInited = true;
        resolve();
      };
      script.onerror = () => reject(new Error('Failed to load Google Identity Services'));
      document.body.appendChild(script);
    } else {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPES,
        callback: '',
      });
      gisInited = true;
      resolve();
    }
  });
};

/**
 * Authenticate user with Google
 */
export const authenticateGoogleDrive = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!gapiInited || !gisInited) {
      reject(new Error('Google Drive not initialized'));
      return;
    }

    tokenClient.callback = async (resp: any) => {
      if (resp.error !== undefined) {
        reject(resp);
      } else {
        resolve();
      }
    };

    if (gapi.client.getToken() === null) {
      tokenClient.requestAccessToken({ prompt: 'consent' });
    } else {
      tokenClient.requestAccessToken({ prompt: '' });
    }
  });
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = (): boolean => {
  return gapi?.client?.getToken() !== null && gapi?.client?.getToken() !== undefined;
};

/**
 * Sign out from Google Drive
 */
export const signOutGoogleDrive = () => {
  const token = gapi.client.getToken();
  if (token !== null) {
    google.accounts.oauth2.revoke(token.access_token);
    gapi.client.setToken(null);
  }
};

/**
 * Upload file to Google Drive
 */
export const uploadToGoogleDrive = async (
  fileName: string,
  fileContent: Blob,
  mimeType: string
): Promise<string> => {
  if (!isAuthenticated()) {
    await authenticateGoogleDrive();
  }

  const metadata = {
    name: fileName,
    mimeType: mimeType,
  };

  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', fileContent);

  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: new Headers({ Authorization: 'Bearer ' + gapi.client.getToken().access_token }),
    body: form,
  });

  const result = await response.json();
  return result.id;
};

/**
 * List files from Google Drive
 */
export const listGoogleDriveFiles = async (mimeType?: string): Promise<any[]> => {
  if (!isAuthenticated()) {
    await authenticateGoogleDrive();
  }

  let query = "trashed=false";
  if (mimeType) {
    query += ` and mimeType='${mimeType}'`;
  }

  const response = await gapi.client.drive.files.list({
    pageSize: 100,
    fields: 'files(id, name, mimeType, modifiedTime, size)',
    q: query,
    orderBy: 'modifiedTime desc'
  });

  return response.result.files || [];
};

/**
 * Download file from Google Drive
 */
export const downloadFromGoogleDrive = async (fileId: string): Promise<Blob> => {
  if (!isAuthenticated()) {
    await authenticateGoogleDrive();
  }

  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: new Headers({ Authorization: 'Bearer ' + gapi.client.getToken().access_token }),
  });

  return await response.blob();
};

/**
 * Delete file from Google Drive
 */
export const deleteFromGoogleDrive = async (fileId: string): Promise<void> => {
  if (!isAuthenticated()) {
    await authenticateGoogleDrive();
  }

  await gapi.client.drive.files.delete({
    fileId: fileId,
  });
};

// Type declarations for Google APIs
declare const gapi: any;
declare const google: any;
