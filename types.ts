export interface ParsedEvent {
  title: string;
  startDate: string; // ISO String
  endDate: string;   // ISO String
  description: string;
  attendees: string[]; // Email list
  location: string;
}

export interface HistoryItem extends ParsedEvent {
  id: string;
  createdAt: number;
  timezone: string;
}

export enum AppView {
  INPUT = 'INPUT',
  REVIEW = 'REVIEW',
  HISTORY = 'HISTORY'
}

export const POPULAR_TIMEZONES = [
  { value: 'Europe/London', label: '🇬🇧 伦敦 (London) - Default' },
  { value: 'Asia/Shanghai', label: '🇨🇳 北京 (Beijing)' },
  { value: 'America/New_York', label: '🇺🇸 纽约 (New York)' },
  { value: 'Asia/Tokyo', label: '🇯🇵 东京 (Tokyo)' },
  { value: 'Australia/Sydney', label: '🇦🇺 悉尼 (Sydney)' },
  { value: 'UTC', label: '🌐 UTC' },
];
