// Knowledge Base API wrapper for DojoCRM
// Updated to use backend Express server instead of Supabase

import { backendAPI, type KnowledgeBasePage as BackendKBPage } from './backendAPI';

// Legacy interface for backwards compatibility
export interface KBPage {
  id?: string;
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
  files?: KBFile[];
}

export interface KBFile {
  id: string;
  file_name: string;
  file_path: string;
  public_id: string;
  file_size: number;
  file_type: string;
  page_id?: string;
  created_at: string;
  alt_text?: string;
  description?: string;
}

// Convert backend format to legacy format for compatibility
const convertToLegacyPage = (page: BackendKBPage): KBPage => ({
  id: page.id,
  title: page.title,
  slug: page.slug,
  content: typeof page.content === 'string' ? page.content : JSON.stringify(page.content),
  category: page.category,
  tags: page.tags,
  is_published: page.isPublished,
  meta_description: page.metaDescription,
  view_count: page.viewCount,
  created_by: page.createdBy,
  organization_id: page.organizationId,
  created_at: page.createdAt,
  updated_at: page.updatedAt,
  files: page.files?.map(file => ({
    id: file.id,
    file_name: file.fileName,
    file_path: file.fileUrl,
    public_id: file.storagePath,
    file_size: file.fileSize,
    file_type: file.fileType,
    page_id: file.pageId,
    created_at: file.createdAt,
    alt_text: file.altText,
    description: file.description,
  })),
});

// Convert legacy format to backend format
const convertFromLegacyPage = (page: Partial<KBPage>): Partial<BackendKBPage> => ({
  id: page.id,
  title: page.title,
  slug: page.slug,
  content: page.content ? JSON.parse(page.content) : undefined,
  category: page.category,
  tags: page.tags,
  isPublished: page.is_published,
  metaDescription: page.meta_description,
  viewCount: page.view_count,
  createdBy: page.created_by,
  organizationId: page.organization_id,
  createdAt: page.created_at,
  updatedAt: page.updated_at,
});

class KnowledgeBaseAPI {
  async getPages(filters?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    published?: boolean;
  }): Promise<KBPage[]> {
    try {
      const result = await backendAPI.getKnowledgeBasePages(filters);
      return result.pages.map(convertToLegacyPage);
    } catch (error) {
      console.error('Error fetching pages:', error);
      throw error;
    }
  }

  async getPage(id: string): Promise<KBPage> {
    try {
      const page = await backendAPI.getKnowledgeBasePage(id);
      return convertToLegacyPage(page);
    } catch (error) {
      console.error('Error fetching page:', error);
      throw error;
    }
  }

  async getPageBySlug(slug: string): Promise<KBPage> {
    try {
      const page = await backendAPI.getKnowledgeBasePageBySlug(slug);
      return convertToLegacyPage(page);
    } catch (error) {
      console.error('Error fetching page by slug:', error);
      throw error;
    }
  }

  async createPage(pageData: Omit<KBPage, 'id' | 'created_at' | 'updated_at' | 'view_count' | 'created_by' | 'organization_id'>): Promise<KBPage> {
    try {
      const backendPageData = {
        title: pageData.title,
        slug: pageData.slug,
        content: JSON.parse(pageData.content || '{}'),
        category: pageData.category,
        tags: pageData.tags,
        isPublished: pageData.is_published,
        metaDescription: pageData.meta_description,
      };
      
      const page = await backendAPI.createKnowledgeBasePage(backendPageData);
      return convertToLegacyPage(page);
    } catch (error) {
      console.error('Error creating page:', error);
      throw error;
    }
  }

  async updatePage(id: string, pageData: Partial<KBPage>): Promise<KBPage> {
    try {
      const backendPageData = convertFromLegacyPage(pageData);
      const page = await backendAPI.updateKnowledgeBasePage(id, backendPageData);
      return convertToLegacyPage(page);
    } catch (error) {
      console.error('Error updating page:', error);
      throw error;
    }
  }

  async deletePage(id: string): Promise<void> {
    try {
      await backendAPI.deleteKnowledgeBasePage(id);
    } catch (error) {
      console.error('Error deleting page:', error);
      throw error;
    }
  }

  async uploadFile(file: File, pageId?: string): Promise<KBFile> {
    try {
      const backendFile = await backendAPI.uploadFile(file, pageId);
      return {
        id: backendFile.id,
        file_name: backendFile.fileName,
        file_path: backendFile.fileUrl,
        public_id: backendFile.storagePath,
        file_size: backendFile.fileSize,
        file_type: backendFile.fileType,
        page_id: backendFile.pageId,
        created_at: backendFile.createdAt,
        alt_text: backendFile.altText,
        description: backendFile.description,
      };
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }

  async getFiles(pageId?: string): Promise<KBFile[]> {
    try {
      const files = await backendAPI.getFiles(pageId);
      return files.map(file => ({
        id: file.id,
        file_name: file.fileName,
        file_path: file.fileUrl,
        public_id: file.storagePath,
        file_size: file.fileSize,
        file_type: file.fileType,
        page_id: file.pageId,
        created_at: file.createdAt,
        alt_text: file.altText,
        description: file.description,
      }));
    } catch (error) {
      console.error('Error fetching files:', error);
      throw error;
    }
  }

  async deleteFile(fileId: string): Promise<void> {
    try {
      await backendAPI.deleteFile(fileId);
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }

  async searchPages(query: string): Promise<KBPage[]> {
    try {
      const pages = await backendAPI.searchKnowledgeBase(query);
      return pages.map(convertToLegacyPage);
    } catch (error) {
      console.error('Error searching pages:', error);
      throw error;
    }
  }

  async getCategories(): Promise<string[]> {
    try {
      // For now, we'll extract categories from existing pages
      // This could be enhanced with a dedicated categories endpoint
      const pages = await this.getPages();
      const categories = new Set<string>();
      pages.forEach(page => {
        if (page.category) {
          categories.add(page.category);
        }
      });
      return Array.from(categories).sort();
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }
}

export const knowledgeBaseAPI = new KnowledgeBaseAPI();
