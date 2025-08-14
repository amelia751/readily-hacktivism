export interface SpeechLevelInfo {
  level: string;
  minScore: number;
  maxScore: number;
  comment: string;
  encouragement: string;
}

export const SPEECH_LEVELS: SpeechLevelInfo[] = [
  {
    level: 'Native',
    minScore: 90,
    maxScore: 100,
    comment: 'Outstanding! Your pronunciation is virtually indistinguishable from a native speaker.',
    encouragement: 'You have mastered the nuances of pronunciation. Continue practicing to maintain this excellent level.'
  },
  {
    level: 'Proficient',
    minScore: 80,
    maxScore: 89,
    comment: 'Excellent work! Your pronunciation is clear and natural. Native speakers can easily understand you.',
    encouragement: 'You\'re very close to native-level pronunciation. Focus on the subtle details to reach the next level.'
  },
  {
    level: 'Advanced',
    minScore: 70,
    maxScore: 79,
    comment: 'Great progress! Your pronunciation is generally clear with occasional minor errors.',
    encouragement: 'You\'re doing well! Work on consistency and those challenging sounds to reach proficiency.'
  },
  {
    level: 'Intermediate',
    minScore: 60,
    maxScore: 69,
    comment: 'Good effort! Native speakers may sometimes need to listen carefully to understand you.',
    encouragement: 'You\'re making solid progress. Focus on the sounds that challenge you most to advance further.'
  },
  {
    level: 'Beginner',
    minScore: 40,
    maxScore: 59,
    comment: 'You\'re on the right track! There are several pronunciation areas that need attention.',
    encouragement: 'Keep practicing! Every session brings you closer to clearer pronunciation. Focus on the basics first.'
  },
  {
    level: 'Novice',
    minScore: 0,
    maxScore: 39,
    comment: 'This is just the beginning of your pronunciation journey. There\'s lots of room for improvement.',
    encouragement: 'Don\'t worry - everyone starts here! With consistent practice, you\'ll see significant improvement soon.'
  }
];

export const getSpeechLevelInfo = (score: number): SpeechLevelInfo => {
  return SPEECH_LEVELS.find(level => 
    score >= level.minScore && score <= level.maxScore
  ) || SPEECH_LEVELS[SPEECH_LEVELS.length - 1]; // Default to Novice if not found
};
