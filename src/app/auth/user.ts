export type User = {
  id:number;
  email: string;
  name: string;
}

export type LoginResponse = {
  token: string;
  refreshToken:string;
  user: User;
}
export type RefreshTokenResponse = {
  token: string;
  user: User;
}
export type LoginFormModel = {
  email: string;
  password: string;
};
