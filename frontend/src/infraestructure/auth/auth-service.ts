import { apiClient } from "../api/http-client";
import type {
	IAuthApiService,
	LoginRequest,
	LoginResponse,
	PasswordResetRequest,
	RegisterRequest,
} from "./auth-definitions";

const LOGIN_ENDPOINT = "/auth/login";
const PASSWORD_ENDPOINT = "/auth/password";
const REGISTER_ENDPOINT = "/auth/register";
const REFRESH_ENDPOINT = "/auth/refresh";
const LOGOUT_ENDPOINT = "/auth/logout";
const DEFAULT_ERROR_MESSAGE = "Authentication failed.";

const getErrorMessage = (error: unknown): string => {
	if (typeof error !== "object" || error === null || !("response" in error)) {
		return DEFAULT_ERROR_MESSAGE;
	}

	const response = (error as { response?: unknown }).response;
	if (
		typeof response !== "object" ||
		response === null ||
		!("data" in response)
	) {
		return DEFAULT_ERROR_MESSAGE;
	}

	const data = (response as { data?: unknown }).data;
	if (
		typeof data === "object" &&
		data !== null &&
		"message" in data &&
		typeof (data as { message?: unknown }).message === "string"
	) {
		return (data as { message: string }).message;
	}

	return DEFAULT_ERROR_MESSAGE;
};

class AuthApiService implements IAuthApiService {
	async login(login: LoginRequest): Promise<LoginResponse> {
		try {
			const response = await apiClient.post<LoginResponse>(LOGIN_ENDPOINT, login);
			return response.data;
		} catch (error) {
			throw new Error(getErrorMessage(error), { cause: error });
		}
	}

	async passwordReset(passwordReset: PasswordResetRequest): Promise<null> {
		try {
			await apiClient.post(PASSWORD_ENDPOINT, passwordReset);
			return null;
		} catch (error) {
			throw new Error(getErrorMessage(error), { cause: error });
		}
	}

	async refreshToken(): Promise<LoginResponse> {
		try {
			const response = await apiClient.post<LoginResponse>(REFRESH_ENDPOINT);
			return response.data;
		} catch (error) {
			throw new Error(getErrorMessage(error), { cause: error });
		}
	}

	async logout(): Promise<void> {
		try {
			await apiClient.post(LOGOUT_ENDPOINT);
		} catch (error) {
			throw new Error(getErrorMessage(error), { cause: error });
		}
	}

	async register(register: RegisterRequest): Promise<void> {
		try {
			await apiClient.post(REGISTER_ENDPOINT, register);
		} catch (error) {
			throw new Error(getErrorMessage(error), { cause: error });
		}
	}
}

export default AuthApiService;