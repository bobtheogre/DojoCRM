// Backend API client for DojoCRM
// Connects directly to Express.js backend server instead of Vercel functions

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 
  (import.meta.env.DEV ? 'http://localhost:3001/api' : '/api');

export interface KnowledgeBasePage {
  id: string;
  title: string;
  slug: string;
  content: Record<string, unknown>; // JSON content
  category?: string;
  tags: string[];
  isPublished: boolean;
  metaDescription?: string;
  viewCount: number;
  createdBy: string;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  files?: KnowledgeBaseFile[];
}

export interface KnowledgeBaseFile {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  uploadedBy: string;
  organizationId: string;
  pageId?: string;
  storagePath: string;
  createdAt: string;
  altText?: string;
  description?: string;
}

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  schoolName?: string;
  organizationId: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

class BackendAPIClient {
  private baseURL: string;
  private authToken: string | null = null;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
    // Load auth token from localStorage if available
    this.authToken = localStorage.getItem('authToken');
  }

  // Public method to set auth token (for Stack Auth integration)
  setAuthToken(token: string | null): void {
    this.authToken = token;
    if (token) {
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
    }
  }

  // Public method to make requests (for Stack Auth integration)
  async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // Authentication methods
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const result = await this.makeRequest<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    this.authToken = result.token;
    localStorage.setItem('authToken', result.token);
    
    return result;
  }

  async register(userData: {
    email: string;
    password: string;
    name: string;
    organizationName: string;
  }): Promise<{ user: User; token: string }> {
    return this.makeRequest<{ user: User; token: string }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async logout(): Promise<void> {
    this.authToken = null;
    localStorage.removeItem('authToken');
  }

  async getCurrentUser(): Promise<User> {
    return this.makeRequest<User>('/auth/me');
  }

  // Knowledge Base methods
  async getKnowledgeBasePages(params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    published?: boolean;
  }): Promise<{
    pages: KnowledgeBasePage[];
    total: number;
    page: number;
    limit: number;
  }> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    if (params?.search) searchParams.set('search', params.search);
    if (params?.category) searchParams.set('category', params.category);
    if (params?.published !== undefined) searchParams.set('published', params.published.toString());

    const query = searchParams.toString();
    return this.makeRequest<{
      pages: KnowledgeBasePage[];
      total: number;
      page: number;
      limit: number;
    }>(`/knowledge-base${query ? `?${query}` : ''}`);
  }

  async getKnowledgeBasePage(id: string): Promise<KnowledgeBasePage> {
    return this.makeRequest<KnowledgeBasePage>(`/knowledge-base/${id}`);
  }

  async getKnowledgeBasePageBySlug(slug: string): Promise<KnowledgeBasePage> {
    return this.makeRequest<KnowledgeBasePage>(`/knowledge-base/slug/${slug}`);
  }

  async createKnowledgeBasePage(pageData: {
    title: string;
    slug: string;
    content: Record<string, unknown>;
    category?: string;
    tags?: string[];
    isPublished?: boolean;
    metaDescription?: string;
  }): Promise<KnowledgeBasePage> {
    return this.makeRequest<KnowledgeBasePage>('/knowledge-base', {
      method: 'POST',
      body: JSON.stringify(pageData),
    });
  }

  async updateKnowledgeBasePage(
    id: string,
    pageData: Partial<KnowledgeBasePage>
  ): Promise<KnowledgeBasePage> {
    return this.makeRequest<KnowledgeBasePage>(`/knowledge-base/${id}`, {
      method: 'PUT',
      body: JSON.stringify(pageData),
    });
  }

  async deleteKnowledgeBasePage(id: string): Promise<void> {
    await this.makeRequest<void>(`/knowledge-base/${id}`, {
      method: 'DELETE',
    });
  }

  // File upload methods
  async uploadFile(file: File, pageId?: string): Promise<KnowledgeBaseFile> {
    const formData = new FormData();
    formData.append('file', file);
    if (pageId) formData.append('pageId', pageId);

    const headers: HeadersInit = {};
    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }

    const response = await fetch(`${this.baseURL}/files/upload`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.error || `Upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  async getFiles(pageId?: string): Promise<KnowledgeBaseFile[]> {
    const query = pageId ? `?pageId=${pageId}` : '';
    return this.makeRequest<KnowledgeBaseFile[]>(`/files${query}`);
  }

  async deleteFile(fileId: string): Promise<void> {
    await this.makeRequest<void>(`/files/${fileId}`, {
      method: 'DELETE',
    });
  }

  // Organization methods
  async getOrganization(id?: string): Promise<Organization> {
    const endpoint = id ? `/organizations/${id}` : '/organizations/current';
    return this.makeRequest<Organization>(endpoint);
  }

  // Search methods
  async searchKnowledgeBase(query: string): Promise<KnowledgeBasePage[]> {
    return this.makeRequest<KnowledgeBasePage[]>(`/knowledge-base/search?q=${encodeURIComponent(query)}`);
  }
}

// Create and export a singleton instance
export const backendAPI = new BackendAPIClient();

// Export the class for testing or custom instances
export { BackendAPIClient };
