export interface IAuthApiService {
	login(login: LoginRequest): Promise<LoginResponse>;
	passwordReset(passwordReset: PasswordResetRequest): Promise<null>;
	refreshToken(): Promise<LoginResponse>;
	logout(): Promise<void>;
	register(register: RegisterRequest): Promise<void>;
}

export type LoginRequest = {
	email: string;
	password: string;
}

export type RegisterRequest = {
	name: string;
	surname: string;
	email: string;
	phone: string;
	password: string;
}

export type LoginResponse ={
  accessToken: string;
  tokenType: string;
	expiresIn: number;
	refreshTokenExpiresAt: string;
}

export type PasswordResetRequest = {
	currentPassword: string;
	newPassword: string;
}
