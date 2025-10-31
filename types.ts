export enum LearningStyle {
  FiveYearOld = "Explain it like I'm 5",
  Storyteller = "Tell me a story",
  Analogy = "Use an analogy",
  Expert = "Technical deep-dive",
  Socratic = "Socratic method (ask me questions)",
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  color?: string;
}

export interface ColorTheme {
  primary: string;
  accent: string;
  userBubble: string;
  userBubbleText: string;
  botBubble: string;
  botBubbleText: string;
  gradientFrom: string;
  gradientTo: string;
  userIcon: string;
  botIcon: string;
  background: string;
  text: string;
}

export interface LearningThread {
  id: string;
  title: string;
  messages: ChatMessage[];
  learningStyle: LearningStyle;
  colorTheme: ColorTheme | null;
}
