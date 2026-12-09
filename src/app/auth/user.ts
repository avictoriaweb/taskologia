export type User = {
  email: string;
  name: string;
}

export type LoginResponse = {
  token: string,
  user: User,
}
export type LoginFormModel = {
  email: string;
  password: string;
};
