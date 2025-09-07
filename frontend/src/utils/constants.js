// Application constants for PeerAid

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  WS_URL: process.env.REACT_APP_WS_URL || 'ws://localhost:8000',
  TIMEOUT: 30000, // 30 seconds
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000 // 1 second
};

// Application Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  CHAT: '/chat',
  HELPER_QUIZ: '/helper-quiz',
  PROFILE: '/profile',
  HELP: '/help'
};

// Post Categories
export const POST_CATEGORIES = {
  ACADEMIC: {
    value: 'academic',
    label: 'Academic',
    icon: '📚',
    color: 'blue',
    description: 'Study help, course questions, exam stress'
  },
  MENTAL_HEALTH: {
    value: 'mental_health',
    label: 'Mental Health',
    icon: '🧠',
    color: 'green',
    description: 'Anxiety, depression, stress, emotional support'
  },
  CAREER: {
    value: 'career',
    label: 'Career',
    icon: '💼',
    color: 'purple',
    description: 'Job search, internships, career guidance'
  },
  RELATIONSHIPS: {
    value: 'relationships',
    label: 'Relationships',
    icon: '❤️',
    color: 'pink',
    description: 'Family, friends, dating, social issues'
  },
  FINANCIAL: {
    value: 'financial',
    label: 'Financial',
    icon: '💰',
    color: 'yellow',
    description: 'Student loans, budgeting, money management'
  },
  GENERAL: {
    value: 'general',
    label: 'General',
    icon: '💬',
    color: 'gray',
    description: 'Other topics and general support'
  }
};

// Helper Quiz Configuration
export const QUIZ_CONFIG = {
  PASSING_SCORE: 70,
  TOTAL_QUESTIONS: 10,
  TIME_LIMIT: 600000, // 10 minutes in milliseconds
  RETAKE_COOLDOWN: 86400000, // 24 hours in milliseconds
  MAX_ATTEMPTS_PER_DAY: 3
};

// Chat Settings
export const CHAT_CONFIG = {
  MAX_MESSAGE_LENGTH: 2000,
  TYPING_TIMEOUT: 3000, // 3 seconds
  CONNECTION_TIMEOUT: 10000, // 10 seconds
  HEARTBEAT_INTERVAL: 30000, // 30 seconds
  MAX_RECONNECT_ATTEMPTS: 5,
  RECONNECT_DELAY_BASE: 1000, // 1 second
  MAX_RECONNECT_DELAY: 30000, // 30 seconds
  MESSAGE_HISTORY_LIMIT: 100,
  FILE_UPLOAD_MAX_SIZE: 10485760, // 10MB
  SUPPORTED_FILE_TYPES: ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.doc', '.docx']
};

// User Status
export const USER_STATUS = {
  ONLINE: 'online',
  OFFLINE: 'offline',
  AWAY: 'away',
  BUSY: 'busy',
  INVISIBLE: 'invisible'
};

// Message Types
export const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  FILE: 'file',
  SYSTEM: 'system',
  CRISIS_ALERT: 'crisis_alert',
  MODERATION_WARNING: 'moderation_warning'
};

// Risk Levels
export const RISK_LEVELS = {
  LOW: {
    value: 'low',
    label: 'Low Risk',
    color: 'green',
    priority: 1
  },
  MEDIUM: {
    value: 'medium',
    label: 'Medium Risk',
    color: 'yellow',
    priority: 2
  },
  HIGH: {
    value: 'high',
    label: 'High Risk',
    color: 'red',
    priority: 3
  },
  CRISIS: {
    value: 'crisis',
    label: 'Crisis',
    color: 'red',
    priority: 4
  }
};

// Crisis Keywords for AI Moderation
export const CRISIS_KEYWORDS = [
  'suicide', 'kill myself', 'end it all', 'want to die', 'hurt myself',
  'self harm', 'cutting', 'overdose', 'jump off', 'hanging',
  'worthless', 'hopeless', 'can\'t go on', 'better off dead',
  'no point living', 'end the pain', 'final goodbye'
];

// Crisis Resources
export const CRISIS_RESOURCES = {
  NATIONAL_SUICIDE_PREVENTION: {
    name: 'National Suicide Prevention Lifeline',
    phone: '988',
    text: 'Call 988',
    url: 'https://suicidepreventionlifeline.org/',
    available: '24/7'
  },
  CRISIS_TEXT_LINE: {
    name: 'Crisis Text Line',
    phone: '741741',
    text: 'Text HOME to 741741',
    url: 'https://www.crisistextline.org/',
    available: '24/7'
  },
  EMERGENCY_SERVICES: {
    name: 'Emergency Services',
    phone: '911',
    text: 'Call 911',
    available: '24/7'
  },
  SAMHSA_HELPLINE: {
    name: 'SAMHSA National Helpline',
    phone: '1-800-662-4357',
    text: '1-800-662-HELP (4357)',
    url: 'https://www.samhsa.gov/find-help/national-helpline',
    available: '24/7'
  }
};

// Helper Badge Levels
export const HELPER_BADGES = {
  NOVICE: {
    level: 1,
    name: 'Novice Helper',
    icon: '🌱',
    color: 'green',
    requirements: {
      sessions: 0,
      rating: 0,
      hours: 0
    }
  },
  EXPERIENCED: {
    level: 2,
    name: 'Experienced Helper',
    icon: '🌿',
    color: 'blue',
    requirements: {
      sessions: 10,
      rating: 4.0,
      hours: 20
    }
  },
  EXPERT: {
    level: 3,
    name: 'Expert Helper',
    icon: '🌳',
    color: 'purple',
    requirements: {
      sessions: 50,
      rating: 4.5,
      hours: 100
    }
  },
  MENTOR: {
    level: 4,
    name: 'Mentor',
    icon: '👑',
    color: 'gold',
    requirements: {
      sessions: 100,
      rating: 4.8,
      hours: 200
    }
  }
};

// Notification Types
export const NOTIFICATION_TYPES = {
  NEW_MESSAGE: 'new_message',
  CHAT_REQUEST: 'chat_request',
  HELPER_VERIFICATION: 'helper_verification',
  SYSTEM_ALERT: 'system_alert',
  CRISIS_ALERT: 'crisis_alert',
  MAINTENANCE: 'maintenance'
};

// Local Storage Keys
export const STORAGE_KEYS = {
  USER_TOKEN: 'peeraid_token',
  USER_ID: 'peeraid_user_id',
  ANONYMOUS_ID: 'peeraid_anonymous_id',
  HELPER_STATUS: 'peeraid_helper_status',
  CHAT_PREFERENCES: 'peeraid_chat_prefs',
  NOTIFICATION_SETTINGS: 'peeraid_notifications',
  THEME_PREFERENCE: 'peeraid_theme',
  LAST_ACTIVITY: 'peeraid_last_activity'
};

// Theme Configuration
export const THEME_CONFIG = {
  LIGHT: {
    name: 'light',
    displayName: 'Light Mode',
    colors: {
      primary: '#3B82F6',
      secondary: '#6B7280',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      background: '#F9FAFB',
      surface: '#FFFFFF'
    }
  },
  DARK: {
    name: 'dark',
    displayName: 'Dark Mode',
    colors: {
      primary: '#60A5FA',
      secondary: '#9CA3AF',
      success: '#34D399',
      warning: '#FBBF24',
      error: '#F87171',
      background: '#111827',
      surface: '#1F2937'
    }
  }
};

// Validation Rules
export const VALIDATION_RULES = {
  EMAIL: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Please enter a valid email address'
  },
  PASSWORD: {
    minLength: 6,
    pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]/,
    message: 'Password must be at least 6 characters with letters and numbers'
  },
  POST_TITLE: {
    minLength: 5,
    maxLength: 200,
    message: 'Title must be between 5 and 200 characters'
  },
  POST_CONTENT: {
    minLength: 10,
    maxLength: 2000,
    message: 'Content must be between 10 and 2000 characters'
  },
  ANONYMOUS_ID: {
    pattern: /^[a-zA-Z0-9_]+$/,
    message: 'Anonymous ID can only contain letters, numbers, and underscores'
  }
};

// Feature Flags
export const FEATURE_FLAGS = {
  ENABLE_PUSH_NOTIFICATIONS: process.env.REACT_APP_ENABLE_PUSH_NOTIFICATIONS === 'true',
  ENABLE_VOICE_MESSAGES: process.env.REACT_APP_ENABLE_VOICE_MESSAGES === 'true',
  ENABLE_FILE_SHARING: process.env.REACT_APP_ENABLE_FILE_SHARING === 'true',
  ENABLE_VIDEO_CHAT: process.env.REACT_APP_ENABLE_VIDEO_CHAT === 'true',
  ENABLE_ANALYTICS: process.env.REACT_APP_ENABLE_ANALYTICS === 'true',
  ENABLE_DEBUG_MODE: process.env.NODE_ENV === 'development'
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection and try again.',
  SERVER_ERROR: 'Server error. Please try again later.',
  AUTHENTICATION_FAILED: 'Authentication failed. Please log in again.',
  PERMISSION_DENIED: 'You don\'t have permission to perform this action.',
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please wait before trying again.',
  INVALID_INPUT: 'Please check your input and try again.',
  CHAT_UNAVAILABLE: 'Chat service is temporarily unavailable.',
  FILE_TOO_LARGE: 'File is too large. Maximum size is 10MB.',
  UNSUPPORTED_FILE_TYPE: 'Unsupported file type.',
  CONNECTION_LOST: 'Connection lost. Attempting to reconnect...',
  QUIZ_ALREADY_TAKEN: 'You have already taken the quiz today. Please try again tomorrow.'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  REGISTRATION_SUCCESS: 'Account created successfully! Welcome to PeerAid.',
  LOGIN_SUCCESS: 'Welcome back to PeerAid!',
  POST_CREATED: 'Your post has been shared anonymously.',
  CHAT_STARTED: 'Chat session started. A helper will join soon.',
  HELPER_VERIFIED: 'Congratulations! You are now a verified helper.',
  MESSAGE_SENT: 'Message sent successfully.',
  PROFILE_UPDATED: 'Profile updated successfully.',
  PASSWORD_CHANGED: 'Password changed successfully.'
};

// Application Metadata
export const APP_METADATA = {
  NAME: 'PeerAid',
  VERSION: '2.0.0',
  DESCRIPTION: 'Anonymous Student Guidance Platform with AI Safety Monitoring',
  AUTHOR: 'PeerAid Team',
  SUPPORT_EMAIL: 'support@peeraid.com',
  PRIVACY_POLICY_URL: '/privacy-policy',
  TERMS_OF_SERVICE_URL: '/terms-of-service',
  GITHUB_URL: 'https://github.com/peeraid/peeraid',
  DOCUMENTATION_URL: 'https://docs.peeraid.com'
};

// Export all categories as an array for easier iteration
export const CATEGORIES_ARRAY = Object.values(POST_CATEGORIES);
export const HELPER_BADGES_ARRAY = Object.values(HELPER_BADGES);
export const CRISIS_RESOURCES_ARRAY = Object.values(CRISIS_RESOURCES);

// Utility function to get category by value
export const getCategoryByValue = (value) => {
  return Object.values(POST_CATEGORIES).find(cat => cat.value === value) || POST_CATEGORIES.GENERAL;
};

// Utility function to get badge by level
export const getBadgeByLevel = (level) => {
  return Object.values(HELPER_BADGES).find(badge => badge.level === level) || HELPER_BADGES.NOVICE;
};

// Utility function to format time
export const formatTime = (timestamp) => {
  const now = new Date();
  const time = new Date(timestamp);
  const diffMs = now - time;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return time.toLocaleDateString();
};

// Utility function to validate email
export const validateEmail = (email) => {
  return VALIDATION_RULES.EMAIL.pattern.test(email);
};

// Utility function to validate password
export const validatePassword = (password) => {
  return password.length >= VALIDATION_RULES.PASSWORD.minLength;
};

// Utility function to check if content contains crisis keywords
export const containsCrisisKeywords = (content) => {
  const text = content.toLowerCase();
  return CRISIS_KEYWORDS.some(keyword => text.includes(keyword.toLowerCase()));
};

// Default export object
const constants = {
  API_CONFIG,
  ROUTES,
  POST_CATEGORIES,
  QUIZ_CONFIG,
  CHAT_CONFIG,
  USER_STATUS,
  MESSAGE_TYPES,
  RISK_LEVELS,
  CRISIS_KEYWORDS,
  CRISIS_RESOURCES,
  HELPER_BADGES,
  NOTIFICATION_TYPES,
  STORAGE_KEYS,
  THEME_CONFIG,
  VALIDATION_RULES,
  FEATURE_FLAGS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  APP_METADATA
};

export default constants;