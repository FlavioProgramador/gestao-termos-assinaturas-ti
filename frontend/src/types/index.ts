export type UserRole = 'TI_ADMIN';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  role: UserRole;
  role_display: string;
  cpf?: string;
  registration_id?: string;
  position?: string;
  department?: string;
  manager_name?: string;
  is_staff?: boolean;
}

export type TermStatus =
  | 'DRAFT'
  | 'PENDING_SIGNATURES'
  | 'PENDING_IT_SIGNATURE'
  | 'COMPLETED'
  | 'CANCELLED';

export type DataSource = 'CORPORATE_DATABASE' | 'MANUAL' | 'MANUAL_OVERRIDE' | 'SYSTEM';

export type SignerRole = 'EMPLOYEE' | 'MANAGER' | 'IT';
export type SignatureStatus = 'LOCKED' | 'PENDING' | 'SIGNED';

export interface TermSignature {
  id: number;
  term: number;
  user?: number;
  signer_role: SignerRole;
  signer_role_display: string;
  signer_name: string;
  signer_email: string;
  signer_cpf?: string;
  status: SignatureStatus;
  status_display: string;
  signed_at?: string | null;
  ip_address?: string | null;
  declaration_text: string;
  signature_image?: string | null;
  created_at: string;
  updated_at: string;
}

export interface TermDataField {
  id: number;
  field_name: string;
  field_value: string;
  source: DataSource;
  source_display: string;
  original_value?: string;
  edited_at?: string;
}

export interface Template {
  id: number;
  name: string;
  slug: string;
  description: string;
  content: string;
  version: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SharePointSync {
  id: number;
  term: number;
  term_number: string;
  file_id?: string;
  file_url?: string;
  file_path?: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  status_display: string;
  error_message?: string;
  attempt_count: number;
  last_attempt_at?: string;
  created_at: string;
  updated_at: string;
}

export interface TermHistoryItem {
  id: number;
  term: number;
  term_number: string;
  action: string;
  action_display: string;
  description: string;
  performed_by_name?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface Term {
  id: number;
  number: string;
  template: number;
  template_name: string;
  template_version: string;
  template_content_snapshot?: string;
  rendered_content_snapshot?: string;
  status: TermStatus;
  status_display: string;
  created_by?: number;
  employee_external_id?: string;
  employee_name: string;
  employee_email?: string;
  employee_cpf?: string;
  employee_position?: string;
  manager_name?: string;
  manager_email?: string;
  document_file?: string;
  document_hash?: string;
  completed_at?: string;
  cancelled_at?: string;
  cancellation_reason?: string;
  signatures?: TermSignature[];
  data_fields?: TermDataField[];
  history?: TermHistoryItem[];
  sharepoint_sync?: SharePointSync;
  sharepoint_status?: string;
  equipments?: Equipment[];
  created_at: string;
  updated_at: string;
}

export interface CorporateEmployee {
  external_id: string;
  registration_id: string;
  name: string;
  cpf: string;
  position: string;
  department: string;
  email: string;
  manager_name: string;
  manager_email: string;
  manager_position?: string;
  status: string;
}

export interface DashboardStats {
  total: number;
  drafts: number;
  pending_signatures: number;
  pending_it: number;
  completed: number;
  cancelled: number;
  sharepoint_failed: number;
  recent_terms: Term[];
  terms_by_month?: { month: string; signed: number; pending: number }[];
  pending_by_position?: { position: string; count: number }[];
  avg_signature_time?: string;
  terms_by_status?: { status: string; count: number }[];
  terms_by_template?: { template: string; count: number }[];
  total_by_position?: { position: string; count: number }[];
  cancelled_by_month?: { month: string; count: number }[];
  avg_time_by_month?: { month: string; hours: number }[];
  pending_by_manager?: { manager: string; count: number }[];
}

export interface Equipment {
  id: number;
  name: string;
  serial_number: string;
  asset_tag?: string;
  status: 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE' | 'DECOMMISSIONED';
  status_display?: string;
  purchase_date?: string;
  created_at: string;
  updated_at: string;
}

export interface EquipmentLineageItem {
  id: number;
  number: string;
  status: TermStatus;
  status_display: string;
  employee_name: string;
  employee_position?: string;
  created_at: string;
  completed_at?: string;
  cancelled_at?: string;
}

export interface EquipmentLineageResponse {
  equipment: Equipment;
  lineage: EquipmentLineageItem[];
}
