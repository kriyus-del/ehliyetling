import { SignCategory } from '../types';

export type RootStackParamList = {
  MainTabs: undefined;
  LessonQuiz: {
    mode:
      | 'lesson'
      | 'signs'
      | 'dashboard'
      | 'mistakes'
      | 'bookmarks'
      | 'weakest'
      | 'mixed'
      | 'challenge'
      | 'motion';
    lessonId?: string;
    subject?: 'trafik' | 'ilkyardim' | 'motor' | 'adab';
    title: string;
    signCategory?: SignCategory | 'all';
  };
  ExamRunner: {
    mode: 'meb50' | 'mini15';
  };
  SpeedRound: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Signs: undefined;
  Exam: undefined;
  Guides: undefined;
  Profile: undefined;
};
