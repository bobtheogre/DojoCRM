import { useState, useEffect, useCallback } from 'react'
import { knowledgeBaseAPI, type KBPage } from '../lib/knowledgeBaseAPI'

interface KnowledgeBaseProps {
  className?: string
}

export function KnowledgeBase({ className = '' }: KnowledgeBaseProps) {
  const [pages, setPages] = useState<KBPage[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedPage, setSelectedPage] = useState<KBPage | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [categories, setCategories] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      // Load pages with optional category filter
      const filters: Parameters<typeof knowledgeBaseAPI.getPages>[0] = {
        published: true,
      }
      if (selectedCategory) {
        filters.category = selectedCategory
      }

      const [pagesData, categoriesData] = await Promise.all([
        knowledgeBaseAPI.getPages(filters),
        knowledgeBaseAPI.getCategories(),
      ])

      setPages(pagesData)
      setCategories(categoriesData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load knowledge base')
    } finally {
      setLoading(false)
    }
  }, [selectedCategory])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadData()
      return
    }

    try {
      setLoading(true)
      const searchResults = await knowledgeBaseAPI.searchPages(searchQuery)
      setPages(searchResults)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  const filteredPages = pages.filter(page => {
    if (!searchQuery.trim()) return true
    const searchText = `${page.title} ${page.category || ''} ${page.tags?.join(' ') || ''}`.toLowerCase()
    return searchText.includes(searchQuery.toLowerCase())
  })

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

  if (error) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          <strong>Error:</strong> {error}
          <button 
            onClick={loadData}
            className="ml-4 underline hover:no-underline"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`p-6 ${className}`}>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Knowledge Base</h1>
        
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="Search knowledge base..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={handleSearch}
                className="absolute right-2 top-2 px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
              >
                Search
              </button>
            </div>
          </div>
          
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            title="Filter by category"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedPage ? (
        /* Page Detail View */
        <div>
          <button
            onClick={() => setSelectedPage(null)}
            className="mb-4 text-blue-500 hover:text-blue-700 flex items-center"
          >
            ← Back to Knowledge Base
          </button>
          
          <article className="bg-white rounded-lg shadow-sm border p-6">
            <header className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {selectedPage.title}
              </h1>
              
              <div className="flex flex-wrap gap-2 text-sm text-gray-600">
                {selectedPage.category && (
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                    {selectedPage.category}
                  </span>
                )}
                {selectedPage.tags?.map(tag => (
                  <span key={tag} className="bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    #{tag}
                  </span>
                ))}
                {selectedPage.view_count && (
                  <span className="text-gray-500">
                    {selectedPage.view_count} views
                  </span>
                )}
              </div>
            </header>
            
            <div className="prose max-w-none">
              {/* For now, display content as JSON until we implement a rich text editor */}
              <pre className="bg-gray-50 p-4 rounded text-sm overflow-auto">
                {JSON.stringify(selectedPage.content, null, 2)}
              </pre>
            </div>
            
            {selectedPage.file_attachments && selectedPage.file_attachments.length > 0 && (
              <div className="mt-6 pt-6 border-t">
                <h3 className="text-lg font-semibold mb-3">Attachments</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedPage.file_attachments.map(file => (
                    <div key={file.id} className="border rounded-lg p-3">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {file.file_name}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {file.file_type} • {Math.round(file.file_size / 1024)} KB
                      </div>
                      <a
                        href={file.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2 text-blue-500 hover:text-blue-700 text-sm"
                      >
                        Download
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </article>
        </div>
      ) : (
        /* Pages List View */
        <div>
          {filteredPages.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-500 text-lg">
                {searchQuery ? 'No pages found matching your search.' : 'No knowledge base pages found.'}
              </div>
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('')
                    loadData()
                  }}
                  className="mt-4 text-blue-500 hover:text-blue-700 underline"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {filteredPages.map(page => (
                <div
                  key={page.id}
                  className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => setSelectedPage(page)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {page.title}
                      </h3>
                      
                      <div className="flex flex-wrap gap-2 text-sm mb-3">
                        {page.category && (
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {page.category}
                          </span>
                        )}
                        {page.tags?.slice(0, 3).map(tag => (
                          <span key={tag} className="bg-gray-100 text-gray-700 px-2 py-1 rounded">
                            #{tag}
                          </span>
                        ))}
                        {page.tags && page.tags.length > 3 && (
                          <span className="text-gray-500 text-xs self-center">
                            +{page.tags.length - 3} more
                          </span>
                        )}
                      </div>
                      
                      <div className="text-sm text-gray-600">
                        Created {page.created_at ? new Date(page.created_at).toLocaleDateString() : 'recently'}
                        {page.view_count && ` • ${page.view_count} views`}
                      </div>
                    </div>
                    
                    <div className="text-blue-500 ml-4">
                      →
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
