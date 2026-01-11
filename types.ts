
export enum Language {
  ENGLISH = 'English',
  BANGLA = 'Bangla',
  TURKISH = 'Turkish',
  ARABIC = 'Arabic'
}

export type Role = 'user' | 'assistant';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
}

export interface Favorite {
  id: string;
  query: string;
  response: string;
  timestamp: number;
}
