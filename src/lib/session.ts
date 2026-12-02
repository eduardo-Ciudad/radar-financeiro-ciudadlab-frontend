export const ACCESS_COOKIE = "fin_access_token";
export const EMAIL_COOKIE = "fin_email";

export type TokenResponse = {
  token: string;
  expiraEm: string;
};

export type ApiErrorBody = {
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: { field: string; message: string }[] | null;
};
