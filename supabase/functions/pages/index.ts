// Supabase Edge Function for Knowledge Base Pages Management
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface Page {
  id?: string
  title: string
  slug: string
  content: any // Rich content JSON
  is_published: boolean
  created_by: string
  organization_id: string
  created_at?: string
  updated_at?: string
  tags?: string[]
  category?: string
  file_attachments?: string[]
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        global: {
          headers: { Authorization: req.headers.get('Authorization')! },
        },
      }
    )

    // Get user from JWT token
    const {
      data: { user },
    } = await supabaseClient.auth.getUser()

    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    const url = new URL(req.url)
    const method = req.method

    switch (method) {
      case 'GET':
        return await handleGetPages(supabaseClient, url, user)
      case 'POST':
        return await handleCreatePage(supabaseClient, req, user)
      case 'PUT':
        return await handleUpdatePage(supabaseClient, req, url, user)
      case 'DELETE':
        return await handleDeletePage(supabaseClient, url, user)
      default:
        return new Response(
          JSON.stringify({ error: 'Method not allowed' }),
          { 
            status: 405, 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          }
        )
    }
  } catch (error) {
    console.error('Function error:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

async function handleGetPages(supabaseClient: any, url: URL, user: any) {
  const pageId = url.searchParams.get('id')
  const slug = url.searchParams.get('slug')
  const published = url.searchParams.get('published')
  const category = url.searchParams.get('category')

  let query = supabaseClient
    .from('knowledge_base_pages')
    .select(`
      *,
      created_by_user:users!created_by(id, email, raw_user_meta_data),
      file_attachments:knowledge_base_files(id, file_name, file_url, file_type, file_size)
    `)

  // Single page by ID
  if (pageId) {
    query = query.eq('id', pageId)
  }
  
  // Single page by slug
  if (slug) {
    query = query.eq('slug', slug)
  }

  // Filter by published status
  if (published !== null) {
    query = query.eq('is_published', published === 'true')
  }

  // Filter by category
  if (category) {
    query = query.eq('category', category)
  }

  // Order by created date
  query = query.order('created_at', { ascending: false })

  const { data, error } = await query

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  return new Response(
    JSON.stringify({ data }),
    { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    }
  )
}

async function handleCreatePage(supabaseClient: any, req: Request, user: any) {
  const body = await req.json()
  
  // Generate slug from title if not provided
  let slug = body.slug
  if (!slug) {
    slug = body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  }

  // Check if slug already exists
  const { data: existingPage } = await supabaseClient
    .from('knowledge_base_pages')
    .select('id')
    .eq('slug', slug)
    .single()

  if (existingPage) {
    // Add timestamp to make slug unique
    slug = `${slug}-${Date.now()}`
  }

  const pageData: Page = {
    title: body.title,
    slug,
    content: body.content || {},
    is_published: body.is_published || false,
    created_by: user.id,
    organization_id: user.user_metadata?.organization_id || user.id,
    tags: body.tags || [],
    category: body.category,
    file_attachments: body.file_attachments || []
  }

  const { data, error } = await supabaseClient
    .from('knowledge_base_pages')
    .insert([pageData])
    .select()
    .single()

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  return new Response(
    JSON.stringify({ data }),
    { 
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    }
  )
}

async function handleUpdatePage(supabaseClient: any, req: Request, url: URL, user: any) {
  const pageId = url.searchParams.get('id')
  
  if (!pageId) {
    return new Response(
      JSON.stringify({ error: 'Page ID is required' }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  const body = await req.json()
  
  // Update slug if title changed and no explicit slug provided
  if (body.title && !body.slug) {
    body.slug = body.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
  }

  const updateData = {
    ...body,
    updated_at: new Date().toISOString()
  }

  const { data, error } = await supabaseClient
    .from('knowledge_base_pages')
    .update(updateData)
    .eq('id', pageId)
    .select()
    .single()

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  return new Response(
    JSON.stringify({ data }),
    { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    }
  )
}

async function handleDeletePage(supabaseClient: any, url: URL, user: any) {
  const pageId = url.searchParams.get('id')
  
  if (!pageId) {
    return new Response(
      JSON.stringify({ error: 'Page ID is required' }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  const { error } = await supabaseClient
    .from('knowledge_base_pages')
    .delete()
    .eq('id', pageId)

  if (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  return new Response(
    JSON.stringify({ message: 'Page deleted successfully' }),
    { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    }
  )
}
