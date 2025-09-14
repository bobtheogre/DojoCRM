# Supabase Authentication Setup Guide

## Current Issues Identified:

### 1. **Auth Schema Missing**
- Error: `relation "public.auth.users" does not exist`
- **Solution**: Your Supabase project needs to be properly initialized with authentication enabled.

### 2. **Google OAuth Not Configured**
- **Solution**: Need to enable Google provider in Supabase dashboard and configure Google Cloud Console credentials.

## Step-by-Step Fix:

### Step 1: Verify Supabase Project Setup

1. **Go to [Supabase Dashboard](https://supabase.com/dashboard)**
2. **Select your project**: `yhyxsvcetlrdqpgullvl`
3. **Check Authentication is enabled**:
   - Go to **Settings** → **API**
   - Verify your project URL and anon key match your `.env` file
   - Go to **Authentication** → **Settings** 
   - Ensure authentication is enabled

### Step 2: Configure Google OAuth

1. **In Supabase Dashboard**:
   - Go to **Authentication** → **Providers**
   - Find **Google** provider and enable it
   
2. **Set up Google Cloud Console**:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing
   - Enable **Google+ API** or **Identity and Access Management (IAM) API**
   - Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client IDs**
   
3. **Configure OAuth consent screen**:
   - Set application name: "DojoCRM"
   - Add authorized domains if needed
   
4. **Configure OAuth 2.0 Client**:
   - Application type: **Web application**
   - Authorized redirect URIs: 
     ```
     https://yhyxsvcetlrdqpgullvl.supabase.co/auth/v1/callback
     ```
   
5. **Copy credentials to Supabase**:
   - Copy **Client ID** and **Client Secret**
   - Paste them in Supabase **Authentication** → **Providers** → **Google**
   - Save the configuration

### Step 3: Test Database Connection

1. **In Supabase Dashboard**:
   - Go to **Table Editor**
   - Check if you have these auth-related tables:
     - `auth.users`
     - `auth.sessions`
     - `public.profiles` (if you created one)
   
2. **If auth tables are missing**:
   - Your Supabase project might need to be reset or recreated
   - Contact Supabase support or create a new project

### Step 4: Update Environment Variables

Ensure your `.env` file has the correct values:

```env
VITE_SUPABASE_URL=https://yhyxsvcetlrdqpgullvl.supabase.co
VITE_SUPABASE_ANON_KEY=your_actual_anon_key_here
```

### Step 5: Enable Email Confirmation (Optional)

1. **In Supabase Dashboard**:
   - Go to **Authentication** → **Settings**
   - Configure email templates and SMTP if needed
   - For testing, you can disable email confirmation

## Testing Your Setup:

1. **Visit**: [http://localhost:5175/diagnostics](http://localhost:5175/diagnostics)
2. **Run all tests** to verify connectivity
3. **Check browser console** for detailed error messages
4. **Try Google OAuth** on login page

## Common Issues & Fixes:

### Issue: "Provider google is not enabled"
- **Fix**: Enable Google provider in Supabase Authentication → Providers

### Issue: "Invalid redirect URI" 
- **Fix**: Add exact redirect URI in Google Cloud Console OAuth settings

### Issue: "Auth schema missing"
- **Fix**: Contact Supabase support or create new project

### Issue: "Invalid API key"
- **Fix**: Regenerate API keys in Supabase Settings → API

## Quick Temporary Fix:

If you need authentication working quickly, you can:

1. **Create a new Supabase project**:
   - Go to [Supabase Dashboard](https://supabase.com/dashboard)
   - Create new project
   - Update your `.env` file with new credentials
   
2. **Use the diagnostic page**:
   - Navigate to `/diagnostics` in your app
   - Run tests to verify everything works

## Contact Support:

If issues persist, contact:
- **Supabase Support**: [https://supabase.com/support](https://supabase.com/support)
- **Google Cloud Support**: For OAuth configuration issues

---

**Note**: The diagnostic page at `/diagnostics` will help you identify exactly what's working and what needs fixing.
