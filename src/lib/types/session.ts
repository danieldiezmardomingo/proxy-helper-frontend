export type AuthType = 'authentik' | 'emergency';

export interface UserSession {
	uid: string;
	username: string;
	authType: AuthType;
}
