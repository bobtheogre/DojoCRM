// Supabase Edge Function for File Upload Management
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface FileUpload {
  id?: string
  file_name: string
  file_url: string
  file_type: string
  file_size: number
  uploaded_by: string
  organization_id: string
  page_id?: string
  storage_path: string
  created_at?: string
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
        return await handleGetFiles(supabaseClient, url, user)
      case 'POST':
        return await handleUploadFile(supabaseClient, req, user)
      case 'DELETE':
        return await handleDeleteFile(supabaseClient, url, user)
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

async function handleGetFiles(supabaseClient: any, url: URL, user: any) {
  const pageId = url.searchParams.get('page_id')
  const fileType = url.searchParams.get('type') // image, document, etc.

  let query = supabaseClient
    .from('knowledge_base_files')
    .select('*')
    .eq('organization_id', user.user_metadata?.organization_id || user.id)

  if (pageId) {
    query = query.eq('page_id', pageId)
  }

  if (fileType) {
    if (fileType === 'image') {
      query = query.in('file_type', ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'])
    } else if (fileType === 'document') {
      query = query.in('file_type', ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
    }
  }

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

async function handleUploadFile(supabaseClient: any, req: Request, user: any) {
  const formData = await req.formData()
  const file = formData.get('file') as File
  const pageId = formData.get('page_id') as string

  if (!file) {
    return new Response(
      JSON.stringify({ error: 'No file provided' }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  // Validate file type
  const allowedTypes = [
    'image/jpeg',
    'image/png', 
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]

  if (!allowedTypes.includes(file.type)) {
    return new Response(
      JSON.stringify({ error: 'File type not allowed. Supported: JPG, PNG, GIF, WebP, SVG, PDF, DOC, DOCX' }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  // Validate file size (10MB max)
  const maxSize = 10 * 1024 * 1024 // 10MB
  if (file.size > maxSize) {
    return new Response(
      JSON.stringify({ error: 'File too large. Maximum size is 10MB' }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  const organizationId = user.user_metadata?.organization_id || user.id
  const timestamp = Date.now()
  const fileExtension = file.name.split('.').pop()
  const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
  const storagePath = `knowledge-base/${organizationId}/${timestamp}_${sanitizedFileName}`

  // Upload file to Supabase Storage
  const { data: uploadData, error: uploadError } = await supabaseClient.storage
    .from('uploads')
    .upload(storagePath, file, {
      cacheControl: '3600',
      upsert: false
    })

  if (uploadError) {
    return new Response(
      JSON.stringify({ error: uploadError.message }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  // Get public URL
  const { data: urlData } = supabaseClient.storage
    .from('uploads')
    .getPublicUrl(storagePath)

  // Save file metadata to database
  const fileData: FileUpload = {
    file_name: file.name,
    file_url: urlData.publicUrl,
    file_type: file.type,
    file_size: file.size,
    uploaded_by: user.id,
    organization_id: organizationId,
    page_id: pageId || null,
    storage_path: storagePath
  }

  const { data, error } = await supabaseClient
    .from('knowledge_base_files')
    .insert([fileData])
    .select()
    .single()

  if (error) {
    // If database insert fails, clean up uploaded file
    await supabaseClient.storage
      .from('uploads')
      .remove([storagePath])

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

async function handleDeleteFile(supabaseClient: any, url: URL, user: any) {
  const fileId = url.searchParams.get('id')
  
  if (!fileId) {
    return new Response(
      JSON.stringify({ error: 'File ID is required' }),
      { 
        status: 400, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  // Get file info first
  const { data: fileData, error: fetchError } = await supabaseClient
    .from('knowledge_base_files')
    .select('storage_path')
    .eq('id', fileId)
    .single()

  if (fetchError || !fileData) {
    return new Response(
      JSON.stringify({ error: 'File not found' }),
      { 
        status: 404, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }

  // Delete from storage
  const { error: storageError } = await supabaseClient.storage
    .from('uploads')
    .remove([fileData.storage_path])

  if (storageError) {
    console.error('Storage deletion error:', storageError)
  }

  // Delete from database
  const { error } = await supabaseClient
    .from('knowledge_base_files')
    .delete()
    .eq('id', fileId)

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
    JSON.stringify({ message: 'File deleted successfully' }),
    { 
      headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
    }
  )
}
