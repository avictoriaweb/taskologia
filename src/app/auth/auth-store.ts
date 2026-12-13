import { computed, inject, Service, signal } from '@angular/core';
import { LocalStorage } from '../shared/local-storage';
import { LoginResponse, RefreshTokenResponse, User } from './user';
import { AuthRepository } from './auth-repository';
import { map, Observable, of, tap, throwError } from 'rxjs';

@Service()
export class AuthStore {
  private readonly accessTokenKey = 'access';
  private readonly refreshTokenKey = 'refresh';
  private readonly userKey = 'user';

  private readonly localStorage = inject(LocalStorage);
  private readonly authRepository = inject(AuthRepository);

  public accessToken = signal<string | null>(this.localStorage.getItem(this.accessTokenKey));
  public refreshToken = signal<string | null>(this.localStorage.getItem(this.refreshTokenKey));

  user = signal<User | null>(this.localStorage.getItem(this.userKey));

  isLoggedIn = computed(() => !!this.accessToken());

  login(email: string, password: string): Observable<LoginResponse> {
    return this.authRepository.login(email, password).pipe(
      tap((response: LoginResponse) => {
        this.localStorage.setItem(this.accessTokenKey, response.token);
        this.localStorage.setItem(this.refreshTokenKey, response.refreshToken);
        this.localStorage.setItem(this.userKey, response.user);

        this.accessToken.set(response.token);
        this.refreshToken.set(response.refreshToken);
        this.user.set(response.user);
      }),
    );
  }

  logout(): Observable<void> {
    const refreshToken = this.refreshToken();
    this.clearSession();
    return refreshToken ? this.authRepository.logout(refreshToken) : of(undefined);
  }

  clearSession() {
    this.localStorage.removeItem(this.accessTokenKey);
    this.localStorage.removeItem(this.refreshTokenKey);
    this.localStorage.removeItem(this.userKey);
    this.accessToken.set(null);
    this.refreshToken.set(null);
    this.user.set(null);
  }

  refreshAccessToken(): Observable<string> {
    const refreshToken = this.refreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('Refresh-токен отсутствует'));
    }

    return this.authRepository.refreshToken(refreshToken).pipe(
      tap((response: RefreshTokenResponse) => {
        this.localStorage.setItem(this.accessTokenKey, response.token);
        this.accessToken.set(response.token);
      }),
      map((response: RefreshTokenResponse) => response.token),
    );
  }
}
