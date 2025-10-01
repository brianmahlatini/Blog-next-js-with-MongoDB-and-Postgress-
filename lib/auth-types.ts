export interface AuthUser {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'author' | 'reader';
  bio?: string;
  avatar?: string;
}