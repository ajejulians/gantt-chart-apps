export interface Marker {
  id: string;
  type: 'milestone' | 'sprint-boundary' | 'note';
  label: string;
}

export interface Task {
  id: string;
  name: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  color?: string;
  markers?: Marker[];
}
