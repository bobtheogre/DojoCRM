import { useState, useEffect, useCallback } from 'react'
import { knowledgeBaseAPI, type KBPage } from '../lib/knowledgeBaseAPI'

interface KnowledgeBaseAdminProps {
  className?: string
}

export function KnowledgeBaseAdmin({ className = '' }: KnowledgeBaseAdminProps) {
  const [pages, setPages] = useState<KBPage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingPage, setEditingPage] = useState<KBPage | null>(null)
  const [categories, setCategories] = useState<string[]>([])

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    content: '{}', // JSON string for now
    category: '',
    tags: '',
    is_published: false,
  })

  // File upload state
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({})

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const [pagesData, categoriesData] = await Promise.all([
        knowledgeBaseAPI.getPages(), // Get all pages for admin
        knowledgeBaseAPI.getCategories(),
      ])

      setPages(pagesData)
      setCategories(categoriesData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const resetForm = () => {
    setFormData({
      title: '',
      content: '{}',
      category: '',
      tags: '',
      is_published: false,
    })
    setSelectedFiles([])
    setUploadProgress({})
    setEditingPage(null)
    setShowCreateForm(false)
  }

  const handleEdit = (page: KBPage) => {
    setFormData({
      title: page.title,
      content: JSON.stringify(page.content, null, 2),
      category: page.category || '',
      tags: page.tags?.join(', ') || '',
      is_published: page.is_published,
    })
    setEditingPage(page)
    setShowCreateForm(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setError(null)

      // Parse content JSON
      let contentObj
      try {
        contentObj = JSON.parse(formData.content)
      } catch {
        throw new Error('Invalid JSON content')
      }

      const pageData = {
        title: formData.title,
        slug: '', // Will be generated server-side
        content: contentObj,
        category: formData.category || undefined,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined,
        is_published: formData.is_published,
      }

      let savedPage: KBPage | null
      if (editingPage) {
        savedPage = await knowledgeBaseAPI.updatePage(editingPage.id!, pageData)
      } else {
        savedPage = await knowledgeBaseAPI.createPage(pageData)
      }

      if (!savedPage) {
        throw new Error('Failed to save page')
      }

      // Upload files if any
      if (selectedFiles.length > 0) {
        await uploadFiles(savedPage.id!)
      }

      resetForm()
      loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save page')
    }
  }

  const uploadFiles = async (pageId: string) => {
    for (const file of selectedFiles) {
      try {
        setUploadProgress(prev => ({ ...prev, [file.name]: 0 }))
        
        await knowledgeBaseAPI.uploadFile(file, pageId)
        
        setUploadProgress(prev => ({ ...prev, [file.name]: 100 }))
      } catch (err) {
        console.error(`Failed to upload ${file.name}:`, err)
        setError(err instanceof Error ? err.message : `Failed to upload ${file.name}`)
      }
    }
  }

  const handleDelete = async (page: KBPage) => {
    if (!confirm(`Are you sure you want to delete "${page.title}"?`)) {
      return
    }

    try {
      await knowledgeBaseAPI.deletePage(page.id!)
      loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete page')
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml', 'application/pdf']
    const validFiles = files.filter(file => {
      const isValidType = validTypes.includes(file.type)
      const isValidSize = file.size <= 10 * 1024 * 1024 // 10MB
      return isValidType && isValidSize
    })

    if (validFiles.length !== files.length) {
      setError('Some files were rejected. Only JPG, PNG, SVG, and PDF files under 10MB are allowed.')
    }

    setSelectedFiles(validFiles)
  }

  if (loading) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded mb-4 w-1/3"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-6 bg-gray-200 rounded w-full"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`p-6 ${className}`}>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Knowledge Base Admin</h1>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
        >
          Create New Page
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          <strong>Error:</strong> {error}
          <button 
            onClick={() => setError(null)}
            className="ml-4 text-red-600 hover:text-red-800"
          >
            ×
          </button>
        </div>
      )}

      {showCreateForm && (
        <div className="bg-white rounded-lg shadow-lg border p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">
              {editingPage ? 'Edit Page' : 'Create New Page'}
            </h2>
            <button
              onClick={resetForm}
              className="text-gray-500 hover:text-gray-700"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                Title *
              </label>
              <input
                id="title"
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <input
                id="category"
                type="text"
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                list="categories"
              />
              <datalist id="categories">
                {categories.map(category => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-1">
                Tags (comma-separated)
              </label>
              <input
                id="tags"
                type="text"
                value={formData.tags}
                onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value }))}
                placeholder="tag1, tag2, tag3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
                Content (JSON format) *
              </label>
              <textarea
                id="content"
                required
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                rows={10}
                placeholder='{"type": "doc", "content": []}'
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              />
              <p className="text-sm text-gray-600 mt-1">
                For now, enter content as JSON. Rich text editor coming soon.
              </p>
            </div>

            <div>
              <label htmlFor="files" className="block text-sm font-medium text-gray-700 mb-1">
                File Attachments
              </label>
              <input
                id="files"
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.svg,.pdf"
                onChange={handleFileSelect}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-sm text-gray-600 mt-1">
                JPG, PNG, SVG, PDF files only. Max 10MB per file.
              </p>
              
              {selectedFiles.length > 0 && (
                <div className="mt-2 space-y-1">
                  {selectedFiles.map(file => (
                    <div key={file.name} className="text-sm text-gray-600 flex justify-between">
                      <span>{file.name} ({Math.round(file.size / 1024)} KB)</span>
                      {uploadProgress[file.name] !== undefined && (
                        <span>{uploadProgress[file.name]}%</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center">
              <input
                id="published"
                type="checkbox"
                checked={formData.is_published}
                onChange={(e) => setFormData(prev => ({ ...prev, is_published: e.target.checked }))}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="published" className="ml-2 text-sm text-gray-700">
                Publish immediately
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
              >
                {editingPage ? 'Update Page' : 'Create Page'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">All Pages</h2>
        </div>

        {pages.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No pages found. Create your first knowledge base page!
          </div>
        ) : (
          <div className="divide-y">
            {pages.map(page => (
              <div key={page.id} className="p-4 flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{page.title}</h3>
                  <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                    <span className={`px-2 py-1 rounded text-xs ${
                      page.is_published 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {page.is_published ? 'Published' : 'Draft'}
                    </span>
                    {page.category && (
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                        {page.category}
                      </span>
                    )}
                    <span>
                      Created {page.created_at ? new Date(page.created_at).toLocaleDateString() : 'recently'}
                    </span>
                    {page.view_count && <span>{page.view_count} views</span>}
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(page)}
                    className="text-blue-500 hover:text-blue-700 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(page)}
                    className="text-red-500 hover:text-red-700 text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
