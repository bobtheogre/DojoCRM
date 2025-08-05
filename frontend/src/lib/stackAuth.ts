// Stack Auth client for frontend integration
interface StackAuthConfig {
  projectId: string;
  apiUrl: string;
  redirectUrl?: string;
}

interface StackAuthUser {
  id: string;
  email: string;
  displayName?: string;
  profileImageUrl?: string;
  primaryEmail: string;
  primaryEmailVerified: boolean;
  oauthProviders: Array<{
    id: string;
    email: string;
    accountId: string;
  }>;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  user?: StackAuthUser | null;
  token?: string;
}

class StackAuthClient {
  private config: StackAuthConfig;
  private token: string | null = null;

  constructor(config: StackAuthConfig) {
    this.config = config;
    this.token = localStorage.getItem('stackAuthToken');
  }

  // Initialize Stack Auth (call this when app loads)
  async initialize(): Promise<{ user: StackAuthUser | null; token: string | null }> {
    try {
      const token = localStorage.getItem('stackAuthToken');
      if (!token) {
        return { user: null, token: null };
      }

      const user = await this.getCurrentUser(token);
      if (user) {
        this.token = token;
        return { user, token };
      } else {
        // Token is invalid, remove it
        localStorage.removeItem('stackAuthToken');
        return { user: null, token: null };
      }
    } catch (error) {
      console.error('Stack Auth initialization failed:', error);
      localStorage.removeItem('stackAuthToken');
      return { user: null, token: null };
    }
  }

  // Sign in with email/password
  async signInWithEmailPassword(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.config.apiUrl}/auth/signin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-stack-project-id': this.config.projectId,
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok && data.accessToken) {
        this.token = data.accessToken;
        localStorage.setItem('stackAuthToken', data.accessToken);
        
        const user = await this.getCurrentUser(data.accessToken);
        return { success: true, user, token: data.accessToken };
      } else {
        return { success: false, message: data.error || 'Login failed' };
      }
    } catch (error) {
      console.error('Stack Auth login failed:', error);
      return { success: false, message: 'Login failed. Please try again.' };
    }
  }

  // Sign up with email/password
  async signUpWithEmailPassword(
    email: string, 
    password: string, 
    displayName?: string
  ): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.config.apiUrl}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-stack-project-id': this.config.projectId,
        },
        body: JSON.stringify({ 
          email, 
          password,
          displayName: displayName || email.split('@')[0]
        }),
      });

      const data = await response.json();

      if (response.ok && data.accessToken) {
        this.token = data.accessToken;
        localStorage.setItem('stackAuthToken', data.accessToken);
        
        const user = await this.getCurrentUser(data.accessToken);
        return { success: true, user, token: data.accessToken };
      } else {
        return { success: false, message: data.error || 'Registration failed' };
      }
    } catch (error) {
      console.error('Stack Auth registration failed:', error);
      return { success: false, message: 'Registration failed. Please try again.' };
    }
  }

  // Sign in with Google
  async signInWithGoogle(): Promise<void> {
    const authUrl = `${this.config.apiUrl}/auth/oauth/authorize?` +
      `provider=google&` +
      `project_id=${this.config.projectId}&` +
      `redirect_uri=${encodeURIComponent(this.config.redirectUrl || window.location.origin + '/auth/callback')}`;

    console.log('Google OAuth URL:', authUrl);
    window.location.href = authUrl;
  }

  // Handle OAuth callback (call this on your callback page)
  async handleAuthCallback(code: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.config.apiUrl}/auth/oauth/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-stack-project-id': this.config.projectId,
        },
        body: JSON.stringify({ 
          code,
          redirect_uri: this.config.redirectUrl || window.location.origin + '/auth/callback'
        }),
      });

      const data = await response.json();

      if (response.ok && data.accessToken) {
        this.token = data.accessToken;
        localStorage.setItem('stackAuthToken', data.accessToken);
        
        const user = await this.getCurrentUser(data.accessToken);
        return { success: true, user, token: data.accessToken };
      } else {
        return { success: false, message: data.error || 'OAuth callback failed' };
      }
    } catch (error) {
      console.error('OAuth callback failed:', error);
      return { success: false, message: 'Authentication failed. Please try again.' };
    }
  }

  // Get current user from Stack Auth
  async getCurrentUser(token?: string): Promise<StackAuthUser | null> {
    try {
      const authToken = token || this.token;
      if (!authToken) return null;

      const response = await fetch(`${this.config.apiUrl}/current-user`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'x-stack-project-id': this.config.projectId,
        },
      });

      if (response.ok) {
        return await response.json();
      } else {
        return null;
      }
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  }

  // Sign out
  async signOut(): Promise<void> {
    try {
      if (this.token) {
        await fetch(`${this.config.apiUrl}/auth/signout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.token}`,
            'x-stack-project-id': this.config.projectId,
          },
        });
      }
    } catch (error) {
      console.error('Sign out error:', error);
    } finally {
      this.token = null;
      localStorage.removeItem('stackAuthToken');
    }
  }

  // Get current token
  getToken(): string | null {
    return this.token;
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!this.token;
  }
}

// Create and export Stack Auth instance
const stackAuth = new StackAuthClient({
  projectId: import.meta.env.VITE_STACK_AUTH_PROJECT_ID || 'dc7497ba-5a6d-4004-9da2-828c8c518549',
  apiUrl: import.meta.env.VITE_STACK_AUTH_API_URL || 'https://api.stack-auth.com/api/v1/projects/dc7497ba-5a6d-4004-9da2-828c8c518549',
  redirectUrl: window.location.origin + '/auth/callback'
});

export { stackAuth, StackAuthClient, type StackAuthUser, type AuthResponse };
