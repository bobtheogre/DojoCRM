// Serverless API client for DojoCRM
// Replaces the Supabase client with direct API calls to our Vercel functions

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-app.vercel.app/api' 
  : 'http://localhost:3000/api';

export interface KnowledgeBasePage {
  id: string;
  title: string;
  slug: string;
  content: string;
  category?: string;
  tags: string[];
  is_published: boolean;
  meta_description?: string;
  view_count: number;
  created_by: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
  files?: KnowledgeBaseFile[];
}

export interface KnowledgeBaseFile {
  id: string;
  file_name: string;
  file_path: string;
  public_id: string;
  file_size: number;
  mime_type: string;
  description?: string;
  page_id?: string;
  uploaded_by: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreatePageData {
  title: string;
  content: string;
  category?: string;
  tags?: string[];
  isPublished?: boolean;
  metaDescription?: string;
  createdBy: string;
  organizationId: string;
}

export interface UpdatePageData {
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
  isPublished?: boolean;
  metaDescription?: string;
  organizationId: string;
}

export interface GetPagesParams {
  organization_id: string;
  published?: boolean;
  category?: string;
  slug?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

class ServerlessAPI {
  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(error.error || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // Knowledge Base Pages
  async getPages(params: GetPagesParams): Promise<{ data: KnowledgeBasePage[] }> {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, value.toString());
      }
    });

    return this.request(`/pages?${searchParams.toString()}`);
  }

  async getPage(id: string, organizationId: string): Promise<{ data: KnowledgeBasePage }> {
    return this.request(`/pages/${id}?organization_id=${organizationId}`);
  }

  async createPage(data: CreatePageData): Promise<{ data: KnowledgeBasePage }> {
    return this.request('/pages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updatePage(id: string, data: UpdatePageData): Promise<{ data: KnowledgeBasePage }> {
    return this.request(`/pages/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deletePage(id: string, organizationId: string): Promise<{ message: string }> {
    return this.request(`/pages/${id}?organization_id=${organizationId}`, {
      method: 'DELETE',
    });
  }

  // File Management
  async uploadFile(
    file: File, 
    organizationId: string, 
    pageId?: string, 
    description?: string
  ): Promise<{ data: KnowledgeBaseFile }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('organizationId', organizationId);
    
    if (pageId) formData.append('pageId', pageId);
    if (description) formData.append('description', description);

    const response = await fetch(`${API_BASE_URL}/files`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Upload failed' }));
      throw new Error(error.error || `Upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  async deleteFile(id: string, organizationId: string): Promise<{ message: string }> {
    return this.request(`/files/${id}?organization_id=${organizationId}`, {
      method: 'DELETE',
    });
  }

  async getPageFiles(pageId: string, organizationId: string): Promise<{ data: KnowledgeBaseFile[] }> {
    return this.request(`/files/page/${pageId}?organization_id=${organizationId}`);
  }

  // Categories
  async getCategories(organizationId: string): Promise<{ data: string[] }> {
    return this.request(`/pages/categories?organization_id=${organizationId}`);
  }
}

// Export singleton instance
export const serverlessAPI = new ServerlessAPI();

// Helper function to get organization ID from Neon Auth
// This will be implemented once we integrate Neon Auth
export function getCurrentOrganizationId(): string {
  // TODO: Implement with Neon Auth
  // For now, return a placeholder
  return 'temp-org-id';
}
