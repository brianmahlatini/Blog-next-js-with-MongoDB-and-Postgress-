import { cookies } from 'next/headers';
import { postgresDB } from './db/postgres';

export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'author' | 'reader';
  bio?: string;
  avatar?: string;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('auth-token')?.value;

    if (!token) {
      console.log('🔐 Auth: No auth token found in cookies');
      return null;
    }

    console.log('🔐 Auth: Found token, checking session...');
    const session = await postgresDB.findSessionByToken(token);

    if (!session) {
      console.log('🔐 Auth: No valid session found for token');
      return null;
    }

    console.log('🔐 Auth: Valid session found for user:', session.user.email);
    const user = session.user;

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      bio: user.bio,
      avatar: user.avatar,
    };
  } catch (error) {
    console.error('🔐 Auth error:', error);
    return null;
  }
}

// Alternative function for server-side authentication that handles headers
export async function getCurrentUserFromHeaders(request?: Request): Promise<AuthUser | null> {
  try {
    let token: string | undefined;

    // Try to get token from request headers first (works in API routes)
    if (request) {
      const cookieHeader = request.headers.get('cookie');
      if (cookieHeader) {
        const match = cookieHeader.match(/auth-token=([^;]+)/);
        token = match ? match[1] : undefined;
        console.log('🔐 Auth Headers: Token from request headers:', token ? 'found' : 'not found');
      }
    }

    // If no token from headers, try cookies (works in server components)
    if (!token) {
      try {
        const cookieStore = cookies();
        token = cookieStore.get('auth-token')?.value;
        console.log('🔐 Auth Headers: Token from cookies:', token ? 'found' : 'not found');
      } catch (error) {
        console.log('🔐 Auth Headers: Cookies() failed:', error);
      }
    }

    if (!token) {
      console.log('🔐 Auth Headers: No token found');
      return null;
    }

    console.log('🔐 Auth Headers: Checking session for token...');
    const session = await postgresDB.findSessionByToken(token);

    if (!session) {
      console.log('🔐 Auth Headers: No valid session found for token');
      return null;
    }

    console.log('🔐 Auth Headers: Valid session found for user:', session.user.email);
    const user = session.user;

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      bio: user.bio,
      avatar: user.avatar,
    };
  } catch (error) {
    console.error('🔐 Auth Headers error:', error);
    return null;
  }
}


export async function requireAuth(): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
}

export async function requireRole(allowedRoles: Array<'admin' | 'author' | 'reader'>): Promise<AuthUser> {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    throw new Error('Insufficient permissions');
  }
  return user;
}

export async function registerUser(
  email: string,
  password: string,
  name: string,
  bio?: string,
  role: 'admin' | 'author' | 'reader' = 'reader'
): Promise<AuthUser> {
  try {
    // Check if user already exists
    const existingUser = await postgresDB.findUserByEmail(email);
    if (existingUser) {
      throw new Error('User already exists');
    }

    // Create user in database
    const user = await postgresDB.createUser({
      email: email,
      password: password,
      name: name,
      bio: bio,
      role: role,
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      bio: user.bio,
      avatar: user.avatar,
    };
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
}

export async function loginUser(email: string, password: string): Promise<AuthUser> {
  try {
    const user = await postgresDB.validatePassword(email, password);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Create session
    const session = await postgresDB.createSession(user.id);

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      bio: user.bio,
      avatar: user.avatar,
    };
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

export async function logoutUser(token: string): Promise<void> {
  try {
    await postgresDB.deleteSession(token);
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
}