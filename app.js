// FORGE Athletics - Comprehensive Training Application
// Version 1.0.0

const { useState, useEffect, useRef, useCallback, useMemo } = React;

// ==================== DATABASE & STORAGE ====================

const DB_NAME = 'ForgeAthleticsDB';
const DB_VERSION = 1;

const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // Exercises store
      if (!db.objectStoreNames.contains('exercises')) {
        const exerciseStore = db.createObjectStore('exercises', { keyPath: 'id' });
        exerciseStore.createIndex('category', 'category', { unique: false });
        exerciseStore.createIndex('movementPattern', 'movementPattern', { unique: false });
      }
      
      // Workouts store
      if (!db.objectStoreNames.contains('workouts')) {
        const workoutStore = db.createObjectStore('workouts', { keyPath: 'id' });
        workoutStore.createIndex('date', 'date', { unique: false });
      }
      
      // Measurements store
      if (!db.objectStoreNames.contains('measurements')) {
        const measurementStore = db.createObjectStore('measurements', { keyPath: 'id' });
        measurementStore.createIndex('date', 'date', { unique: false });
      }
      
      // Nutrition store
      if (!db.objectStoreNames.contains('nutrition')) {
        const nutritionStore = db.createObjectStore('nutrition', { keyPath: 'id' });
        nutritionStore.createIndex('date', 'date', { unique: false });
      }
      
      // Photos store
      if (!db.objectStoreNames.contains('photos')) {
        const photoStore = db.createObjectStore('photos', { keyPath: 'id' });
        photoStore.createIndex('date', 'date', { unique: false });
      }
      
      // Programs store
      if (!db.objectStoreNames.contains('programs')) {
        db.createObjectStore('programs', { keyPath: 'id' });
      }
      
      // Goals store
      if (!db.objectStoreNames.contains('goals')) {
        db.createObjectStore('goals', { keyPath: 'id' });
      }
      
      // Wearable data store
      if (!db.objectStoreNames.contains('wearableData')) {
        const wearableStore = db.createObjectStore('wearableData', { keyPath: 'id' });
        wearableStore.createIndex('date', 'date', { unique: false });
        wearableStore.createIndex('type', 'type', { unique: false });
      }
      
      // Settings store
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    };
  });
};

const dbOperation = async (storeName, mode, operation) => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    const request = operation(store);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
};

const storage = {
  async getAll(storeName) {
    return dbOperation(storeName, 'readonly', store => store.getAll());
  },
  async get(storeName, key) {
    return dbOperation(storeName, 'readonly', store => store.get(key));
  },
  async put(storeName, data) {
    return dbOperation(storeName, 'readwrite', store => store.put(data));
  },
  async delete(storeName, key) {
    return dbOperation(storeName, 'readwrite', store => store.delete(key));
  },
  async clear(storeName) {
    return dbOperation(storeName, 'readwrite', store => store.clear());
  }
};

// ==================== DEFAULT DATA ====================

const DEFAULT_EXERCISES = [
  // Push - Horizontal
  { id: 'bench-press', name: 'Barbell Bench Press', category: 'push', movementPattern: 'horizontal-push', muscleGroups: ['chest', 'triceps', 'front-delts'], equipment: 'barbell', isCompound: true },
  { id: 'incline-bench', name: 'Incline Barbell Press', category: 'push', movementPattern: 'horizontal-push', muscleGroups: ['upper-chest', 'triceps', 'front-delts'], equipment: 'barbell', isCompound: true },
  { id: 'db-bench', name: 'Dumbbell Bench Press', category: 'push', movementPattern: 'horizontal-push', muscleGroups: ['chest', 'triceps'], equipment: 'dumbbell', isCompound: true },
  { id: 'pushups', name: 'Push-Ups', category: 'push', movementPattern: 'horizontal-push', muscleGroups: ['chest', 'triceps', 'core'], equipment: 'bodyweight', isCompound: true },
  
  // Push - Vertical
  { id: 'ohp', name: 'Overhead Press', category: 'push', movementPattern: 'vertical-push', muscleGroups: ['shoulders', 'triceps'], equipment: 'barbell', isCompound: true },
  { id: 'db-shoulder-press', name: 'Dumbbell Shoulder Press', category: 'push', movementPattern: 'vertical-push', muscleGroups: ['shoulders', 'triceps'], equipment: 'dumbbell', isCompound: true },
  { id: 'lateral-raise', name: 'Lateral Raises', category: 'push', movementPattern: 'lateral-raise', muscleGroups: ['side-delts'], equipment: 'dumbbell', isCompound: false },
  
  // Pull - Horizontal
  { id: 'barbell-row', name: 'Barbell Row', category: 'pull', movementPattern: 'horizontal-pull', muscleGroups: ['lats', 'rhomboids', 'biceps'], equipment: 'barbell', isCompound: true },
  { id: 'cable-row', name: 'Seated Cable Row', category: 'pull', movementPattern: 'horizontal-pull', muscleGroups: ['lats', 'rhomboids', 'biceps'], equipment: 'cable', isCompound: true },
  { id: 'db-row', name: 'Dumbbell Row', category: 'pull', movementPattern: 'horizontal-pull', muscleGroups: ['lats', 'biceps'], equipment: 'dumbbell', isCompound: true },
  
  // Pull - Vertical
  { id: 'pullups', name: 'Pull-Ups', category: 'pull', movementPattern: 'vertical-pull', muscleGroups: ['lats', 'biceps', 'rear-delts'], equipment: 'bodyweight', isCompound: true },
  { id: 'lat-pulldown', name: 'Lat Pulldown', category: 'pull', movementPattern: 'vertical-pull', muscleGroups: ['lats', 'biceps'], equipment: 'cable', isCompound: true },
  { id: 'chinups', name: 'Chin-Ups', category: 'pull', movementPattern: 'vertical-pull', muscleGroups: ['lats', 'biceps'], equipment: 'bodyweight', isCompound: true },
  
  // Legs - Quad Dominant
  { id: 'squat', name: 'Barbell Back Squat', category: 'legs', movementPattern: 'squat', muscleGroups: ['quads', 'glutes', 'core'], equipment: 'barbell', isCompound: true },
  { id: 'front-squat', name: 'Front Squat', category: 'legs', movementPattern: 'squat', muscleGroups: ['quads', 'core'], equipment: 'barbell', isCompound: true },
  { id: 'leg-press', name: 'Leg Press', category: 'legs', movementPattern: 'squat', muscleGroups: ['quads', 'glutes'], equipment: 'machine', isCompound: true },
  { id: 'lunges', name: 'Walking Lunges', category: 'legs', movementPattern: 'lunge', muscleGroups: ['quads', 'glutes'], equipment: 'bodyweight', isCompound: true },
  { id: 'leg-extension', name: 'Leg Extension', category: 'legs', movementPattern: 'knee-extension', muscleGroups: ['quads'], equipment: 'machine', isCompound: false },
  
  // Legs - Hip Dominant
  { id: 'deadlift', name: 'Conventional Deadlift', category: 'legs', movementPattern: 'hip-hinge', muscleGroups: ['hamstrings', 'glutes', 'back', 'core'], equipment: 'barbell', isCompound: true },
  { id: 'rdl', name: 'Romanian Deadlift', category: 'legs', movementPattern: 'hip-hinge', muscleGroups: ['hamstrings', 'glutes'], equipment: 'barbell', isCompound: true },
  { id: 'hip-thrust', name: 'Barbell Hip Thrust', category: 'legs', movementPattern: 'hip-extension', muscleGroups: ['glutes', 'hamstrings'], equipment: 'barbell', isCompound: true },
  { id: 'leg-curl', name: 'Lying Leg Curl', category: 'legs', movementPattern: 'knee-flexion', muscleGroups: ['hamstrings'], equipment: 'machine', isCompound: false },
  
  // Arms
  { id: 'barbell-curl', name: 'Barbell Curl', category: 'arms', movementPattern: 'elbow-flexion', muscleGroups: ['biceps'], equipment: 'barbell', isCompound: false },
  { id: 'hammer-curl', name: 'Hammer Curls', category: 'arms', movementPattern: 'elbow-flexion', muscleGroups: ['biceps', 'brachialis'], equipment: 'dumbbell', isCompound: false },
  { id: 'tricep-pushdown', name: 'Tricep Pushdown', category: 'arms', movementPattern: 'elbow-extension', muscleGroups: ['triceps'], equipment: 'cable', isCompound: false },
  { id: 'skull-crushers', name: 'Skull Crushers', category: 'arms', movementPattern: 'elbow-extension', muscleGroups: ['triceps'], equipment: 'barbell', isCompound: false },
  
  // Core
  { id: 'plank', name: 'Plank', category: 'core', movementPattern: 'anti-extension', muscleGroups: ['core'], equipment: 'bodyweight', isCompound: false },
  { id: 'hanging-leg-raise', name: 'Hanging Leg Raise', category: 'core', movementPattern: 'hip-flexion', muscleGroups: ['abs', 'hip-flexors'], equipment: 'bodyweight', isCompound: false },
  { id: 'cable-crunch', name: 'Cable Crunch', category: 'core', movementPattern: 'spinal-flexion', muscleGroups: ['abs'], equipment: 'cable', isCompound: false },
  { id: 'ab-wheel', name: 'Ab Wheel Rollout', category: 'core', movementPattern: 'anti-extension', muscleGroups: ['abs', 'core'], equipment: 'other', isCompound: false },
  
  // MMA Specific
  { id: 'sprawls', name: 'Sprawls', category: 'mma', movementPattern: 'explosive', muscleGroups: ['full-body'], equipment: 'bodyweight', isCompound: true },
  { id: 'wrestling-shots', name: 'Wrestling Shots', category: 'mma', movementPattern: 'explosive', muscleGroups: ['legs', 'core'], equipment: 'bodyweight', isCompound: true },
  { id: 'heavy-bag', name: 'Heavy Bag Work', category: 'mma', movementPattern: 'striking', muscleGroups: ['full-body'], equipment: 'bag', isCompound: true },
  { id: 'shadowboxing', name: 'Shadowboxing', category: 'mma', movementPattern: 'striking', muscleGroups: ['shoulders', 'core'], equipment: 'bodyweight', isCompound: true },
  { id: 'neck-bridges', name: 'Neck Bridges', category: 'mma', movementPattern: 'neck', muscleGroups: ['neck'], equipment: 'bodyweight', isCompound: false },
  { id: 'grip-training', name: 'Grip Training', category: 'mma', movementPattern: 'grip', muscleGroups: ['forearms'], equipment: 'gripper', isCompound: false },
  
  // Conditioning
  { id: 'assault-bike', name: 'Assault Bike Intervals', category: 'conditioning', movementPattern: 'cardio', muscleGroups: ['full-body'], equipment: 'bike', isCompound: true },
  { id: 'rowing', name: 'Rowing Machine', category: 'conditioning', movementPattern: 'cardio', muscleGroups: ['full-body'], equipment: 'rower', isCompound: true },
  { id: 'battle-ropes', name: 'Battle Ropes', category: 'conditioning', movementPattern: 'cardio', muscleGroups: ['shoulders', 'core'], equipment: 'ropes', isCompound: true },
  { id: 'sled-push', name: 'Sled Push', category: 'conditioning', movementPattern: 'cardio', muscleGroups: ['legs', 'core'], equipment: 'sled', isCompound: true },
];

const VOLUME_LANDMARKS = {
  chest: { mev: 8, mav: 16, mrv: 22 },
  back: { mev: 8, mav: 16, mrv: 23 },
  shoulders: { mev: 6, mav: 16, mrv: 22 },
  quads: { mev: 6, mav: 14, mrv: 20 },
  hamstrings: { mev: 4, mav: 10, mrv: 16 },
  glutes: { mev: 0, mav: 8, mrv: 16 },
  biceps: { mev: 4, mav: 12, mrv: 20 },
  triceps: { mev: 4, mav: 10, mrv: 18 },
  core: { mev: 0, mav: 12, mrv: 20 },
};

const PLATE_WEIGHTS = {
  kg: [25, 20, 15, 10, 5, 2.5, 1.25],
  lbs: [45, 35, 25, 10, 5, 2.5]
};

const BARBELL_WEIGHTS = {
  kg: { standard: 20, olympic: 20, ez: 10, trap: 25 },
  lbs: { standard: 45, olympic: 45, ez: 25, trap: 55 }
};

// ==================== UTILITY FUNCTIONS ====================

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const formatDate = (date) => {
  const d = new Date(date);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

const calculateE1RM = (weight, reps, formula = 'epley') => {
  if (reps === 1) return weight;
  switch (formula) {
    case 'epley': return weight * (1 + reps / 30);
    case 'brzycki': return weight * (36 / (37 - reps));
    case 'mayhew': return (100 * weight) / (52.2 + 41.9 * Math.exp(-0.055 * reps));
    default: return weight * (1 + reps / 30);
  }
};

const calculatePlates = (targetWeight, barbellWeight, unit, availablePlates) => {
  const perSide = (targetWeight - barbellWeight) / 2;
  if (perSide <= 0) return [];
  
  const plates = [];
  let remaining = perSide;
  const sortedPlates = [...availablePlates].sort((a, b) => b - a);
  
  for (const plate of sortedPlates) {
    while (remaining >= plate) {
      plates.push(plate);
      remaining -= plate;
    }
  }
  
  return plates;
};

const calculateACWR = (workouts, days = 28) => {
  const now = new Date();
  const acute = workouts.filter(w => {
    const daysDiff = (now - new Date(w.date)) / (1000 * 60 * 60 * 24);
    return daysDiff <= 7;
  }).reduce((sum, w) => sum + (w.totalVolume || 0), 0);
  
  const chronic = workouts.filter(w => {
    const daysDiff = (now - new Date(w.date)) / (1000 * 60 * 60 * 24);
    return daysDiff <= days;
  }).reduce((sum, w) => sum + (w.totalVolume || 0), 0) / 4;
  
  return chronic > 0 ? (acute / chronic).toFixed(2) : 0;
};

const parseNaturalLanguage = (input) => {
  const patterns = [
    // "Bench 225x8 rpe7" or "Bench 225 for 8 rpe 7"
    /^(.+?)\s+(\d+(?:\.\d+)?)\s*(?:x|for|@)\s*(\d+)(?:\s*(?:rpe|RPE)\s*(\d+(?:\.\d+)?))?$/i,
    // "Bench 225 8 7"
    /^(.+?)\s+(\d+(?:\.\d+)?)\s+(\d+)\s+(\d+(?:\.\d+)?)?$/,
  ];
  
  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match) {
      return {
        exercise: match[1].trim(),
        weight: parseFloat(match[2]),
        reps: parseInt(match[3]),
        rpe: match[4] ? parseFloat(match[4]) : null
      };
    }
  }
  return null;
};

const calculateReadinessScore = (hrvData, sleepData) => {
  let score = 50; // Base score
  
  if (hrvData) {
    // HRV contribution (higher is better)
    const hrvBaseline = 50; // Adjust based on user's baseline
    score += Math.min(25, (hrvData.rmssd / hrvBaseline) * 15);
  }
  
  if (sleepData) {
    // Sleep contribution
    const sleepScore = (sleepData.duration / 8) * 25;
    score += Math.min(25, sleepScore);
  }
  
  return Math.min(100, Math.max(0, score));
};

// ==================== ICONS ====================

const Icons = {
  Dumbbell: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M6.5 6.5h11M6.5 17.5h11M3 10v4M21 10v4M5 8v8M19 8v8M5 10h2v4H5zM17 10h2v4h-2z"/>
    </svg>
  ),
  Scale: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 3v18M3 12h18M6 6l12 12M18 6L6 18"/>
    </svg>
  ),
  Chart: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 3v18h18"/>
      <path d="M7 16l4-4 4 4 5-6"/>
    </svg>
  ),
  Camera: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2v11z"/>
      <circle cx="12" cy="13" r="4"/>
    </svg>
  ),
  Target: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <circle cx="12" cy="12" r="6"/>
      <circle cx="12" cy="12" r="2"/>
    </svg>
  ),
  Settings: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z"/>
    </svg>
  ),
  Plus: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14"/>
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 6L9 17l-5-5"/>
    </svg>
  ),
  X: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M18 6L6 18M6 6l12 12"/>
    </svg>
  ),
  Timer: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <path d="M12 6v6l4 2"/>
    </svg>
  ),
  Upload: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
    </svg>
  ),
  Download: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
    </svg>
  ),
  Play: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="5,3 19,12 5,21"/>
    </svg>
  ),
  Pause: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="6" y="4" width="4" height="16"/>
      <rect x="14" y="4" width="4" height="16"/>
    </svg>
  ),
  Reset: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 12a9 9 0 109-9 9.75 9.75 0 00-6.74 2.74L3 8"/>
      <path d="M3 3v5h5"/>
    </svg>
  ),
  Calendar: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2"/>
      <path d="M16 2v4M8 2v4M3 10h18"/>
    </svg>
  ),
  Apple: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2a4 4 0 00-4 4v2a4 4 0 008 0V6a4 4 0 00-4-4z"/>
      <path d="M8 8a8 8 0 108 8 8 8 0 00-8-8z"/>
    </svg>
  ),
  Activity: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  ),
  Fire: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 2c0 4-4 6-4 10a4 4 0 008 0c0-4-4-6-4-10z"/>
    </svg>
  ),
  Trash: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
    </svg>
  ),
  Edit: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  ),
  Menu: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 12h18M3 6h18M3 18h18"/>
    </svg>
  ),
};

// ==================== COMPONENTS ====================

// Toast Notification Component
const Toast = ({ message, show }) => (
  <div className={`toast ${show ? 'show' : ''}`}>
    <Icons.Check />
    <span>{message}</span>
  </div>
);

// Modal Component
const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal animate-slide-up" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close" onClick={onClose}>
            <Icons.X />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Rest Timer Component
const RestTimer = ({ defaultTime = 90, onComplete }) => {
  const [time, setTime] = useState(defaultTime);
  const [isRunning, setIsRunning] = useState(false);
  const [initialTime, setInitialTime] = useState(defaultTime);
  const intervalRef = useRef(null);
  
  useEffect(() => {
    if (isRunning && time > 0) {
      intervalRef.current = setInterval(() => {
        setTime(t => {
          if (t <= 1) {
            setIsRunning(false);
            if ('vibrate' in navigator) navigator.vibrate([200, 100, 200]);
            onComplete?.();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, time, onComplete]);
  
  const presets = [30, 60, 90, 120, 180];
  
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">REST TIMER</h3>
      </div>
      <div className="timer-display">{formatTime(time)}</div>
      <div className="timer-controls">
        <button className="btn btn-secondary" onClick={() => { setTime(initialTime); setIsRunning(false); }}>
          <Icons.Reset />
        </button>
        <button 
          className={`btn ${isRunning ? 'btn-danger' : 'btn-primary'}`}
          onClick={() => setIsRunning(!isRunning)}
        >
          {isRunning ? <Icons.Pause /> : <Icons.Play />}
          {isRunning ? 'Pause' : 'Start'}
        </button>
      </div>
      <div style={{ display: 'flex', gap: '8px', marginTop: '16px', justifyContent: 'center' }}>
        {presets.map(p => (
          <button
            key={p}
            className={`btn btn-sm ${initialTime === p ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => { setInitialTime(p); setTime(p); setIsRunning(false); }}
          >
            {p}s
          </button>
        ))}
      </div>
    </div>
  );
};

// Plate Calculator Component
const PlateCalculator = ({ unit = 'lbs' }) => {
  const [targetWeight, setTargetWeight] = useState(225);
  const [barbellType, setBarbellType] = useState('standard');
  
  const barbellWeight = BARBELL_WEIGHTS[unit][barbellType];
  const plates = calculatePlates(targetWeight, barbellWeight, unit, PLATE_WEIGHTS[unit]);
  
  const plateColors = {
    45: '#ff3b30', 35: '#007aff', 25: '#34c759',
    20: '#007aff', 15: '#ffcc00', 10: '#8e8e93',
    5: '#ffffff', 2.5: '#a0a0a0', 1.25: '#666666'
  };
  
  const plateHeights = {
    45: '100px', 35: '90px', 25: '80px',
    20: '90px', 15: '75px', 10: '65px',
    5: '55px', 2.5: '45px', 1.25: '35px'
  };
  
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">PLATE CALCULATOR</h3>
      </div>
      
      <div className="form-group">
        <label className="form-label">Target Weight ({unit})</label>
        <input
          type="number"
          className="form-input"
          value={targetWeight}
          onChange={e => setTargetWeight(parseFloat(e.target.value) || 0)}
          step={unit === 'kg' ? 2.5 : 5}
        />
      </div>
      
      <div className="form-group">
        <label className="form-label">Barbell Type</label>
        <select className="form-select" value={barbellType} onChange={e => setBarbellType(e.target.value)}>
          <option value="standard">Standard ({BARBELL_WEIGHTS[unit].standard} {unit})</option>
          <option value="ez">EZ Curl ({BARBELL_WEIGHTS[unit].ez} {unit})</option>
          <option value="trap">Trap Bar ({BARBELL_WEIGHTS[unit].trap} {unit})</option>
        </select>
      </div>
      
      <div className="plate-visual">
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          {[...plates].reverse().map((p, i) => (
            <div
              key={i}
              className="plate"
              style={{
                '--plate-height': plateHeights[p] || '60px',
                '--plate-color': plateColors[p] || '#666',
                height: 'var(--plate-height)',
                background: `var(--plate-color)`
              }}
            />
          ))}
        </div>
        <div className="barbell" />
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
          {plates.map((p, i) => (
            <div
              key={i}
              className="plate"
              style={{
                '--plate-height': plateHeights[p] || '60px',
                '--plate-color': plateColors[p] || '#666',
                height: 'var(--plate-height)',
                background: `var(--plate-color)`
              }}
            />
          ))}
        </div>
      </div>
      
      <div style={{ textAlign: 'center', marginTop: '16px' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          <strong>Per side:</strong> {plates.length > 0 ? plates.join(' + ') + ` ${unit}` : 'No plates needed'}
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px' }}>
          Bar: {barbellWeight} {unit} + Plates: {plates.reduce((a, b) => a + b, 0) * 2} {unit} = {barbellWeight + plates.reduce((a, b) => a + b, 0) * 2} {unit}
        </p>
      </div>
    </div>
  );
};

// Volume Tracker Component
const VolumeTracker = ({ workouts, muscleGroup }) => {
  const landmarks = VOLUME_LANDMARKS[muscleGroup] || { mev: 6, mav: 14, mrv: 20 };
  
  const weeklyVolume = useMemo(() => {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 7);
    
    return workouts
      .filter(w => new Date(w.date) >= weekStart)
      .reduce((total, w) => {
        return total + (w.exercises || [])
          .filter(e => e.muscleGroups?.includes(muscleGroup))
          .reduce((sum, e) => sum + (e.sets?.length || 0), 0);
      }, 0);
  }, [workouts, muscleGroup]);
  
  const percentage = Math.min(100, (weeklyVolume / landmarks.mrv) * 100);
  const mevPercent = (landmarks.mev / landmarks.mrv) * 100;
  const mavPercent = (landmarks.mav / landmarks.mrv) * 100;
  
  const getStatus = () => {
    if (weeklyVolume < landmarks.mev) return { text: 'Below MEV', color: 'var(--warning)' };
    if (weeklyVolume <= landmarks.mav) return { text: 'Optimal', color: 'var(--success)' };
    if (weeklyVolume <= landmarks.mrv) return { text: 'High Volume', color: 'var(--accent-secondary)' };
    return { text: 'Exceeds MRV', color: 'var(--danger)' };
  };
  
  const status = getStatus();
  
  return (
    <div className="volume-indicator">
      <span className="volume-label" style={{ textTransform: 'capitalize' }}>{muscleGroup}</span>
      <div className="volume-bar-container">
        <div className="volume-zones">
          <div className="volume-zone mev" style={{ width: `${mevPercent}%` }} />
          <div className="volume-zone mav" style={{ width: `${mavPercent - mevPercent}%` }} />
          <div className="volume-zone mrv" style={{ width: `${100 - mavPercent}%` }} />
        </div>
        <div className="volume-current" style={{ width: `${percentage}%` }} />
      </div>
      <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', minWidth: '70px', textAlign: 'right' }}>
        {weeklyVolume}/{landmarks.mrv}
      </span>
    </div>
  );
};

// Fight Camp Countdown Component
const FightCountdown = ({ fightDate, targetWeight, currentWeight }) => {
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const fight = new Date(fightDate);
      const diff = fight - now;
      
      if (diff > 0) {
        setCountdown({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          mins: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
          secs: Math.floor((diff % (1000 * 60)) / 1000)
        });
      }
    };
    
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [fightDate]);
  
  const weightToLose = currentWeight - targetWeight;
  const weeksRemaining = countdown.days / 7;
  const weeklyRate = weeksRemaining > 0 ? (weightToLose / weeksRemaining).toFixed(1) : 0;
  
  return (
    <div className="countdown-card">
      <div className="countdown-title">⚔️ FIGHT CAMP COUNTDOWN ⚔️</div>
      <div className="countdown-grid">
        <div className="countdown-item">
          <div className="countdown-value">{countdown.days}</div>
          <div className="countdown-label">Days</div>
        </div>
        <div className="countdown-item">
          <div className="countdown-value">{countdown.hours}</div>
          <div className="countdown-label">Hours</div>
        </div>
        <div className="countdown-item">
          <div className="countdown-value">{countdown.mins}</div>
          <div className="countdown-label">Mins</div>
        </div>
        <div className="countdown-item">
          <div className="countdown-value">{countdown.secs}</div>
          <div className="countdown-label">Secs</div>
        </div>
      </div>
      {targetWeight && currentWeight && (
        <div style={{ marginTop: '16px', fontSize: '13px', opacity: 0.9 }}>
          <p>{currentWeight} → {targetWeight} lbs ({weightToLose.toFixed(1)} lbs to cut)</p>
          <p style={{ marginTop: '4px' }}>Target rate: ~{weeklyRate} lbs/week</p>
        </div>
      )}
    </div>
  );
};

// Exercise Selector Component
const ExerciseSelector = ({ exercises, onSelect, onClose }) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  
  const categories = ['all', 'push', 'pull', 'legs', 'arms', 'core', 'mma', 'conditioning'];
  
  const filtered = exercises.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || e.category === category;
    return matchesSearch && matchesCategory;
  });
  
  return (
    <div>
      <input
        type="text"
        className="form-input"
        placeholder="Search exercises..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        autoFocus
      />
      
      <div className="segmented-control" style={{ marginTop: '12px' }}>
        {categories.map(cat => (
          <button
            key={cat}
            className={`segment-btn ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
            style={{ padding: '8px 4px', fontSize: '11px' }}
          >
            {cat.toUpperCase()}
          </button>
        ))}
      </div>
      
      <div style={{ maxHeight: '300px', overflowY: 'auto', marginTop: '12px' }}>
        {filtered.map(exercise => (
          <div
            key={exercise.id}
            className="list-item"
            onClick={() => { onSelect(exercise); onClose(); }}
          >
            <div className="list-item-content">
              <div className="list-item-title">{exercise.name}</div>
              <div className="list-item-subtitle">
                {exercise.muscleGroups?.join(', ')} • {exercise.equipment}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 1RM Calculator Component
const OneRMCalculator = () => {
  const [weight, setWeight] = useState(225);
  const [reps, setReps] = useState(5);
  
  const e1rm = {
    epley: calculateE1RM(weight, reps, 'epley'),
    brzycki: calculateE1RM(weight, reps, 'brzycki'),
    mayhew: calculateE1RM(weight, reps, 'mayhew')
  };
  
  const average = ((e1rm.epley + e1rm.brzycki + e1rm.mayhew) / 3).toFixed(1);
  
  const percentages = [100, 95, 90, 85, 80, 75, 70, 65, 60];
  
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">1RM CALCULATOR</h3>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">Weight</label>
          <input
            type="number"
            className="form-input"
            value={weight}
            onChange={e => setWeight(parseFloat(e.target.value) || 0)}
          />
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">Reps</label>
          <input
            type="number"
            className="form-input"
            value={reps}
            onChange={e => setReps(parseInt(e.target.value) || 1)}
            min={1}
            max={12}
          />
        </div>
      </div>
      
      <div className="stat-card" style={{ marginBottom: '16px' }}>
        <div className="stat-value">{average}</div>
        <div className="stat-label">Estimated 1RM</div>
      </div>
      
      <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
        <p>Epley: {e1rm.epley.toFixed(1)} | Brzycki: {e1rm.brzycki.toFixed(1)} | Mayhew: {e1rm.mayhew.toFixed(1)}</p>
      </div>
      
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
            <th style={{ padding: '8px', textAlign: 'left', color: 'var(--text-secondary)' }}>%</th>
            <th style={{ padding: '8px', textAlign: 'right', color: 'var(--text-secondary)' }}>Weight</th>
            <th style={{ padding: '8px', textAlign: 'right', color: 'var(--text-secondary)' }}>Reps</th>
          </tr>
        </thead>
        <tbody>
          {percentages.map(pct => (
            <tr key={pct} style={{ borderBottom: '1px solid var(--border-color)' }}>
              <td style={{ padding: '8px', fontFamily: 'var(--font-mono)' }}>{pct}%</td>
              <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                {(average * pct / 100).toFixed(1)}
              </td>
              <td style={{ padding: '8px', textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                {pct === 100 ? 1 : Math.round(30 * (100 - pct) / pct)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Quick Log Parser Component
const QuickLog = ({ exercises, onLog }) => {
  const [input, setInput] = useState('');
  const [parsed, setParsed] = useState(null);
  
  const handleInput = (value) => {
    setInput(value);
    const result = parseNaturalLanguage(value);
    setParsed(result);
  };
  
  const handleSubmit = () => {
    if (parsed) {
      onLog(parsed);
      setInput('');
      setParsed(null);
    }
  };
  
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">QUICK LOG</h3>
      </div>
      <input
        type="text"
        className="quick-log-input"
        placeholder="Bench 225x8 RPE7..."
        value={input}
        onChange={e => handleInput(e.target.value)}
        onKeyPress={e => e.key === 'Enter' && handleSubmit()}
      />
      <p className="quick-log-hint">
        Format: "Exercise Weight x Reps RPE#" or "Exercise Weight Reps RPE"
      </p>
      {parsed && (
        <div style={{ 
          padding: '12px', 
          background: 'var(--bg-tertiary)', 
          borderRadius: 'var(--radius-sm)',
          marginBottom: '12px'
        }}>
          <p><strong>Exercise:</strong> {parsed.exercise}</p>
          <p><strong>Weight:</strong> {parsed.weight} | <strong>Reps:</strong> {parsed.reps} | <strong>RPE:</strong> {parsed.rpe || '-'}</p>
        </div>
      )}
      <button className="btn btn-primary btn-block" onClick={handleSubmit} disabled={!parsed}>
        Log Set
      </button>
    </div>
  );
};

// Data Import/Export Component
const DataManager = ({ onImport, onExport, onImportWearable }) => {
  const fileInputRef = useRef(null);
  const wearableInputRef = useRef(null);
  
  const handleFileImport = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        if (type === 'wearable') {
          // Pass raw text and filename for Garmin parsing
          onImportWearable(event.target.result, file.name);
        } else {
          const data = JSON.parse(event.target.result);
          onImport(data);
        }
      } catch (err) {
        alert('Error parsing file: ' + err.message);
      }
    };
    reader.readAsText(file);
    // Reset input so same file can be imported again
    e.target.value = '';
  };
  
  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">DATA MANAGEMENT</h3>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          type="file"
          ref={fileInputRef}
          accept=".json"
          style={{ display: 'none' }}
          onChange={(e) => handleFileImport(e, 'app')}
        />
        <input
          type="file"
          ref={wearableInputRef}
          accept=".csv,.json"
          style={{ display: 'none' }}
          onChange={(e) => handleFileImport(e, 'wearable')}
        />
        
        <button className="btn btn-secondary btn-block" onClick={() => fileInputRef.current.click()}>
          <Icons.Upload /> Import App Data (JSON)
        </button>
        
        <button className="btn btn-secondary btn-block" onClick={() => wearableInputRef.current.click()}>
          <Icons.Activity /> Import Wearable Data (CSV)
        </button>
        
        <button className="btn btn-primary btn-block" onClick={onExport}>
          <Icons.Download /> Export All Data
        </button>
      </div>
      
      <div style={{ marginTop: '16px', fontSize: '12px', color: 'var(--text-muted)' }}>
        <p><strong>Supported Wearable Exports:</strong></p>
        <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
          <li>Garmin Connect (Activities CSV)</li>
          <li>Fitbit (Activity Log CSV)</li>
          <li>Apple Health (Export ZIP)</li>
          <li>Samsung Health (CSV Export)</li>
          <li>Whoop (Recovery/Strain CSV)</li>
        </ul>
      </div>
    </div>
  );
};

// Progress Chart Component
const ProgressChart = ({ data, label, color }) => {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  
  useEffect(() => {
    if (canvasRef.current && data?.length > 0) {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
      
      chartRef.current = new Chart(canvasRef.current, {
        type: 'line',
        data: {
          labels: data.map(d => formatDate(d.date)),
          datasets: [{
            label: label,
            data: data.map(d => d.value),
            borderColor: color || '#ff3b30',
            backgroundColor: `${color || '#ff3b30'}20`,
            fill: true,
            tension: 0.4,
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            x: {
              grid: { color: '#2a2a2a' },
              ticks: { color: '#666' }
            },
            y: {
              grid: { color: '#2a2a2a' },
              ticks: { color: '#666' }
            }
          }
        }
      });
    }
    
    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [data, label, color]);
  
  return (
    <div className="chart-container">
      <canvas ref={canvasRef} />
    </div>
  );
};

// ==================== MAIN SECTIONS ====================

// Dashboard Section
const Dashboard = ({ workouts, measurements, goals, settings, wearableData }) => {
  const latestWeight = measurements.sort((a, b) => new Date(b.date) - new Date(a.date))[0]?.weight;
  const acwr = calculateACWR(workouts);
  const todayWorkout = workouts.find(w => new Date(w.date).toDateString() === new Date().toDateString());
  
  const weeklyWorkouts = workouts.filter(w => {
    const daysDiff = (new Date() - new Date(w.date)) / (1000 * 60 * 60 * 24);
    return daysDiff <= 7;
  }).length;
  
  const totalVolume = workouts
    .filter(w => {
      const daysDiff = (new Date() - new Date(w.date)) / (1000 * 60 * 60 * 24);
      return daysDiff <= 7;
    })
    .reduce((sum, w) => sum + (w.totalVolume || 0), 0);
  
  // Get latest sleep data from Garmin
  const latestSleep = wearableData
    .filter(d => d.type === 'sleep' && d.sleepScore)
    .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
  
  // Get latest blood pressure
  const latestBP = wearableData
    .filter(d => d.type === 'bloodPressure')
    .sort((a, b) => new Date(b.date) - new Date(a.date))[0];
  
  // Get recent activities from Garmin
  const recentActivities = wearableData
    .filter(d => d.type === 'activity')
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);
  
  // Calculate readiness from Garmin data
  const readiness = useMemo(() => {
    let score = 50;
    if (latestSleep) {
      score = latestSleep.sleepScore || 50;
      if (latestSleep.bodyBattery) {
        score = (score + latestSleep.bodyBattery) / 2;
      }
    }
    return Math.min(100, Math.max(0, score));
  }, [latestSleep]);
  
  return (
    <div className="section active">
      <FightCountdown 
        fightDate={settings.fightDate || "2026-09-15"} 
        targetWeight={settings.targetWeight || 183}
        currentWeight={latestWeight || settings.currentWeight}
      />
      
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{latestWeight?.toFixed(1) || '--'}</div>
          <div className="stat-label">Current (lbs)</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{weeklyWorkouts}</div>
          <div className="stat-label">This Week</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{acwr}</div>
          <div className="stat-label">ACWR</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{readiness.toFixed(0)}%</div>
          <div className="stat-label">Readiness</div>
        </div>
      </div>
      
      {latestSleep && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">LAST NIGHT'S SLEEP</h3>
            <span className="tag tag-primary">{latestSleep.quality}</span>
          </div>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{latestSleep.sleepScore || '--'}</div>
              <div className="stat-label">Sleep Score</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{latestSleep.bodyBattery || '--'}</div>
              <div className="stat-label">Body Battery</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{latestSleep.restingHR || '--'}</div>
              <div className="stat-label">Resting HR</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{latestSleep.hrvStatus || '--'}</div>
              <div className="stat-label">HRV Status</div>
            </div>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '12px' }}>
            Duration: {latestSleep.duration} • Need: {latestSleep.sleepNeed || 'N/A'}
          </p>
        </div>
      )}
      
      {latestBP && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">BLOOD PRESSURE</h3>
            <span className="tag" style={{ 
              background: latestBP.category?.includes('Stage 2') ? 'rgba(255,59,48,0.1)' : 'rgba(255,204,0,0.1)',
              borderColor: latestBP.category?.includes('Stage 2') ? 'var(--danger)' : 'var(--warning)',
              color: latestBP.category?.includes('Stage 2') ? 'var(--danger)' : 'var(--warning)'
            }}>
              {latestBP.category}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '32px', fontWeight: '600' }}>
              {latestBP.systolic}/{latestBP.diastolic}
            </span>
            <span style={{ color: 'var(--text-muted)' }}>mmHg</span>
            <span style={{ marginLeft: 'auto', color: 'var(--text-secondary)' }}>
              {latestBP.heartRate} bpm
            </span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
            {formatDate(latestBP.date)}
          </p>
        </div>
      )}
      
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">WEEKLY VOLUME</h3>
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}>
            {totalVolume.toLocaleString()} lbs
          </span>
        </div>
        {Object.keys(VOLUME_LANDMARKS).slice(0, 5).map(mg => (
          <VolumeTracker key={mg} workouts={workouts} muscleGroup={mg} />
        ))}
      </div>
      
      {recentActivities.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">GARMIN ACTIVITIES</h3>
          </div>
          {recentActivities.map(activity => (
            <div key={activity.id} className="list-item">
              <div className="list-item-content">
                <div className="list-item-title">{activity.activityType}</div>
                <div className="list-item-subtitle">
                  {formatDate(activity.date)} • {activity.duration} • {activity.calories} cal
                  {activity.avgHR && ` • ${activity.avgHR} avg HR`}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">ACWR RISK ASSESSMENT</h3>
        </div>
        <div style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: acwr < 0.8 ? 'var(--warning)' : acwr > 1.5 ? 'var(--danger)' : 'var(--success)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
            color: 'white',
            fontFamily: 'var(--font-mono)',
            fontSize: '24px',
            fontWeight: '600'
          }}>
            {acwr}
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            {acwr < 0.8 ? 'Undertrained - increase load gradually' : 
             acwr > 1.5 ? 'High injury risk - reduce training load' : 
             'Sweet spot - maintain current load'}
          </p>
        </div>
      </div>
      
      {todayWorkout && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">TODAY'S SESSION</h3>
          </div>
          <p>{todayWorkout.name || 'Workout'}</p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '8px' }}>
            {todayWorkout.exercises?.length || 0} exercises • {todayWorkout.totalVolume?.toLocaleString() || 0} lbs total
          </p>
        </div>
      )}
      
      <RestTimer defaultTime={90} />
      <PlateCalculator unit={settings.unit || 'lbs'} />
      <OneRMCalculator />
    </div>
  );
};

// Workout Section
const WorkoutSection = ({ exercises, workouts, setWorkouts, showToast }) => {
  const [activeSession, setActiveSession] = useState(null);
  const [sessionTimer, setSessionTimer] = useState(0);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [quickLogInput, setQuickLogInput] = useState('');
  const timerRef = useRef(null);
  
  useEffect(() => {
    if (activeSession) {
      timerRef.current = setInterval(() => {
        setSessionTimer(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [activeSession]);
  
  const startSession = (name = 'Workout') => {
    setActiveSession({
      id: generateId(),
      name,
      date: new Date().toISOString(),
      exercises: [],
      startTime: Date.now()
    });
    setSessionTimer(0);
  };
  
  const addExercise = (exercise) => {
    setActiveSession(prev => ({
      ...prev,
      exercises: [...prev.exercises, {
        ...exercise,
        sessionId: generateId(),
        sets: [{ weight: '', reps: '', rpe: '', completed: false }]
      }]
    }));
  };
  
  const updateSet = (exerciseIndex, setIndex, field, value) => {
    setActiveSession(prev => {
      const exercises = [...prev.exercises];
      exercises[exerciseIndex].sets[setIndex][field] = value;
      return { ...prev, exercises };
    });
  };
  
  const addSet = (exerciseIndex) => {
    setActiveSession(prev => {
      const exercises = [...prev.exercises];
      const lastSet = exercises[exerciseIndex].sets[exercises[exerciseIndex].sets.length - 1];
      exercises[exerciseIndex].sets.push({
        weight: lastSet?.weight || '',
        reps: lastSet?.reps || '',
        rpe: '',
        completed: false
      });
      return { ...prev, exercises };
    });
  };
  
  const toggleSetComplete = (exerciseIndex, setIndex) => {
    setActiveSession(prev => {
      const exercises = [...prev.exercises];
      exercises[exerciseIndex].sets[setIndex].completed = !exercises[exerciseIndex].sets[setIndex].completed;
      return { ...prev, exercises };
    });
  };
  
  const finishSession = async () => {
    const totalVolume = activeSession.exercises.reduce((sum, ex) => {
      return sum + ex.sets
        .filter(s => s.completed)
        .reduce((setSum, s) => setSum + (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0), 0);
    }, 0);
    
    const workout = {
      ...activeSession,
      endTime: Date.now(),
      duration: sessionTimer,
      totalVolume
    };
    
    await storage.put('workouts', workout);
    setWorkouts(prev => [...prev, workout]);
    setActiveSession(null);
    clearInterval(timerRef.current);
    showToast('Workout saved!');
  };
  
  const handleQuickLog = (parsed) => {
    if (!activeSession) {
      startSession();
    }
    
    const matchedExercise = exercises.find(e => 
      e.name.toLowerCase().includes(parsed.exercise.toLowerCase())
    );
    
    if (matchedExercise) {
      setActiveSession(prev => {
        const existingExIndex = prev.exercises.findIndex(e => e.id === matchedExercise.id);
        
        if (existingExIndex >= 0) {
          const exercises = [...prev.exercises];
          exercises[existingExIndex].sets.push({
            weight: parsed.weight.toString(),
            reps: parsed.reps.toString(),
            rpe: parsed.rpe?.toString() || '',
            completed: true
          });
          return { ...prev, exercises };
        } else {
          return {
            ...prev,
            exercises: [...prev.exercises, {
              ...matchedExercise,
              sessionId: generateId(),
              sets: [{
                weight: parsed.weight.toString(),
                reps: parsed.reps.toString(),
                rpe: parsed.rpe?.toString() || '',
                completed: true
              }]
            }]
          };
        }
      });
      showToast(`Logged: ${matchedExercise.name} ${parsed.weight}x${parsed.reps}`);
    } else {
      showToast('Exercise not found');
    }
  };
  
  if (activeSession) {
    return (
      <div className="section active">
        <div className="session-header">
          <div>
            <input
              type="text"
              value={activeSession.name}
              onChange={(e) => setActiveSession(prev => ({ ...prev, name: e.target.value }))}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '18px',
                fontWeight: '600',
                width: '100%'
              }}
            />
          </div>
          <div className="session-timer">{formatTime(sessionTimer)}</div>
        </div>
        
        <QuickLog exercises={exercises} onLog={handleQuickLog} />
        
        {activeSession.exercises.map((exercise, exIndex) => (
          <div key={exercise.sessionId} className="card">
            <div className="card-header">
              <h3 className="card-title">{exercise.name}</h3>
              <button 
                className="btn btn-sm btn-secondary"
                onClick={() => addSet(exIndex)}
              >
                <Icons.Plus /> Set
              </button>
            </div>
            
            {exercise.sets.map((set, setIndex) => (
              <div key={setIndex} className="set-row">
                <span className="set-number">{setIndex + 1}</span>
                <input
                  type="number"
                  className="set-input"
                  placeholder="Weight"
                  value={set.weight}
                  onChange={(e) => updateSet(exIndex, setIndex, 'weight', e.target.value)}
                />
                <input
                  type="number"
                  className="set-input"
                  placeholder="Reps"
                  value={set.reps}
                  onChange={(e) => updateSet(exIndex, setIndex, 'reps', e.target.value)}
                />
                <select
                  className="rpe-badge"
                  value={set.rpe}
                  onChange={(e) => updateSet(exIndex, setIndex, 'rpe', e.target.value)}
                >
                  <option value="">RPE</option>
                  {[6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10].map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <button
                  className={`set-complete ${set.completed ? 'completed' : ''}`}
                  onClick={() => toggleSetComplete(exIndex, setIndex)}
                >
                  <Icons.Check />
                </button>
              </div>
            ))}
          </div>
        ))}
        
        <button 
          className="btn btn-secondary btn-block"
          onClick={() => setShowExerciseModal(true)}
        >
          <Icons.Plus /> Add Exercise
        </button>
        
        <button 
          className="btn btn-primary btn-block"
          style={{ marginTop: '12px' }}
          onClick={finishSession}
        >
          Finish Workout
        </button>
        
        <Modal
          isOpen={showExerciseModal}
          onClose={() => setShowExerciseModal(false)}
          title="Add Exercise"
        >
          <ExerciseSelector
            exercises={exercises}
            onSelect={addExercise}
            onClose={() => setShowExerciseModal(false)}
          />
        </Modal>
      </div>
    );
  }
  
  return (
    <div className="section active">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">START WORKOUT</h3>
        </div>
        <div className="category-grid">
          {[
            { name: 'Push', icon: '💪', session: 'Push Day' },
            { name: 'Pull', icon: '🏋️', session: 'Pull Day' },
            { name: 'Legs', icon: '🦵', session: 'Leg Day' },
            { name: 'MMA', icon: '🥊', session: 'MMA Training' },
            { name: 'Conditioning', icon: '🔥', session: 'Conditioning' },
            { name: 'Custom', icon: '⚡', session: 'Custom Workout' }
          ].map(cat => (
            <div 
              key={cat.name} 
              className="category-card"
              onClick={() => startSession(cat.session)}
            >
              <div className="category-icon">{cat.icon}</div>
              <div className="category-name">{cat.name}</div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">RECENT WORKOUTS</h3>
        </div>
        {workouts.slice(-5).reverse().map(workout => (
          <div key={workout.id} className="list-item">
            <div className="list-item-content">
              <div className="list-item-title">{workout.name}</div>
              <div className="list-item-subtitle">
                {formatDate(workout.date)} • {workout.exercises?.length || 0} exercises • {workout.totalVolume?.toLocaleString() || 0} lbs
              </div>
            </div>
          </div>
        ))}
        {workouts.length === 0 && (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
            No workouts yet. Start training!
          </p>
        )}
      </div>
      
      <RestTimer defaultTime={90} />
    </div>
  );
};

// Nutrition Section
const NutritionSection = ({ nutrition, setNutrition, settings, showToast }) => {
  const [todayNutrition, setTodayNutrition] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    water: 0
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEntry, setNewEntry] = useState({
    name: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: ''
  });
  
  const targets = settings.nutritionTargets || {
    calories: 2500,
    protein: 200,
    carbs: 250,
    fat: 80,
    water: 3.5
  };
  
  useEffect(() => {
    const today = new Date().toDateString();
    const todayEntries = nutrition.filter(n => new Date(n.date).toDateString() === today);
    
    const totals = todayEntries.reduce((acc, entry) => ({
      calories: acc.calories + (entry.calories || 0),
      protein: acc.protein + (entry.protein || 0),
      carbs: acc.carbs + (entry.carbs || 0),
      fat: acc.fat + (entry.fat || 0),
      water: acc.water + (entry.water || 0)
    }), { calories: 0, protein: 0, carbs: 0, fat: 0, water: 0 });
    
    setTodayNutrition(totals);
  }, [nutrition]);
  
  const addEntry = async () => {
    const entry = {
      id: generateId(),
      date: new Date().toISOString(),
      ...newEntry,
      calories: parseFloat(newEntry.calories) || 0,
      protein: parseFloat(newEntry.protein) || 0,
      carbs: parseFloat(newEntry.carbs) || 0,
      fat: parseFloat(newEntry.fat) || 0
    };
    
    await storage.put('nutrition', entry);
    setNutrition(prev => [...prev, entry]);
    setNewEntry({ name: '', calories: '', protein: '', carbs: '', fat: '' });
    setShowAddModal(false);
    showToast('Entry added!');
  };
  
  const addWater = async () => {
    const entry = {
      id: generateId(),
      date: new Date().toISOString(),
      name: 'Water',
      water: 0.5
    };
    
    await storage.put('nutrition', entry);
    setNutrition(prev => [...prev, entry]);
    showToast('+0.5L water');
  };
  
  const MacroRing = ({ value, target, label, color }) => {
    const percentage = Math.min(100, (value / target) * 100);
    const circumference = 2 * Math.PI * 40;
    const offset = circumference - (percentage / 100) * circumference;
    
    return (
      <div style={{ textAlign: 'center' }}>
        <svg width="100" height="100" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="var(--bg-tertiary)"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 50 50)"
            style={{ transition: 'stroke-dashoffset 0.3s' }}
          />
          <text x="50" y="45" textAnchor="middle" fill="var(--text-primary)" fontSize="16" fontFamily="var(--font-mono)" fontWeight="600">
            {value}
          </text>
          <text x="50" y="60" textAnchor="middle" fill="var(--text-muted)" fontSize="10">
            /{target}g
          </text>
        </svg>
        <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>{label}</div>
      </div>
    );
  };
  
  return (
    <div className="section active">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">TODAY'S NUTRITION</h3>
          <button className="btn btn-sm btn-primary" onClick={() => setShowAddModal(true)}>
            <Icons.Plus />
          </button>
        </div>
        
        <div className="stat-card" style={{ marginBottom: '20px' }}>
          <div className="stat-value">{todayNutrition.calories}</div>
          <div className="stat-label">/ {targets.calories} kcal</div>
          <div className="progress-bar" style={{ marginTop: '12px' }}>
            <div 
              className="progress-fill" 
              style={{ width: `${Math.min(100, (todayNutrition.calories / targets.calories) * 100)}%` }}
            />
          </div>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '20px' }}>
          <MacroRing value={todayNutrition.protein} target={targets.protein} label="Protein" color="#ff3b30" />
          <MacroRing value={todayNutrition.carbs} target={targets.carbs} label="Carbs" color="#ffcc00" />
          <MacroRing value={todayNutrition.fat} target={targets.fat} label="Fat" color="#007aff" />
        </div>
        
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          padding: '16px',
          background: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-sm)'
        }}>
          <div>
            <span style={{ fontSize: '24px' }}>💧</span>
            <span style={{ marginLeft: '12px', fontFamily: 'var(--font-mono)', fontSize: '18px' }}>
              {todayNutrition.water.toFixed(1)}L / {targets.water}L
            </span>
          </div>
          <button className="btn btn-sm btn-secondary" onClick={addWater}>
            +0.5L
          </button>
        </div>
      </div>
      
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">QUICK ADD</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          {[
            { name: 'Protein Shake', calories: 250, protein: 50, carbs: 5, fat: 3 },
            { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
            { name: 'Rice (1 cup)', calories: 206, protein: 4, carbs: 45, fat: 0.4 },
            { name: 'Eggs (2)', calories: 143, protein: 13, carbs: 1, fat: 10 }
          ].map(item => (
            <button
              key={item.name}
              className="btn btn-secondary"
              onClick={async () => {
                const entry = { id: generateId(), date: new Date().toISOString(), ...item };
                await storage.put('nutrition', entry);
                setNutrition(prev => [...prev, entry]);
                showToast(`Added ${item.name}`);
              }}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>
      
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Food">
        <div className="form-group">
          <label className="form-label">Food Name</label>
          <input
            type="text"
            className="form-input"
            value={newEntry.name}
            onChange={e => setNewEntry(prev => ({ ...prev, name: e.target.value }))}
            placeholder="Grilled chicken..."
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          <div className="form-group">
            <label className="form-label">Calories</label>
            <input
              type="number"
              className="form-input"
              value={newEntry.calories}
              onChange={e => setNewEntry(prev => ({ ...prev, calories: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Protein (g)</label>
            <input
              type="number"
              className="form-input"
              value={newEntry.protein}
              onChange={e => setNewEntry(prev => ({ ...prev, protein: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Carbs (g)</label>
            <input
              type="number"
              className="form-input"
              value={newEntry.carbs}
              onChange={e => setNewEntry(prev => ({ ...prev, carbs: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Fat (g)</label>
            <input
              type="number"
              className="form-input"
              value={newEntry.fat}
              onChange={e => setNewEntry(prev => ({ ...prev, fat: e.target.value }))}
            />
          </div>
        </div>
        <button className="btn btn-primary btn-block" onClick={addEntry}>
          Add Entry
        </button>
      </Modal>
    </div>
  );
};

// Measurements Section
const MeasurementsSection = ({ measurements, setMeasurements, showToast }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newMeasurement, setNewMeasurement] = useState({
    weight: '',
    bodyFat: '',
    neck: '',
    chest: '',
    waist: '',
    hips: '',
    bicepL: '',
    bicepR: '',
    thighL: '',
    thighR: ''
  });
  
  const addMeasurement = async () => {
    const measurement = {
      id: generateId(),
      date: new Date().toISOString(),
      ...Object.fromEntries(
        Object.entries(newMeasurement).map(([k, v]) => [k, parseFloat(v) || null])
      )
    };
    
    await storage.put('measurements', measurement);
    setMeasurements(prev => [...prev, measurement]);
    setNewMeasurement({
      weight: '', bodyFat: '', neck: '', chest: '', waist: '',
      hips: '', bicepL: '', bicepR: '', thighL: '', thighR: ''
    });
    setShowAddModal(false);
    showToast('Measurement saved!');
  };
  
  const sortedMeasurements = [...measurements].sort((a, b) => new Date(b.date) - new Date(a.date));
  const latest = sortedMeasurements[0] || {};
  const previous = sortedMeasurements[1] || {};
  
  const getDelta = (field) => {
    if (!latest[field] || !previous[field]) return null;
    return (latest[field] - previous[field]).toFixed(1);
  };
  
  const weightData = measurements
    .filter(m => m.weight)
    .map(m => ({ date: m.date, value: m.weight }));
  
  return (
    <div className="section active">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">BODY MEASUREMENTS</h3>
          <button className="btn btn-sm btn-primary" onClick={() => setShowAddModal(true)}>
            <Icons.Plus />
          </button>
        </div>
        
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{latest.weight || '--'}</div>
            <div className="stat-label">
              Weight (lbs)
              {getDelta('weight') && (
                <span style={{ color: getDelta('weight') < 0 ? 'var(--success)' : 'var(--danger)', marginLeft: '4px' }}>
                  {getDelta('weight') > 0 ? '+' : ''}{getDelta('weight')}
                </span>
              )}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{latest.bodyFat || '--'}</div>
            <div className="stat-label">Body Fat %</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{latest.waist || '--'}</div>
            <div className="stat-label">Waist (in)</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{latest.chest || '--'}</div>
            <div className="stat-label">Chest (in)</div>
          </div>
        </div>
      </div>
      
      {weightData.length > 1 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">WEIGHT TREND</h3>
          </div>
          <ProgressChart data={weightData} label="Weight" color="#ff3b30" />
        </div>
      )}
      
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">HISTORY</h3>
        </div>
        {sortedMeasurements.slice(0, 10).map(m => (
          <div key={m.id} className="list-item">
            <div className="list-item-content">
              <div className="list-item-title">{formatDate(m.date)}</div>
              <div className="list-item-subtitle">
                {m.weight && `${m.weight} lbs`}
                {m.bodyFat && ` • ${m.bodyFat}% BF`}
                {m.waist && ` • ${m.waist}" waist`}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Measurement">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' }}>
          {[
            { key: 'weight', label: 'Weight (lbs)' },
            { key: 'bodyFat', label: 'Body Fat %' },
            { key: 'neck', label: 'Neck (in)' },
            { key: 'chest', label: 'Chest (in)' },
            { key: 'waist', label: 'Waist (in)' },
            { key: 'hips', label: 'Hips (in)' },
            { key: 'bicepL', label: 'L Bicep (in)' },
            { key: 'bicepR', label: 'R Bicep (in)' },
            { key: 'thighL', label: 'L Thigh (in)' },
            { key: 'thighR', label: 'R Thigh (in)' }
          ].map(({ key, label }) => (
            <div key={key} className="form-group">
              <label className="form-label">{label}</label>
              <input
                type="number"
                className="form-input"
                value={newMeasurement[key]}
                onChange={e => setNewMeasurement(prev => ({ ...prev, [key]: e.target.value }))}
                step="0.1"
              />
            </div>
          ))}
        </div>
        <button className="btn btn-primary btn-block" style={{ marginTop: '16px' }} onClick={addMeasurement}>
          Save Measurement
        </button>
      </Modal>
    </div>
  );
};

// Photos Section
const PhotosSection = ({ photos, setPhotos, showToast }) => {
  const [showCaptureModal, setShowCaptureModal] = useState(false);
  const [selectedPose, setSelectedPose] = useState('front');
  const fileInputRef = useRef(null);
  
  const poses = [
    { id: 'front', name: 'Front', guide: 'Arms at sides, facing camera' },
    { id: 'back', name: 'Back', guide: 'Arms at sides, back to camera' },
    { id: 'side-left', name: 'Left Side', guide: 'Left side facing camera' },
    { id: 'side-right', name: 'Right Side', guide: 'Right side facing camera' },
    { id: 'front-flex', name: 'Front Double Bicep', guide: 'Classic double bicep pose' },
    { id: 'back-flex', name: 'Back Double Bicep', guide: 'Back double bicep pose' }
  ];
  
  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const photo = {
        id: generateId(),
        date: new Date().toISOString(),
        pose: selectedPose,
        data: event.target.result
      };
      
      await storage.put('photos', photo);
      setPhotos(prev => [...prev, photo]);
      setShowCaptureModal(false);
      showToast('Photo saved!');
    };
    reader.readAsDataURL(file);
  };
  
  const groupedPhotos = photos.reduce((acc, photo) => {
    const date = new Date(photo.date).toDateString();
    if (!acc[date]) acc[date] = [];
    acc[date].push(photo);
    return acc;
  }, {});
  
  return (
    <div className="section active">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">PROGRESS PHOTOS</h3>
          <button className="btn btn-sm btn-primary" onClick={() => setShowCaptureModal(true)}>
            <Icons.Camera />
          </button>
        </div>
        
        {Object.entries(groupedPhotos).reverse().slice(0, 5).map(([date, datePhotos]) => (
          <div key={date} style={{ marginBottom: '20px' }}>
            <h4 style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              {date}
            </h4>
            <div className="photo-grid">
              {datePhotos.map(photo => (
                <div key={photo.id} className="photo-item">
                  <img src={photo.data} alt={photo.pose} />
                  <div className="photo-date">{photo.pose}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
        
        {photos.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <Icons.Camera />
            <p style={{ marginTop: '12px' }}>No photos yet. Start tracking your progress!</p>
          </div>
        )}
      </div>
      
      <Modal isOpen={showCaptureModal} onClose={() => setShowCaptureModal(false)} title="Add Photo">
        <div className="form-group">
          <label className="form-label">Pose Type</label>
          <div className="segmented-control">
            {poses.slice(0, 4).map(pose => (
              <button
                key={pose.id}
                className={`segment-btn ${selectedPose === pose.id ? 'active' : ''}`}
                onClick={() => setSelectedPose(pose.id)}
              >
                {pose.name}
              </button>
            ))}
          </div>
        </div>
        
        <div style={{
          aspectRatio: '3/4',
          background: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px',
          border: '2px dashed var(--border-color)'
        }}>
          <div style={{
            width: '60%',
            height: '80%',
            border: '2px dashed var(--accent-primary)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-muted)',
            textAlign: 'center',
            padding: '20px'
          }}>
            {poses.find(p => p.id === selectedPose)?.guide}
          </div>
        </div>
        
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          capture="environment"
          style={{ display: 'none' }}
          onChange={handleFileSelect}
        />
        
        <button 
          className="btn btn-primary btn-block"
          onClick={() => fileInputRef.current.click()}
        >
          <Icons.Camera /> Take Photo
        </button>
      </Modal>
    </div>
  );
};

// Goals Section
const GoalsSection = ({ goals, setGoals, workouts, measurements, showToast }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    name: '',
    type: 'strength',
    exercise: '',
    target: '',
    deadline: '',
    unit: 'lbs'
  });
  
  const goalTypes = [
    { id: 'strength', name: 'Strength', icon: '💪' },
    { id: 'weight', name: 'Body Weight', icon: '⚖️' },
    { id: 'measurement', name: 'Measurement', icon: '📏' },
    { id: 'volume', name: 'Weekly Volume', icon: '📊' },
    { id: 'habit', name: 'Habit', icon: '✅' }
  ];
  
  const calculateProgress = (goal) => {
    switch (goal.type) {
      case 'strength':
        const exerciseWorkouts = workouts.flatMap(w => 
          w.exercises?.filter(e => e.name?.toLowerCase().includes(goal.exercise?.toLowerCase()))
        ).filter(Boolean);
        
        const maxWeight = exerciseWorkouts.reduce((max, e) => {
          const setMax = e.sets?.reduce((m, s) => Math.max(m, parseFloat(s.weight) || 0), 0) || 0;
          return Math.max(max, setMax);
        }, 0);
        
        return { current: maxWeight, target: goal.target, percentage: (maxWeight / goal.target) * 100 };
        
      case 'weight':
        const latestWeight = [...measurements].sort((a, b) => new Date(b.date) - new Date(a.date))[0]?.weight || 0;
        const startWeight = [...measurements].sort((a, b) => new Date(a.date) - new Date(b.date))[0]?.weight || latestWeight;
        const weightDiff = startWeight - latestWeight;
        const targetDiff = startWeight - goal.target;
        return { 
          current: latestWeight, 
          target: goal.target, 
          percentage: targetDiff !== 0 ? (weightDiff / targetDiff) * 100 : 100 
        };
        
      default:
        return { current: 0, target: goal.target, percentage: 0 };
    }
  };
  
  const addGoal = async () => {
    const goal = {
      id: generateId(),
      createdAt: new Date().toISOString(),
      ...newGoal,
      target: parseFloat(newGoal.target)
    };
    
    await storage.put('goals', goal);
    setGoals(prev => [...prev, goal]);
    setNewGoal({ name: '', type: 'strength', exercise: '', target: '', deadline: '', unit: 'lbs' });
    setShowAddModal(false);
    showToast('Goal created!');
  };
  
  return (
    <div className="section active">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">ACTIVE GOALS</h3>
          <button className="btn btn-sm btn-primary" onClick={() => setShowAddModal(true)}>
            <Icons.Plus />
          </button>
        </div>
        
        {goals.map(goal => {
          const progress = calculateProgress(goal);
          return (
            <div key={goal.id} style={{
              padding: '16px',
              background: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: '12px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontWeight: '600' }}>
                  {goalTypes.find(t => t.id === goal.type)?.icon} {goal.name}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}>
                  {progress.current?.toFixed?.(1) || progress.current} / {progress.target} {goal.unit}
                </span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${Math.min(100, progress.percentage)}%` }}
                />
              </div>
              {goal.deadline && (
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                  Deadline: {formatDate(goal.deadline)}
                </p>
              )}
            </div>
          );
        })}
        
        {goals.length === 0 && (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
            No goals set. Create your first goal!
          </p>
        )}
      </div>
      
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Create Goal">
        <div className="form-group">
          <label className="form-label">Goal Name</label>
          <input
            type="text"
            className="form-input"
            value={newGoal.name}
            onChange={e => setNewGoal(prev => ({ ...prev, name: e.target.value }))}
            placeholder="315 Bench Press..."
          />
        </div>
        
        <div className="form-group">
          <label className="form-label">Type</label>
          <select
            className="form-select"
            value={newGoal.type}
            onChange={e => setNewGoal(prev => ({ ...prev, type: e.target.value }))}
          >
            {goalTypes.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
        
        {newGoal.type === 'strength' && (
          <div className="form-group">
            <label className="form-label">Exercise</label>
            <input
              type="text"
              className="form-input"
              value={newGoal.exercise}
              onChange={e => setNewGoal(prev => ({ ...prev, exercise: e.target.value }))}
              placeholder="Bench Press..."
            />
          </div>
        )}
        
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label className="form-label">Target</label>
            <input
              type="number"
              className="form-input"
              value={newGoal.target}
              onChange={e => setNewGoal(prev => ({ ...prev, target: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Unit</label>
            <select
              className="form-select"
              value={newGoal.unit}
              onChange={e => setNewGoal(prev => ({ ...prev, unit: e.target.value }))}
            >
              <option value="lbs">lbs</option>
              <option value="kg">kg</option>
              <option value="%">%</option>
              <option value="in">inches</option>
            </select>
          </div>
        </div>
        
        <div className="form-group">
          <label className="form-label">Deadline (optional)</label>
          <input
            type="date"
            className="form-input"
            value={newGoal.deadline}
            onChange={e => setNewGoal(prev => ({ ...prev, deadline: e.target.value }))}
          />
        </div>
        
        <button className="btn btn-primary btn-block" onClick={addGoal}>
          Create Goal
        </button>
      </Modal>
    </div>
  );
};

// Settings Section
const SettingsSection = ({ settings, setSettings, onImport, onExport, onImportWearable, showToast }) => {
  const themes = [
    { id: 'dark', name: 'Dark', colors: ['#0a0a0a', '#ff3b30', '#1e1e1e'] },
    { id: 'light', name: 'Light', colors: ['#f5f5f7', '#ff3b30', '#ffffff'] },
    { id: 'ocean', name: 'Ocean', colors: ['#0a1628', '#00d4ff', '#1a2d4a'] },
    { id: 'forest', name: 'Forest', colors: ['#0a120a', '#34c759', '#1e2a1e'] }
  ];
  
  const updateSetting = async (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    await storage.put('settings', { key: 'userSettings', ...newSettings });
    
    if (key === 'theme') {
      document.documentElement.setAttribute('data-theme', value);
    }
  };
  
  return (
    <div className="section active">
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">FIGHT SETTINGS</h3>
        </div>
        
        <div className="form-group">
          <label className="form-label">Fight Date</label>
          <input
            type="date"
            className="form-input"
            value={settings.fightDate || '2026-09-15'}
            onChange={e => updateSetting('fightDate', e.target.value)}
          />
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div className="form-group">
            <label className="form-label">Current Weight (lbs)</label>
            <input
              type="number"
              className="form-input"
              value={settings.currentWeight || 210}
              onChange={e => updateSetting('currentWeight', parseFloat(e.target.value))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Target Weight (lbs)</label>
            <input
              type="number"
              className="form-input"
              value={settings.targetWeight || 183}
              onChange={e => updateSetting('targetWeight', parseFloat(e.target.value))}
            />
          </div>
        </div>
      </div>
      
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">NUTRITION TARGETS</h3>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {[
            { key: 'calories', label: 'Calories', default: 2500 },
            { key: 'protein', label: 'Protein (g)', default: 200 },
            { key: 'carbs', label: 'Carbs (g)', default: 250 },
            { key: 'fat', label: 'Fat (g)', default: 80 }
          ].map(({ key, label, default: def }) => (
            <div key={key} className="form-group">
              <label className="form-label">{label}</label>
              <input
                type="number"
                className="form-input"
                value={settings.nutritionTargets?.[key] || def}
                onChange={e => updateSetting('nutritionTargets', {
                  ...settings.nutritionTargets,
                  [key]: parseFloat(e.target.value)
                })}
              />
            </div>
          ))}
        </div>
      </div>
      
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">APPEARANCE</h3>
        </div>
        
        <div className="form-group">
          <label className="form-label">Theme</label>
          <div className="color-grid">
            {themes.map(theme => (
              <div
                key={theme.id}
                className={`color-option ${settings.theme === theme.id ? 'selected' : ''}`}
                style={{
                  background: `linear-gradient(135deg, ${theme.colors[0]} 0%, ${theme.colors[2]} 100%)`,
                  border: `3px solid ${theme.colors[1]}`
                }}
                onClick={() => updateSetting('theme', theme.id)}
              />
            ))}
          </div>
        </div>
        
        <div className="settings-item">
          <div>
            <div className="settings-label">Unit System</div>
            <div className="settings-description">Imperial (lbs/in) or Metric (kg/cm)</div>
          </div>
          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={settings.unit || 'lbs'}
            onChange={e => updateSetting('unit', e.target.value)}
          >
            <option value="lbs">Imperial</option>
            <option value="kg">Metric</option>
          </select>
        </div>
      </div>
      
      <DataManager 
        onImport={onImport}
        onExport={onExport}
        onImportWearable={onImportWearable}
      />
      
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">ABOUT</h3>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          FORGE Athletics v1.0.0
        </p>
        <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '8px' }}>
          Built for serious athletes. All data stored locally on your device.
        </p>
      </div>
    </div>
  );
};

// ==================== MAIN APP ====================

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [exercises, setExercises] = useState(DEFAULT_EXERCISES);
  const [workouts, setWorkouts] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [nutrition, setNutrition] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [goals, setGoals] = useState([]);
  const [wearableData, setWearableData] = useState([]);
  const [settings, setSettings] = useState({
    theme: 'dark',
    unit: 'lbs',
    fightDate: '2026-09-15',
    currentWeight: 210,
    targetWeight: 183,
    nutritionTargets: { calories: 2500, protein: 200, carbs: 250, fat: 80, water: 3.5 }
  });
  const [toast, setToast] = useState({ show: false, message: '' });
  const [isLoading, setIsLoading] = useState(true);
  
  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [
          savedWorkouts,
          savedMeasurements,
          savedNutrition,
          savedPhotos,
          savedGoals,
          savedWearable,
          savedSettings
        ] = await Promise.all([
          storage.getAll('workouts'),
          storage.getAll('measurements'),
          storage.getAll('nutrition'),
          storage.getAll('photos'),
          storage.getAll('goals'),
          storage.getAll('wearableData'),
          storage.get('settings', 'userSettings')
        ]);
        
        setWorkouts(savedWorkouts || []);
        setMeasurements(savedMeasurements || []);
        setNutrition(savedNutrition || []);
        setPhotos(savedPhotos || []);
        setGoals(savedGoals || []);
        setWearableData(savedWearable || []);
        
        if (savedSettings) {
          setSettings(savedSettings);
          document.documentElement.setAttribute('data-theme', savedSettings.theme || 'dark');
        }
      } catch (err) {
        console.error('Error loading data:', err);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, []);
  
  const showToast = useCallback((message) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 3000);
  }, []);
  
  const handleExport = useCallback(async () => {
    const data = {
      version: '1.0.0',
      exportDate: new Date().toISOString(),
      workouts,
      measurements,
      nutrition,
      goals,
      wearableData,
      settings
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forge-athletics-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data exported!');
  }, [workouts, measurements, nutrition, goals, wearableData, settings, showToast]);
  
  const handleImport = useCallback(async (data) => {
    try {
      if (data.workouts) {
        for (const w of data.workouts) await storage.put('workouts', w);
        setWorkouts(data.workouts);
      }
      if (data.measurements) {
        for (const m of data.measurements) await storage.put('measurements', m);
        setMeasurements(data.measurements);
      }
      if (data.nutrition) {
        for (const n of data.nutrition) await storage.put('nutrition', n);
        setNutrition(data.nutrition);
      }
      if (data.goals) {
        for (const g of data.goals) await storage.put('goals', g);
        setGoals(data.goals);
      }
      if (data.settings) {
        await storage.put('settings', { key: 'userSettings', ...data.settings });
        setSettings(data.settings);
      }
      showToast('Data imported successfully!');
    } catch (err) {
      console.error('Import error:', err);
      showToast('Error importing data');
    }
  }, [showToast]);
  
  const handleImportWearable = useCallback(async (rawText, fileName) => {
    try {
      const processed = [];
      const lines = rawText.split('\n').filter(l => l.trim());
      
      // Detect file type from filename or content
      const isWeightFile = fileName?.toLowerCase().includes('weight') || lines[0]?.includes('Weight,Change,BMI');
      const isSleepFile = fileName?.toLowerCase().includes('sleep') || lines[0]?.includes('Sleep Score');
      const isActivityFile = fileName?.toLowerCase().includes('activities') || lines[0]?.includes('Activity Type,Date');
      const isBloodPressureFile = fileName?.toLowerCase().includes('blood') || lines[0]?.includes('Reading,Heart Rate,Category');
      
      if (isWeightFile) {
        // Garmin Weight CSV - dates on separate rows
        let currentDate = '';
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (line.match(/^"\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i)) {
            currentDate = line.replace(/"/g, '').trim();
          } else if (line && currentDate) {
            const parts = line.split(',');
            if (parts[1] && parts[1].includes('lbs')) {
              const weight = parseFloat(parts[1].replace(/[^\d.]/g, ''));
              const bodyFat = parts[4] ? parseFloat(parts[4].replace(/[^\d.]/g, '')) : null;
              const dateStr = `${currentDate} ${parts[0]}`;
              
              // Add to measurements
              const measurement = {
                id: generateId(),
                date: new Date(dateStr).toISOString(),
                weight: weight,
                bodyFat: bodyFat,
                source: 'garmin'
              };
              await storage.put('measurements', measurement);
              setMeasurements(prev => [...prev, measurement]);
              processed.push(measurement);
            }
          }
        }
      } else if (isSleepFile) {
        // Garmin Sleep CSV - standard format
        const headers = lines[0].split(',');
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',');
          const date = values[0];
          if (!date || date === '--') continue;
          
          const score = values[1] !== '--' ? parseInt(values[1]) : null;
          const restingHR = values[2] !== '--' ? parseInt(values[2]) : null;
          const bodyBattery = values[3] !== '--' ? parseInt(values[3]) : null;
          const hrvStatus = values[7] !== '--' ? parseInt(values[7]) : null;
          const quality = values[8];
          const duration = values[9];
          
          if (score || restingHR) {
            processed.push({
              id: generateId(),
              date: new Date(date).toISOString(),
              type: 'sleep',
              sleepScore: score,
              restingHR: restingHR,
              bodyBattery: bodyBattery,
              hrvStatus: hrvStatus,
              quality: quality,
              duration: duration,
              source: 'garmin'
            });
          }
        }
        for (const entry of processed) {
          await storage.put('wearableData', entry);
        }
        setWearableData(prev => [...prev, ...processed]);
      } else if (isActivityFile) {
        // Garmin Activities CSV - standard format
        const headers = lines[0].split(',');
        for (let i = 1; i < lines.length; i++) {
          const values = lines[i].split(',');
          const activityType = values[0];
          const date = values[1];
          const title = values[3]?.replace(/"/g, '');
          const calories = parseInt(values[5]?.replace(/"/g, '')) || 0;
          const duration = values[6]?.replace(/"/g, '');
          const avgHR = values[7] !== '"--"' ? parseInt(values[7]?.replace(/"/g, '')) : null;
          const maxHR = values[8] !== '"--"' ? parseInt(values[8]?.replace(/"/g, '')) : null;
          const totalReps = parseInt(values[30]?.replace(/"/g, '')) || 0;
          const totalSets = parseInt(values[31]?.replace(/"/g, '')) || 0;
          
          processed.push({
            id: generateId(),
            date: new Date(date).toISOString(),
            type: 'activity',
            activityType: activityType,
            title: title,
            calories: calories,
            duration: duration,
            avgHR: avgHR,
            maxHR: maxHR,
            totalReps: totalReps,
            totalSets: totalSets,
            source: 'garmin'
          });
        }
        for (const entry of processed) {
          await storage.put('wearableData', entry);
        }
        setWearableData(prev => [...prev, ...processed]);
      } else if (isBloodPressureFile) {
        // Garmin Blood Pressure CSV - dates on separate rows
        let currentDate = '';
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (line.match(/^"\s*(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)/i)) {
            currentDate = line.replace(/"/g, '').trim();
          } else if (line && currentDate) {
            const parts = line.split(',');
            if (parts[1] && parts[1].includes('Sys')) {
              const reading = parts[1];
              const sysMatch = reading.match(/(\d+)\s*Sys/);
              const diaMatch = reading.match(/(\d+)\s*Dia/);
              const systolic = sysMatch ? parseInt(sysMatch[1]) : null;
              const diastolic = diaMatch ? parseInt(diaMatch[1]) : null;
              const hr = parts[2] ? parseInt(parts[2].replace(/[^\d]/g, '')) : null;
              const category = parts[3];
              const dateStr = `${currentDate} ${parts[0]}`;
              
              processed.push({
                id: generateId(),
                date: new Date(dateStr).toISOString(),
                type: 'bloodPressure',
                systolic: systolic,
                diastolic: diastolic,
                heartRate: hr,
                category: category,
                source: 'garmin'
              });
            }
          }
        }
        for (const entry of processed) {
          await storage.put('wearableData', entry);
        }
        setWearableData(prev => [...prev, ...processed]);
      }
      
      showToast(`Imported ${processed.length} records!`);
    } catch (err) {
      console.error('Wearable import error:', err);
      showToast('Error importing wearable data');
    }
  }, [showToast, setMeasurements]);
  
  const tabs = [
    { id: 'dashboard', name: 'Home', icon: Icons.Fire },
    { id: 'workout', name: 'Train', icon: Icons.Dumbbell },
    { id: 'nutrition', name: 'Fuel', icon: Icons.Apple },
    { id: 'measurements', name: 'Track', icon: Icons.Scale },
    { id: 'photos', name: 'Photos', icon: Icons.Camera },
    { id: 'goals', name: 'Goals', icon: Icons.Target },
    { id: 'settings', name: 'Settings', icon: Icons.Settings }
  ];
  
  if (isLoading) {
    return (
      <div className="app-container" style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        height: '100vh'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="logo" style={{ fontSize: '48px', marginBottom: '20px' }}>FORGE</div>
          <p style={{ color: 'var(--text-muted)' }}>Loading...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">FORGE</div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => setActiveTab('settings')}>
            <Icons.Settings />
          </button>
        </div>
      </header>
      
      <main className="main-content">
        {activeTab === 'dashboard' && (
          <Dashboard 
            workouts={workouts}
            measurements={measurements}
            goals={goals}
            settings={settings}
            wearableData={wearableData}
          />
        )}
        
        {activeTab === 'workout' && (
          <WorkoutSection
            exercises={exercises}
            workouts={workouts}
            setWorkouts={setWorkouts}
            showToast={showToast}
          />
        )}
        
        {activeTab === 'nutrition' && (
          <NutritionSection
            nutrition={nutrition}
            setNutrition={setNutrition}
            settings={settings}
            showToast={showToast}
          />
        )}
        
        {activeTab === 'measurements' && (
          <MeasurementsSection
            measurements={measurements}
            setMeasurements={setMeasurements}
            showToast={showToast}
          />
        )}
        
        {activeTab === 'photos' && (
          <PhotosSection
            photos={photos}
            setPhotos={setPhotos}
            showToast={showToast}
          />
        )}
        
        {activeTab === 'goals' && (
          <GoalsSection
            goals={goals}
            setGoals={setGoals}
            workouts={workouts}
            measurements={measurements}
            showToast={showToast}
          />
        )}
        
        {activeTab === 'settings' && (
          <SettingsSection
            settings={settings}
            setSettings={setSettings}
            onImport={handleImport}
            onExport={handleExport}
            onImportWearable={handleImportWearable}
            showToast={showToast}
          />
        )}
      </main>
      
      <nav className="tab-nav">
        {tabs.slice(0, 6).map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <tab.icon />
            {tab.name}
          </button>
        ))}
      </nav>
      
      <Toast message={toast.message} show={toast.show} />
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('app')).render(<App />);
