import { AuthUser } from './auth';

// Client-side authentication helper that works with non-httpOnly cookies
export async function getCurrentUserFromClient(): Promise<AuthUser | null> {
  try {
    // This function is designed to be called from client-side code
    // It will make a request to the auth/me endpoint
    const response = await fetch('/api/auth/me', {
      cache: 'no-store'
    });

    if (response.ok) {
      return await response.json();
    } else if (response.status === 401) {
      return null;
    } else {
      console.warn('Auth check failed with status:', response.status);
      return null;
    }
  } catch (error) {
    console.warn('Auth check network error:', error);
    return null;
  }
}