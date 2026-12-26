export type SubjectId = 'trafik' | 'ilkyardim' | 'motor' | 'adab';

export type SignCategory = 'tehlike' | 'tanzim' | 'bilgi';

export type AnimatedSceneId =
  | 'intersection_right_of_way'
  | 'intersection_ambulance'
  | 'intersection_roundabout'
  | 'intersection_main_side'
  | 'intersection_turning'
  | 'intersection_tractor'
  | 'road_lines_overtaking'
  | 'steep_narrow_meeting'
  | 'tram_priority'
  | 'police_stop'
  | 'police_pass'
  | 'police_night_pass'
  | 'police_slow'
  | 'following_distance'
  | 'motion_crosswalk_pedestrian'
  | 'motion_left_turn_yield'
  | 'motion_ambulance_zipper'
  | 'motion_overtake_solid_line'
  | 'motion_roundabout_entry'
  | 'motion_police_night_stop'
  | 'motion_police_speed_up'
  | 'motion_police_pull_over';

export type PatiMood =
  | 'happy'
  | 'excited'
  | 'thinking'
  | 'sad'
  | 'cool'
  | 'celebrating';

export interface Question {
  id: string;
  subject: SubjectId;
  unitId: string;
  lessonId: string;
  text: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  source?: string;
  signId?: string;
  dashboardLightId?: string;
  animatedScene?: AnimatedSceneId;
  difficulty?: 1 | 2 | 3;
}

export interface TrafficSign {
  id: string;
  code: string;
  name: string;
  category: SignCategory;
  description: string;
  tip: string;
  source?: string;
}

export interface DashboardLight {
  id: string;
  name: string;
  color: 'red' | 'amber' | 'green' | 'blue';
  meaning: string;
  action: string;
}

export interface LessonNode {
  id: string;
  unitId: string;
  title: string;
  subtitle: string;
  icon: string;
  subject: SubjectId;
  xpReward: number;
  questionIds?: string[];
  kind: 'standard' | 'signs' | 'animated' | 'dashboard' | 'review';
}

export interface LearningUnit {
  id: string;
  title: string;
  description: string;
  subject: SubjectId;
  accentColor: string;
  accentDark: string;
  lessons: LessonNode[];
}

export interface ExamAttempt {
  id: string;
  dateIso: string;
  mode: 'meb50' | 'mini15';
  score: number;
  passed: boolean;
  correctCount: number;
  wrongCount: number;
  emptyCount: number;
  totalQuestions: number;
  durationSeconds: number;
  subjectBreakdown: Record<SubjectId, { correct: number; total: number }>;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  unlockedAt?: string;
}

export interface UserSettings {
  themeMode: 'system' | 'light' | 'dark';
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  dailyGoalMinutes: number;
  examDateIso: string | null;
  developerMode?: boolean;
  mascotHatId?: string;
  mascotFrameId?: string;
}

export interface UserProgress {
  displayName: string;
  onboardingDone: boolean;
  placementLevel: 'beginner' | 'intermediate' | 'advanced';
  xp: number;
  hearts: number;
  maxHearts: number;
  lastHeartUpdateIso: string;
  streak: number;
  bestStreak: number;
  lastStudyDate: string | null; // YYYY-MM-DD
  studyDates: string[]; // recent YYYY-MM-DD
  completedLessons: Record<string, { stars: number; bestScore: number; completedAt: string }>;
  mistakeQuestionIds: string[];
  bookmarkedQuestionIds: string[];
  seenQuestionIds: string[];
  totalAnswered: number;
  totalCorrect: number;
  subjectStats: Record<SubjectId, { answered: number; correct: number }>;
  dailyQuestsDate: string;
  dailySolved: number;
  dailySpeedDone: number;
  dailyPerfectLesson: number;
  claimedQuestIds: string[];
  bestSpeedRoundScore: number;
  examHistory: ExamAttempt[];
  checkedDrivingItems: string[];
  unlockedAchievements: Record<string, string>;
  settings: UserSettings;
}

export interface FlashcardItem {
  id: string;
  category: string;
  title: string;
  highlight: string;
  details: string[];
  color: string;
  source?: string;
}

export interface DrivingChecklistSection {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  items: { id: string; label: string; tip: string }[];
}
