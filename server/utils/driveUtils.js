/**
 * Utility functions for Google Drive integration
 */

/**
 * Convert a Google Drive sharing link to a direct download link
 * @param {string} driveUrl - The Google Drive sharing URL
 * @returns {string} Direct download URL
 */
export function convertToDriveDirectLink(driveUrl) {
  // Handle different Google Drive URL formats
  let fileId = '';
  
  // Format: https://drive.google.com/file/d/{fileId}/view
  if (driveUrl.includes('/file/d/')) {
    fileId = driveUrl.split('/file/d/')[1].split('/')[0];
  } 
  // Format: https://drive.google.com/open?id={fileId}
  else if (driveUrl.includes('open?id=')) {
    fileId = driveUrl.split('open?id=')[1].split('&')[0];
  }
  // Format: https://docs.google.com/document/d/{fileId}/edit
  else if (driveUrl.match(/\/d\/([^\/]+)/)) {
    const match = driveUrl.match(/\/d\/([^\/]+)/);
    fileId = match ? match[1] : '';
  }
  
  if (!fileId) {
    throw new Error('Invalid Google Drive URL format');
  }
  
  // Return direct download link
  return `https://drive.google.com/uc?export=download&id=${fileId}`;
}

/**
 * Check if a URL is a Google Drive URL
 * @param {string} url - The URL to check
 * @returns {boolean} True if it's a Google Drive URL
 */
export function isGoogleDriveUrl(url) {
  return url.includes('drive.google.com') || 
         url.includes('docs.google.com');
}

/**
 * Process URLs in project data to convert Google Drive links to direct download links
 * @param {Object} projectData - The project data object
 * @returns {Object} Updated project data with direct download links
 */
export function processProjectUrls(projectData) {
  const updatedData = { ...projectData };
  
  // Convert image URL if it's a Google Drive link
  if (updatedData.imageUrl && isGoogleDriveUrl(updatedData.imageUrl)) {
    updatedData.imageUrl = convertToDriveDirectLink(updatedData.imageUrl);
  }
  
  // Convert zip URL if it's a Google Drive link
  if (updatedData.zipUrl && isGoogleDriveUrl(updatedData.zipUrl)) {
    updatedData.zipUrl = convertToDriveDirectLink(updatedData.zipUrl);
  }
  
  return updatedData;
}