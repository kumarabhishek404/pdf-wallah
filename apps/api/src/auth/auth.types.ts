export type JwtPayload = {
  sub: string;
  role: 'STUDENT' | 'ADMIN';
  phone?: string | null;
  email?: string | null;
};
