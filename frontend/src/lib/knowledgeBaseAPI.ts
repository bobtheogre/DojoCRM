// Frontend API client for Knowledge Base - Updated to use Express backend
import { BackendAPIClient, type KnowledgeBasePage } from './backendAPI'

// Legacy interfaces for backward compatibility
export interface KBPage {
  id?: string
  title: string
  slug: string
  content: Record<string, unknown> // Rich content JSON from editor
  is_published: boolean
  created_by?: string
  organization_id?: string
  created_at?: string
  updated_at?: string
  tags?: string[]
  category?: string
  file_attachments?: KBFileUpload[]
  view_count?: number
}

export interface KBFileUpload {
  id?: string
  file_name: string
  file_url: string
  file_type: string
  file_size: number
  uploaded_by?: string
  organization_id?: string
  page_id?: string
  storage_path?: string
  created_at?: string
  alt_text?: string
  description?: string
}

class KnowledgeBaseAPI {
  private apiClient: BackendAPIClient

  constructor() {
    this.apiClient = new BackendAPIClient()
  }

  // Convert backend format to legacy format for backward compatibility
  private convertToLegacyFormat(page: KnowledgeBasePage): KBPage {
    return {
      id: page.id,
      title: page.title,
      slug: page.slug,
      content: page.content,
      is_published: page.isPublished,
      created_by: page.createdBy,
      organization_id: page.organizationId,
      created_at: page.createdAt,
      updated_at: page.updatedAt,
      tags: page.tags,
      category: page.category,
      view_count: page.viewCount,
      file_attachments: page.files?.map(file => ({
        id: file.id,
        file_name: file.fileName,
        file_url: file.fileUrl,
        file_type: file.fileType,
        file_size: file.fileSize,
        uploaded_by: file.uploadedBy,
        organization_id: file.organizationId,
        page_id: file.pageId,
        storage_path: file.storagePath,
        created_at: file.createdAt,
        alt_text: file.altText,
        description: file.description
      })) || []
    }
  }

  // Convert legacy format to backend format
  private convertFromLegacyFormat(page: Partial<KBPage>): Partial<KnowledgeBasePage> {
    return {
      id: page.id,
      title: page.title,
      slug: page.slug,
      content: page.content,
      isPublished: page.is_published,
      tags: page.tags || [],
      category: page.category,
      metaDescription: undefined // Not in legacy format
    }
  }

  // Pages API
  async getPages(filters?: {
    published?: boolean
    category?: string
    slug?: string
  }): Promise<KBPage[]> {
    try {
      const response = await this.apiClient.getKnowledgeBasePages({
        published: filters?.published,
        category: filters?.category
      })
      return response.pages.map(page => this.convertToLegacyFormat(page))
    } catch (error) {
      console.error('Failed to fetch pages:', error)
      return []
    }
  }

  async getPage(id: string): Promise<KBPage | null> {
    try {
      const page = await this.apiClient.getKnowledgeBasePage(id)
      return page ? this.convertToLegacyFormat(page) : null
    } catch (error) {
      console.error('Failed to fetch page:', error)
      return null
    }
  }

  async getPageBySlug(slug: string): Promise<KBPage | null> {
    try {
      // Search by slug using the search parameter
      const response = await this.apiClient.getKnowledgeBasePages({ search: slug })
      const matchingPage = response.pages.find(page => page.slug === slug)
      return matchingPage ? this.convertToLegacyFormat(matchingPage) : null
    } catch (error) {
      console.error('Failed to fetch page by slug:', error)
      return null
    }
  }

  async createPage(page: Omit<KBPage, 'id' | 'created_at' | 'updated_at'>): Promise<KBPage | null> {
    try {
      const backendPage = {
        title: page.title,
        slug: page.slug,
        content: page.content,
        category: page.category,
        tags: page.tags || [],
        isPublished: page.is_published,
        metaDescription: undefined
      }
      const createdPage = await this.apiClient.createKnowledgeBasePage(backendPage)
      return this.convertToLegacyFormat(createdPage)
    } catch (error) {
      console.error('Failed to create page:', error)
      return null
    }
  }

  async updatePage(id: string, updates: Partial<KBPage>): Promise<KBPage | null> {
    try {
      const backendUpdates = this.convertFromLegacyFormat(updates)
      const updatedPage = await this.apiClient.updateKnowledgeBasePage(id, backendUpdates)
      return this.convertToLegacyFormat(updatedPage)
    } catch (error) {
      console.error('Failed to update page:', error)
      return null
    }
  }

  async deletePage(id: string): Promise<boolean> {
    try {
      await this.apiClient.deleteKnowledgeBasePage(id)
      return true
    } catch (error) {
      console.error('Failed to delete page:', error)
      return false
    }
  }

  // File API
  async uploadFile(file: File, pageId?: string): Promise<KBFileUpload | null> {
    try {
      const uploadedFile = await this.apiClient.uploadFile(file, pageId)
      return {
        id: uploadedFile.id,
        file_name: uploadedFile.fileName,
        file_url: uploadedFile.fileUrl,
        file_type: uploadedFile.fileType,
        file_size: uploadedFile.fileSize,
        uploaded_by: uploadedFile.uploadedBy,
        organization_id: uploadedFile.organizationId,
        page_id: uploadedFile.pageId,
        storage_path: uploadedFile.storagePath,
        created_at: uploadedFile.createdAt,
        alt_text: uploadedFile.altText,
        description: uploadedFile.description
      }
    } catch (error) {
      console.error('Failed to upload file:', error)
      return null
    }
  }

  async getFiles(pageId?: string): Promise<KBFileUpload[]> {
    try {
      const files = await this.apiClient.getFiles(pageId)
      return files.map(file => ({
        id: file.id,
        file_name: file.fileName,
        file_url: file.fileUrl,
        file_type: file.fileType,
        file_size: file.fileSize,
        uploaded_by: file.uploadedBy,
        organization_id: file.organizationId,
        page_id: file.pageId,
        storage_path: file.storagePath,
        created_at: file.createdAt,
        alt_text: file.altText,
        description: file.description
      }))
    } catch (error) {
      console.error('Failed to fetch files:', error)
      return []
    }
  }

  async deleteFile(id: string): Promise<boolean> {
    try {
      await this.apiClient.deleteFile(id)
      return true
    } catch (error) {
      console.error('Failed to delete file:', error)
      return false
    }
  }

  // Search functionality
  async searchPages(query: string): Promise<KBPage[]> {
    try {
      const response = await this.apiClient.getKnowledgeBasePages({ search: query })
      return response.pages.map(page => this.convertToLegacyFormat(page))
    } catch (error) {
      console.error('Failed to search pages:', error)
      return []
    }
  }

  // Categories functionality  
  async getCategories(): Promise<string[]> {
    try {
      // Get all pages and extract unique categories
      const response = await this.apiClient.getKnowledgeBasePages()
      const categories = Array.from(new Set(
        response.pages
          .map(page => page.category)
          .filter(category => category && category.trim() !== '')
      )) as string[]
      return categories.sort()
    } catch (error) {
      console.error('Failed to fetch categories:', error)
      return []
    }
  }
}

// Export singleton instance for backward compatibility
export const knowledgeBaseAPI = new KnowledgeBaseAPI()

// Export class for new implementations
export default KnowledgeBaseAPI
