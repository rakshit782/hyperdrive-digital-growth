// Dashboard auth runs as Vercel functions (api/auth/[action].ts) against Neon.
const AUTH_URL = "/api/auth";
const SESSION_EXPIRED = 'Your session has expired. Sign in again.';
const CONNECTION_PROBLEM = "Couldn't reach the server. Check your connection and try again.";
/** Sent when the session ends, so the dashboard can go back to the sign-in page. */
export const SIGNED_OUT_EVENT = 'amz-signed-out';

export interface User {
  id: string;
  email: string;
  full_name?: string;
  role?: string;
}

export interface AuthSession {
  user: User;
  accessToken: string;
  refreshToken: string;
}

class AuthService {
  private session: AuthSession | null = null;

  constructor() {
    this.loadSession();
  }

  private loadSession() {
    if (typeof localStorage === 'undefined') return;
    const stored = localStorage.getItem('auth_session');
    if (stored) {
      try {
        this.session = JSON.parse(stored);
      } catch (e) {
        console.error('Failed to parse stored session:', e);
        localStorage.removeItem('auth_session');
      }
    }
  }

  private saveSession(session: AuthSession | null) {
    this.session = session;
    if (session) {
      localStorage.setItem('auth_session', JSON.stringify(session));
    } else {
      localStorage.removeItem('auth_session');
    }
  }

  async login(email: string, password: string) {
    try {
      const response = await fetch(`${AUTH_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      const session: AuthSession = {
        user: data.user,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      };

      this.saveSession(session);
      return { data: session, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  }

  /** Reads the `exp` claim (ms since epoch) from a JWT, or null when unreadable. */
  private tokenExpiry(token: string): number | null {
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(normalized));
      return typeof decoded.exp === 'number' ? decoded.exp * 1000 : null;
    } catch {
      return null;
    }
  }

  /** True when the token is already expired, or expires inside the safety window. */
  private isTokenExpired(token: string, safetyMs = 30_000): boolean {
    const exp = this.tokenExpiry(token);
    return exp !== null && exp <= Date.now() + safetyMs;
  }

  /**
   * Returns an access token that is still valid, refreshing it first when needed.
   * An expired token is never sent to an edge function.
   */
  async getValidAccessToken(): Promise<string | null> {
    if (!this.session?.accessToken) return null;
    if (!this.isTokenExpired(this.session.accessToken)) return this.session.accessToken;
    if (!this.session.refreshToken || this.isTokenExpired(this.session.refreshToken)) {
      this.logout();
      return null;
    }
    const refreshed = await this.refreshToken();
    return refreshed.data ? this.session?.accessToken ?? null : null;
  }

  async verifyToken(): Promise<{ data: User | null; error: string | null }> {
    if (!this.session?.accessToken) {
      return { data: null, error: 'No session' };
    }

    // Refresh proactively so an expired token never reaches the server.
    const token = await this.getValidAccessToken();
    if (!token) {
      return { data: null, error: this.tokenError() };
    }

    try {
      const response = await fetch(`${AUTH_URL}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        // 404: the account was deleted
        if (response.status === 401 || response.status === 404) {
          this.logout();
          return { data: null, error: SESSION_EXPIRED };
        }
        throw new Error(data.error || 'Token verification failed');
      }

      // Update user info in session
      if (this.session) {
        this.session.user = data.user;
        this.saveSession(this.session);
      }

      return { data: data.user, error: null };
    } catch (error: any) {
      return { data: null, error: error.message };
    }
  }

  private refreshing: Promise<{ data: string | null; error: string | null }> | null = null;

  /** Get a new access token. Requests that need one at the same time share a single refresh.
   *  Signs out only when the server rejects the refresh token, not on a network or server problem. */
  refreshToken(): Promise<{ data: string | null; error: string | null }> {
    this.refreshing ??= this.doRefresh().finally(() => { this.refreshing = null; });
    return this.refreshing;
  }

  private async doRefresh(): Promise<{ data: string | null; error: string | null }> {
    const refreshToken = this.session?.refreshToken;
    if (!refreshToken || this.isTokenExpired(refreshToken)) {
      this.logout();
      return { data: null, error: SESSION_EXPIRED };
    }
    try {
      const response = await fetch(`${AUTH_URL}/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (response.status === 401) {
        this.logout();
        return { data: null, error: SESSION_EXPIRED };
      }
      const data = await response.json();
      if (!response.ok || !data.accessToken) return { data: null, error: CONNECTION_PROBLEM };
      // Signed out while the request was running
      if (!this.session) return { data: null, error: SESSION_EXPIRED };
      this.saveSession({ ...this.session, accessToken: data.accessToken });
      return { data: data.accessToken, error: null };
    } catch {
      return { data: null, error: CONNECTION_PROBLEM };
    }
  }

  /** Why there is no usable access token right now: signed out, or just a connection problem. */
  tokenError(): string {
    return this.session ? CONNECTION_PROBLEM : SESSION_EXPIRED;
  }

  logout() {
    const wasSignedIn = !!this.session;
    this.saveSession(null);
    if (wasSignedIn && typeof window !== 'undefined') window.dispatchEvent(new Event(SIGNED_OUT_EVENT));
  }

  getSession(): AuthSession | null {
    return this.session;
  }

  getUser(): User | null {
    return this.session?.user || null;
  }

  getAccessToken(): string | null {
    return this.session?.accessToken || null;
  }

  isAuthenticated(): boolean {
    return !!this.session?.accessToken;
  }
}

export const authService = new AuthService();
