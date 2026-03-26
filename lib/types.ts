export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  EDITING = 'EDITING',
  ERROR = 'ERROR'
}

export interface ProcessingState {
  status: AppStatus;
  progress: number;
  message: string;
  error?: string;
}

export interface ExtractedData {
  text: string;
  originalImageUrl: string;
}
