export type SceneName = 'paper' | 'dark' | 'dawn';

export interface TimelineChip {
  id: string;
  label: string;
  detail: string;
}

export interface TimelineItem {
  id: string;
  index: string;
  title: string;
  text: string;
  effect?: 'flicker';
  chips?: TimelineChip[];
}

export interface TimelineSectionData {
  id: string;
  eyebrow: string;
  heading: string;
  dashed?: boolean;
  scene: SceneName;
  items: TimelineItem[];
}

export interface PollOption {
  id: string;
  label: string;
  response: string;
  basePercent: number;
}