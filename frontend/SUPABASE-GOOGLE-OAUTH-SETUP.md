# Supabase Google OAuth Setup Guide

## Issue Summary
Your Supabase project has **signup disabled** and the database schema is not properly initialized, which prevents Google OAuth from working.

## Current Status ❌
- ❌ Signup disabled (`signup: false`)
- ❌ Database schema missing (`relation "public.auth.users" does not exist`)
- ❌ Google OAuth cannot work without signup enabled

## Required Fixes

### 1. Enable Signup in Supabase Dashboard

1. **Go to [Supabase Dashboard](https://supabase.com/dashboard)**
2. **Select your project**: `yhyxsvcetlrdqpgullvl`
3. **Navigate to**: Authentication → Settings
4. **Enable signup**:
   - Find "Enable email confirmations" toggle
   - Find "Enable signup" toggle and **turn it ON**
   - Save settings

### 2. Configure Google OAuth Provider

1. **Still in Authentication section**, go to **Providers**
2. **Enable Google OAuth**:
   - Click on Google provider
   - Toggle it to **Enabled**
   - Add your Google OAuth credentials:
     - Client ID (from Google Cloud Console)
     - Client Secret (from Google Cloud Console)
   - Set redirect URL: `https://yhyxsvcetlrdqpgullvl.supabase.co/auth/v1/callback`

### 3. Google Cloud Console Setup

If you haven't set up Google OAuth credentials yet:

1. **Go to [Google Cloud Console](https://console.cloud.google.com/)**
2. **Create/Select Project**
3. **Enable Google+ API**:
   - Go to APIs & Services → Library
   - Search for "Google+ API" and enable it
4. **Create OAuth 2.0 Credentials**:
   - Go to APIs & Services → Credentials
   - Click "Create Credentials" → OAuth 2.0 Client IDs
   - Application type: Web application
   - Add authorized redirect URI: `https://yhyxsvcetlrdqpgullvl.supabase.co/auth/v1/callback`
   - Copy Client ID and Client Secret

### 4. Fix Database Schema (Optional)

The database schema issue might resolve itself once authentication is properly configured, but if it persists:

1. **Go to Supabase Dashboard** → SQL Editor
2. **Run this query** to check if auth schema exists:
   ```sql
   SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'auth';
   ```
3. If no results, you may need to reset/reinitialize your project

## Testing After Setup

After making these changes:

1. **Wait 2-3 minutes** for Supabase settings to propagate
2. **Refresh the app** at http://localhost:5176
3. **Try "Sign in with Google"** - it should now redirect to Google
4. **Check diagnostics** at `/diagnostics` for updated results

## Expected Success Indicators

✅ **Auth settings should show**: `{signup: true, providers: ["google"]}`  
✅ **Google OAuth button should redirect** to Google sign-in  
✅ **No more email_address_invalid errors**  
✅ **Successful authentication and redirect to dashboard**  

## Troubleshooting

If Google OAuth still doesn't work after these changes:

1. **Check redirect URI** matches exactly in both Google Cloud Console and Supabase
2. **Verify Google OAuth credentials** are correctly entered in Supabase
3. **Check browser console** for detailed error messages
4. **Try incognito/private browsing** to avoid cached authentication state

## Alternative: Create New Supabase Project

If the current project has persistent issues:

1. **Create a new Supabase project**
2. **Enable signup from the start**
3. **Configure Google OAuth during initial setup**
4. **Update environment variables** in `.env.local`

Let me know if you need help with any of these steps!
