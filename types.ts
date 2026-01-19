
export enum WebhookStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface LogEntry {
  id: string;
  timestamp: string;
  status: WebhookStatus;
  message: string;
}
