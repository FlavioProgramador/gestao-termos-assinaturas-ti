import {
  User, Template, Term, CorporateEmployee, DashboardStats,
  TermHistoryItem, TermSignature, SharePointSync,
  Equipment, EquipmentLineageResponse
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

class ApiService {
  private currentUserId: number | null = null;
  private currentUserRole: string | null = null;
  private accessToken: string | null = null;

  // Interceptor State
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  private onRefreshed(token: string) {
    this.refreshSubscribers.forEach(cb => cb(token));
    this.refreshSubscribers = [];
  }

  private addRefreshSubscriber(cb: (token: string) => void) {
    this.refreshSubscribers.push(cb);
  }

  setUserContext(userId: number, role: string, token?: string | null) {
    this.currentUserId = userId;
    this.currentUserRole = role;
    if (token !== undefined) {
      this.accessToken = token;
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    const token = this.accessToken || (typeof window !== 'undefined' ? localStorage.getItem('sgta_access_token') : null);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (this.currentUserId) {
      headers['X-User-Id'] = String(this.currentUserId);
    }
    if (this.currentUserRole) {
      headers['X-User-Role'] = this.currentUserRole;
    }

    let response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401 && typeof window !== 'undefined') {
      const refreshToken = localStorage.getItem('sgta_refresh_token');
      if (refreshToken) {
        if (!this.isRefreshing) {
          this.isRefreshing = true;
          try {
            const refreshRes = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ refresh: refreshToken }),
            });
            if (refreshRes.ok) {
              const data = await refreshRes.json();
              this.accessToken = data.access;
              localStorage.setItem('sgta_access_token', data.access);
              document.cookie = `sgta_token=${encodeURIComponent(data.access)}; path=/; max-age=604800; SameSite=Lax`;
              this.onRefreshed(data.access);
            } else {
              await this.logout();
              throw new Error('Sessão expirada. Por favor, faça login novamente.');
            }
          } catch (error) {
            await this.logout();
            throw error;
          } finally {
            this.isRefreshing = false;
          }
        }
        // Aguarda a fila de espera resolver com o novo token
        const newAccessToken = await new Promise<string>(resolve => {
          this.addRefreshSubscriber(token => resolve(token));
        });
        
        headers['Authorization'] = `Bearer ${newAccessToken}`;
        response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
      } else {
        await this.logout();
      }
    }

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
  async login(email: string, password: string): Promise<User> {
    const user = await this.request<User & { access_token?: string; refresh_token?: string }>('/auth/users/login/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this.setUserContext(user.id, user.role, user.access_token || null);
    if (typeof window !== 'undefined') {
      localStorage.setItem('sgta_user_id', String(user.id));
      if (user.access_token) {
        localStorage.setItem('sgta_access_token', user.access_token);
        document.cookie = `sgta_token=${encodeURIComponent(user.access_token)}; path=/; max-age=604800; SameSite=Lax`;
      }
      if (user.refresh_token) {
        localStorage.setItem('sgta_refresh_token', user.refresh_token);
      }
    }
    return user;
  }

  async logout(): Promise<void> {
    this.setUserContext(0, '', null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sgta_user_id');
      localStorage.removeItem('sgta_access_token');
      localStorage.removeItem('sgta_refresh_token');
      document.cookie = 'sgta_token=; path=/; max-age=0; SameSite=Lax';
    }
  }

  async getCurrentUser(): Promise<User | null> {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('sgta_access_token');
      const storedId = localStorage.getItem('sgta_user_id');
      if (storedToken) {
        this.accessToken = storedToken;
      }
      if (storedId) {
        this.currentUserId = Number(storedId);
        this.currentUserRole = 'TI_ADMIN';
      }
    }
    if (!this.accessToken && !this.currentUserId) {
      return null;
    }
    try {
      return await this.request<User>('/auth/users/me/');
    } catch (err) {
      await this.logout();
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
  async getTerms(params: Record<string, string | number> = {}): Promise<{ count: number; results: Term[] }> {
    const query = new URLSearchParams(params as Record<string, string>).toString();
    const res = await this.request<{ count?: number; results?: Term[] } | Term[]>(`/terms/?${query}`);
    if (Array.isArray(res)) {
      return { count: res.length, results: res };
    }
    return { count: res.count || 0, results: res.results || [] };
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
    id: number;
    term_number: string;
    template_name: string;
    employee_name: string;
    employee_position?: string;
    status: string;
    status_display: string;
    document_hash: string;
    is_valid: boolean;
    completed_at?: string;
    created_at: string;
    signatures: Array<{
      role: string;
      name: string;
      email: string;
      status: string;
      signed_at?: string | null;
    }>;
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

  // Equipments (Asset Lineage)
  async getEquipments(): Promise<Equipment[]> {
    const res = await this.request<{ results?: Equipment[] } | Equipment[]>('/terms/equipments/');
    return Array.isArray(res) ? res : (res.results || []);
  }

  async getEquipment(id: number): Promise<Equipment> {
    return this.request<Equipment>(`/terms/equipments/${id}/`);
  }

  async getEquipmentLineage(id: number): Promise<EquipmentLineageResponse> {
    return this.request<EquipmentLineageResponse>(`/terms/equipments/${id}/lineage/`);
  }

  async createEquipment(data: Partial<Equipment>): Promise<Equipment> {
    return this.request<Equipment>('/terms/equipments/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateEquipment(id: number, data: Partial<Equipment>): Promise<Equipment> {
    return this.request<Equipment>(`/terms/equipments/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }
}

export const api = new ApiService();
