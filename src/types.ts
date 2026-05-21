export type ChatStyle = 'chitchat' | 'balanced' | 'coach';

export type LearningGoal = 
  | 'Business Communication' 
  | 'Casual Conversation' 
  | 'Exam Preparation' 
  | 'Travel & Culture';

export interface SearchSource {
  title: string;
  uri: string;
}

export interface CorrectedUserInput {
  original: string;
  corrected: string;
  explanation: string;
  hasCorrection: boolean;
}

export interface Evaluation {
  grammarScore: number;
  vocabularyScore: number;
  pronunciationTip: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string; // The raw transcript or actual model response text
  timestamp: string;
  
  // Custom analysis data if role === 'assistant' or attached to the response pair
  correctedUserInput?: CorrectedUserInput;
  evaluation?: Evaluation;
  replyTranslation?: string;
  suggestions?: string[];
  searchSources?: SearchSource[];
}

export interface PracticeQuestion {
  id: number;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  hint: string;
}

export interface PracticeQuiz {
  title: string;
  introduction: string;
  questions: PracticeQuestion[];
}

export interface LanguageOption {
  code: string;
  name: string;
  flag: string;
  placeholder: string;
  recognitionLocale: string; // locale for SpeechRecognition API
  synthesisNameFemale: string; // common name for synthesis
  synthesisNameMale: string;
}

export const LANGUAGES: LanguageOption[] = [
  {
    code: 'en-US',
    name: 'English (US)',
    flag: '🇺🇸',
    placeholder: 'Tell me about your day or ask me a question...',
    recognitionLocale: 'en-US',
    synthesisNameFemale: 'Google US English',
    synthesisNameMale: 'Microsoft David'
  },
  {
    code: 'ja-JP',
    name: 'Japanese (日本語)',
    flag: '🇯🇵',
    placeholder: '今日何をしたか日本語で話してみて…',
    recognitionLocale: 'ja-JP',
    synthesisNameFemale: 'Google 日本語',
    synthesisNameMale: 'Microsoft Ichiro'
  },
  {
    code: 'es-ES',
    name: 'Spanish (Español)',
    flag: '🇪🇸',
    placeholder: 'Háblame de tu día o hazme una pregunta...',
    recognitionLocale: 'es-ES',
    synthesisNameFemale: 'Google español',
    synthesisNameMale: 'Microsoft Sabina'
  },
  {
    code: 'fr-FR',
    name: 'French (Français)',
    flag: '🇫🇷',
    placeholder: 'Parlez-moi de votre journée...',
    recognitionLocale: 'fr-FR',
    synthesisNameFemale: 'Google français',
    synthesisNameMale: 'Microsoft Paul'
  },
  {
    code: 'de-DE',
    name: 'German (Deutsch)',
    flag: '🇩🇪',
    placeholder: 'Erzählen Sie mir von Ihrem Tag...',
    recognitionLocale: 'de-DE',
    synthesisNameFemale: 'Google Deutsch',
    synthesisNameMale: 'Microsoft Stefan'
  }
];
