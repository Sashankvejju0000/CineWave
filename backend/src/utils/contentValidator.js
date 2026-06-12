/**
 * Video Content Validation Utility
 * Enforces BRD business rules for video uploads
 */

// Business Rules from BRD
const BUSINESS_RULES = {
  maxVideoLength: 12 * 60 * 60, // 12 hours in seconds
  maxFileSize: 128 * 1024 * 1024 * 1024, // 128GB in bytes
  supportedFormats: ['mp4', 'mov', 'avi', 'webm', 'mkv'],
  minimumQuality: '720p',
  maximumQuality: '4k',
  minAge: 13,
  monetizationThreshold: 1000, // subscribers
  contentReviewPeriod: 24 * 60 * 60 * 1000, // 24 hours in ms
  maxUploadsPerDay: 100,
  maxPlaylists: 100,
  maxDownloads: 100,
  storageLimitPerUser: 50 * 1024 * 1024 * 1024 // 50GB in bytes
};

// Validate video metadata
function validateVideoMetadata(metadata) {
  const errors = [];

  // Title
  if (!metadata.title || metadata.title.trim().length === 0) {
    errors.push('Video title is required');
  } else if (metadata.title.length > 200) {
    errors.push('Video title must be less than 200 characters');
  }

  // Description
  if (metadata.description && metadata.description.length > 5000) {
    errors.push('Video description must be less than 5000 characters');
  }

  // Category
  if (!metadata.category || metadata.category.trim().length === 0) {
    errors.push('Video category is required');
  }

  return { valid: errors.length === 0, errors };
}

// Validate video file
function validateVideoFile(fileInfo) {
  const errors = [];

  // Check file size
  if (fileInfo.size > BUSINESS_RULES.maxFileSize) {
    errors.push(`File size exceeds maximum of 128GB`);
  }

  // Check file format
  const format = fileInfo.name.split('.').pop().toLowerCase();
  if (!BUSINESS_RULES.supportedFormats.includes(format)) {
    errors.push(`Unsupported video format. Supported formats: ${BUSINESS_RULES.supportedFormats.join(', ')}`);
  }

  // Check video duration if available
  if (fileInfo.duration) {
    if (fileInfo.duration > BUSINESS_RULES.maxVideoLength) {
      errors.push(`Video duration exceeds maximum of 12 hours`);
    }
  }

  return { valid: errors.length === 0, errors };
}

// Check age restriction (13+)
function validateUserAge(birthDate) {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return age >= BUSINESS_RULES.minAge;
}

// Check if user can monetize
function canUserMonetize(subscriberCount) {
  return subscriberCount >= BUSINESS_RULES.monetizationThreshold;
}

// Check upload frequency
function validateUploadFrequency(uploadsToday) {
  const canUpload = uploadsToday < BUSINESS_RULES.maxUploadsPerDay;
  const remaining = BUSINESS_RULES.maxUploadsPerDay - uploadsToday;

  return { canUpload, remaining, limit: BUSINESS_RULES.maxUploadsPerDay };
}

// Check storage limit
function validateStorageLimit(currentUsage, fileSize) {
  const available = BUSINESS_RULES.storageLimitPerUser - currentUsage;
  const hasSpace = available >= fileSize;

  return { hasSpace, available, required: fileSize, limit: BUSINESS_RULES.storageLimitPerUser };
}

// Get content review status
function getContentReviewStatus(uploadTime) {
  const now = Date.now();
  const reviewEndTime = uploadTime + BUSINESS_RULES.contentReviewPeriod;
  const isUnderReview = now < reviewEndTime;
  const minutesRemaining = isUnderReview ? Math.ceil((reviewEndTime - now) / 60000) : 0;

  return { isUnderReview, minutesRemaining, reviewPeriodHours: 24 };
}

// Validate quality
function validateQualityOption(quality) {
  const validQualities = ['360p', '480p', '720p', '1080p', '4k'];
  return validQualities.includes(quality);
}

// Validate playlist
function validatePlaylist(playlistData) {
  const errors = [];

  if (!playlistData.name || playlistData.name.trim().length === 0) {
    errors.push('Playlist name is required');
  } else if (playlistData.name.length > 100) {
    errors.push('Playlist name must be less than 100 characters');
  }

  if (playlistData.description && playlistData.description.length > 500) {
    errors.push('Playlist description must be less than 500 characters');
  }

  return { valid: errors.length === 0, errors };
}

module.exports = {
  BUSINESS_RULES,
  validateVideoMetadata,
  validateVideoFile,
  validateUserAge,
  canUserMonetize,
  validateUploadFrequency,
  validateStorageLimit,
  getContentReviewStatus,
  validateQualityOption,
  validatePlaylist
};
