// Constants 
/**
 * Application constants
 */

// User roles
const USER_ROLES = {
  PATIENT: 'patient',
  DOCTOR: 'doctor',
  ADMIN: 'admin'
};

// Queue status
const QUEUE_STATUS = {
  WAITING: 'waiting',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

// Consultation modes
const CONSULTATION_MODES = {
  VIDEO: 'video',
  CHAT: 'chat',
  AUDIO: 'audio'
};

// Emergency levels
const EMERGENCY_LEVELS = {
  CRITICAL: 5,
  HIGH: 4,
  MEDIUM: 3,
  LOW: 2,
  ROUTINE: 1
};

// Severity thresholds
const SEVERITY_THRESHOLDS = {
  CRITICAL: 8,
  URGENT: 6,
  PRIORITY: 4,
  STANDARD: 0
};

// Specializations
const SPECIALIZATIONS = [
  'Cardiology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'Dermatology',
  'Psychiatry',
  'General Medicine',
  'Gynecology'
];

// Symptom to specialization mapping
const SYMPTOM_SPECIALIZATION_MAP = {
  'chest pain': 'Cardiology',
  'heart': 'Cardiology',
  'palpitations': 'Cardiology',
  'headache': 'Neurology',
  'dizziness': 'Neurology',
  'seizure': 'Neurology',
  'child': 'Pediatrics',
  'baby': 'Pediatrics',
  'bone': 'Orthopedics',
  'joint': 'Orthopedics',
  'fracture': 'Orthopedics',
  'skin': 'Dermatology',
  'rash': 'Dermatology',
  'anxiety': 'Psychiatry',
  'depression': 'Psychiatry',
  'fever': 'General Medicine',
  'cold': 'General Medicine',
  'cough': 'General Medicine'
};

// Priority weights
const PRIORITY_WEIGHTS = {
  SEVERITY: 0.40,
  WAITING_TIME: 0.30,
  DOCTOR_MATCH: 0.20,
  CONSULTATION_TIME: 0.10
};

// Aging factor (priority increase per minute)
const AGING_FACTOR = 0.05;

// Max wait time before fairness boost (minutes)
const MAX_WAIT_TIME = 60;

// JWT expiration
const JWT_EXPIRE = '7d';

// API endpoints
const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    LOGOUT: '/api/auth/logout'
  },
  PATIENTS: {
    ADD: '/api/patients/add',
    QUEUE: '/api/patients/queue',
    HISTORY: '/api/patients/history'
  },
  DOCTORS: {
    LIST: '/api/doctors',
    STATUS: '/api/doctors/status',
    ASSIGN: '/api/doctors/assign'
  },
  QUEUE: {
    CURRENT: '/api/queue',
    REORDER: '/api/queue/reorder',
    STATS: '/api/queue/stats'
  },
  SIMULATION: {
    RUN: '/api/simulation/run',
    RESULTS: '/api/simulation/results'
  }
};

// Socket events
const SOCKET_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  AUTHENTICATE: 'authenticate',
  QUEUE_UPDATED: 'queue-updated',
  WAIT_TIME_UPDATE: 'wait-time-update',
  DOCTOR_STATUS_CHANGE: 'doctor-status-change',
  CONSULTATION_START: 'consultation-start',
  CONSULTATION_END: 'consultation-end',
  EMERGENCY_OVERRIDE: 'emergency-override',
  ALERT_DOCTOR_INACTION: 'alert-doctor-inaction'
};

module.exports = {
  USER_ROLES,
  QUEUE_STATUS,
  CONSULTATION_MODES,
  EMERGENCY_LEVELS,
  SEVERITY_THRESHOLDS,
  SPECIALIZATIONS,
  SYMPTOM_SPECIALIZATION_MAP,
  PRIORITY_WEIGHTS,
  AGING_FACTOR,
  MAX_WAIT_TIME,
  JWT_EXPIRE,
  API_ENDPOINTS,
  SOCKET_EVENTS
};