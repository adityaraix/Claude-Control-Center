/** Shapes shared by the server, the managers and the dashboard API. */

export type Origin = 'hook' | 'owned' | 'test';

/* ---------- processes (/proc discovery) ---------- */

export type Activity = 'active' | 'idle' | 'unknown';
export type ProcessSource = 'vscode' | 'terminal';

export interface ClaudeProcess {
  pid: number;
  ppid: number;
  command: string;
  argv: string[];
  exe: string | null;
  cwd: string | null;
  cwdDisplay: string | null;
  projectName: string | null;
  startedAt: number;
  stateCode: string;
  state: string;
  activity: Activity;
  cpuPercent: number;
  memoryMb: number | null;
  version: string | null;
  source: ProcessSource;
  isChild: boolean;
}

export interface Snapshot {
  generatedAt: number;
  summary: { total: number; active: number; idle: number; unknown: number };
  processes: ClaudeProcess[];
}

/* ---------- permission requests ---------- */

export type PermissionStatus = 'pending' | 'approved' | 'denied' | 'expired' | 'resolved_terminal';

export interface PermissionInput {
  origin: Origin;
  ttlMs: number;
  sessionId?: string | null;
  pid?: number | null;
  cwd?: string | null;
  toolName: string;
  toolInput?: unknown;
}

export interface PermissionRequest {
  id: string;
  origin: Origin;
  createdAt: number;
  expiresAt: number;
  status: PermissionStatus;
  sessionId: string | null;
  pid: number | null;
  cwd: string | null;
  project: string | null;
  toolName: string;
  description: string;
  action: string;
  riskFlags: string[];
  decidedAt: number | null;
  decidedBy: string | null;
}

/* ---------- AskUserQuestion requests ---------- */

export interface Question {
  question: string;
  header: string | null;
  options: { label: string; description: string | null }[];
  multiSelect: boolean;
}

export type QuestionStatus = 'pending' | 'answered_phone' | 'answered_terminal' | 'expired';

export interface QuestionInput {
  origin: Origin;
  ttlMs: number;
  sessionId?: string | null;
  toolUseId?: string | null;
  cwd?: string | null;
  toolInput?: unknown;
}

export interface QuestionRequest {
  id: string;
  origin: Origin;
  toolUseId: string | null;
  sessionId: string | null;
  cwd: string | null;
  project: string | null;
  questions: Question[];
  rawToolInput: unknown;
  status: QuestionStatus;
  answers: Record<string, string> | null;
  createdAt: number;
  expiresAt: number;
  decidedAt: number | null;
  decidedBy: string | null;
  delivered: boolean;
}

/* ---------- session registry ---------- */

export type SessionState =
  | 'idle'
  | 'working'
  | 'waiting_permission'
  | 'waiting_question'
  | 'exited'
  | 'unknown';

export interface SessionRecord {
  sessionId: string;
  pid: number | null;
  transcriptPath: string | null;
  launchCwd: string | null;
  currentCwd: string | null;
  project: string | null;
  tty: string | null;
  source: ProcessSource | 'unknown';
  state: SessionState;
  stateSince: number;
  stateSource: string;
  lastActivityAt: number;
  firstSeenAt: number;
  endedAt: number | null;
  endReason: string | null;
  sessionTitle: string | null;
  resumable: boolean;
  resumeStatus: 'spawning' | 'failed' | null;
  pidStartTicks: string | null;
}

export interface Ancestor {
  pid?: number;
  exe?: string | null;
}

/** Metadata forwarded by the lifecycle hook. Content fields are stripped on arrival. */
export interface LifecycleEvent {
  session_id?: string;
  hook_event_name?: string;
  transcript_path?: string;
  cwd?: string;
  session_title?: string;
  source?: string;
  reason?: string;
  notification_type?: string;
  ancestors?: Ancestor[];
}

/* ---------- controller-owned sessions ---------- */

export type OwnedState = 'starting' | 'working' | 'idle' | 'exited' | 'error';

export interface OutputLine {
  role: 'assistant' | 'result';
  text: string;
  at: number;
}

export interface OwnedView {
  id: string;
  cwd: string;
  project: string;
  claudeSessionId: string | null;
  state: OwnedState;
  createdAt: number;
  lastActivityAt: number;
  exitReason: string | null;
  busy: boolean;
  output: OutputLine[];
}

export type AuditFn = (event: string, data: Record<string, unknown>) => void;
