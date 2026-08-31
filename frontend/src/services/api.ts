import {
  User, Template, Term, CorporateEmployee, DashboardStats,
  TermHistoryItem, TermSignature, SharePointSync
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

class ApiService {
  private currentUserId: number | null = null;
  private currentUserRole: string | null = null;

  setUserContext(userId: number, role: string) {
    this.currentUserId = userId;
    this.currentUserRole = role;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.currentUserId) {
      headers['X-User-Id'] = String(this.currentUserId);
    }
    if (this.currentUserRole) {
      headers['X-User-Role'] = this.currentUserRole;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMsg = `Erro na requisição (${response.status})`;
      try {
        const errorData = await response.json();
        errorMsg = errorData.detail || JSON.stringify(errorData);
      } catch (_) {}
      throw new Error(errorMsg);
    }

    return response.json();
  }

  // Users & Auth
  async login(email: string, password: string):Promise<User> {
    const user = await this.request<User>('/auth/users/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setUserContext(user.id, user.role);
    if (typeof window !== 'undefined') {
      localStorage.setItem('sgta_user_id', String(user.id));
    }
    return user;
  }

  async logout(): Promise<void> {
    this.setUserContext(0, '');
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sgta_user_id');
    }
  }

  async getCurrentUser(): Promise<User | null> {
    if (!this.currentUserId && typeof window !== 'undefined') {
      const stored = localStorage.getItem('sgta_user_id');
      if (stored) {
        this.setUserContext(Number(stored), 'TI_ADMIN');
      }
    }
    if (!this.currentUserId) {
      return null;
    }
    try {
      return await this.request<User>('/auth/users/me/');
    } catch (err) {
      this.setUserContext(0, '');
      if (typeof window !== 'undefined') {
        localStorage.removeItem('sgta_user_id');
      }
      return null;
    }
  }

  // Templates
  async getTemplates(activeOnly = false): Promise<Template[]> {
    const res = await this.request<{ results?: Template[] } | Template[]>(`/templates/?active_only=${activeOnly}`);
    return Array.isArray(res) ? res : (res.results || []);
  }

  async getTemplate(id: number): Promise<Template> {
    return this.request<Template>(`/templates/${id}/`);
  }

  async previewTemplate(templateId: number, variables: Record<string, string>): Promise<{ rendered_content: string }> {
    return this.request<{ rendered_content: string }>('/templates/preview/', {
      method: 'POST',
      body: JSON.stringify({ template_id: templateId, variables }),
    });
  }

  // Corporate Directory (Read-only)
  async searchEmployees(query: string): Promise<CorporateEmployee[]> {
    return this.request<CorporateEmployee[]>(`/corporate/employees/?q=${encodeURIComponent(query)}`);
  }

  async getEmployee(externalId: string): Promise<CorporateEmployee> {
    return this.request<CorporateEmployee>(`/corporate/employees/${externalId}/`);
  }

  // Terms
  async getTerms(params: Record<string, string> = {}): Promise<Term[]> {
    const query = new URLSearchParams(params).toString();
    const res = await this.request<{ results?: Term[] } | Term[]>(`/terms/?${query}`);
    return Array.isArray(res) ? res : (res.results || []);
  }

  async getTerm(id: number): Promise<Term> {
    return this.request<Term>(`/terms/${id}/`);
  }

  async createTerm(payload: {
    template_id: number;
    send_now: boolean;
    employee: Record<string, any>;
    equipment: Record<string, any>;
  }): Promise<Term> {
    return this.request<Term>('/terms/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async updateDraft(id: number, payload: {
    employee: Record<string, any>;
    equipment: Record<string, any>;
  }): Promise<Term> {
    return this.request<Term>(`/terms/${id}/update_draft/`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  }

  async sendForSignatures(id: number): Promise<Term> {
    return this.request<Term>(`/terms/${id}/send_signatures/`, {
      method: 'POST',
    });
  }

  async cancelTerm(id: number, reason: string): Promise<Term> {
    return this.request<Term>(`/terms/${id}/cancel/`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  async getDashboardStats(): Promise<DashboardStats> {
    return this.request<DashboardStats>('/terms/dashboard_stats/');
  }

  // Signatures
  async signTerm(termId: number, signerRole: string, declarationAccepted = true, signatureImage?: string): Promise<TermSignature> {
    return this.request<TermSignature>(`/signatures/sign/${termId}/`, {
      method: 'POST',
      body: JSON.stringify({
        signer_role: signerRole,
        declaration_accepted: declarationAccepted,
        signature_image: signatureImage || null,
      }),
    });
  }

  // Documents
  getPdfDownloadUrl(termId: number): string {
    return `${API_BASE_URL}/documents/terms/${termId}/pdf/`;
  }

  async verifyDocumentHash(termId: number): Promise<{
    term_number: string;
    document_hash: string;
    is_valid: boolean;
  }> {
    return this.request(`/documents/terms/${termId}/verify/`);
  }

  // SharePoint
  async retrySharePointSync(syncId: number): Promise<SharePointSync> {
    return this.request<SharePointSync>(`/sharepoint/sync/${syncId}/retry/`, {
      method: 'POST',
    });
  }

  // Audit History
  async getAuditHistory(termId?: number): Promise<TermHistoryItem[]> {
    const url = termId ? `/audit/history/?term_id=${termId}` : '/audit/history/';
    const res = await this.request<{ results?: TermHistoryItem[] } | TermHistoryItem[]>(url);
    return Array.isArray(res) ? res : (res.results || []);
  }
}

export const api = new ApiService();
