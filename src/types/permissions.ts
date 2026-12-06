export type PermStatus = 'ok' | 'warning' | 'error';

export interface PermIssue {
  code: string;
  level: 'info' | 'warning' | 'error';
  message: string;
}

export interface PermModuleSummary {
  module: string;
  status: PermStatus;
  missing: string[];
  notes?: string;
}

export interface PermissionsSummaryResponse {
  guildId: string;
  generatedAt: string;
  overall: { status: PermStatus; issues: PermIssue[] };
  modules: PermModuleSummary[];
}

export type CheckType = 'permission' | 'scope' | 'intent' | 'channel-permission';
export type Requirement = 'required' | 'optional';

export interface PermCheckItem {
  key: string;
  type: CheckType;
  required: Requirement;
  present: boolean;
  source: string; // e.g. bot_role | oauth_scope | gateway_intent | channel:ID
  explanation?: string;
}

export interface PermRecommendation {
  key: string;
  reason: string;
  impact: 'low' | 'medium' | 'high';
}

export interface AffectedChannelResource {
  type: 'channel';
  id: string;
  name?: string;
  missing?: string[];
  denied?: string[];
}

export interface AffectedRoleHierarchyResource {
  type: 'role_hierarchy';
  blockedRoleIds: string[];
  note?: string;
}

export type AffectedResource = AffectedChannelResource | AffectedRoleHierarchyResource;

export interface PermissionsDetailsResponse {
  guildId: string;
  module: string;
  status: PermStatus;
  checks: PermCheckItem[];
  recommendations: PermRecommendation[];
  affectedResources: AffectedResource[];
}

export interface AuditItem {
  id: string;
  timestamp: string;
  actor: { id: string; name?: string | null };
  change: { target: CheckType | 'permission' | 'scope' | 'intent' | 'channel-permission'; key: string; action: 'granted' | 'revoked' | 'modified'; context?: Record<string, unknown> | null };
  moduleImpact?: string[];
}

export interface PermissionsAuditResponse {
  guildId: string;
  items: AuditItem[];
  nextCursor: string | null;
}

export interface FixRequestBody {
  module: string;
  missing: string[];
  preferred?: string[];
  requesterId?: string;
}

export interface FixResponseBody {
  guildId: string;
  module: string;
  inviteUrl: string;
  steps: Array<
    | { type: 'open-url'; label: string; href: string }
    | { type: 'instruction'; label: string }
  >;
  postChecks: string[];
}

// Einheitliches Fehlerpayload der Permissions‑API (vom Backend durchgereicht)
export interface ApiErrorPayload {
  error?: string; // z. B. 'permission_data_inconsistent' | 'upstream_unavailable'
  message?: string;
}
