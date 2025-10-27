
export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface AuthResponse extends AuthTokens {
  message: string;
}

export interface JwtPayload {
  sub: number;
  email: string;
  name?: string;
  iat?: number;
  exp?: number;
}
