import { inject, Service } from '@angular/core';
import { LoginResponse, RefreshTokenResponse } from './user';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SKIP_AUTH } from './auth-interceptor';
import { API_URL } from '../app.config';

@Service()
export class AuthRepository {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, { email, password },{
      context: new HttpContext().set(SKIP_AUTH,true)
    });
  }

  logout(refreshToken:string):Observable<void>{
    return  this.http.post<void>(`${this.apiUrl}/auth/logout`, { refreshToken },{
      context: new HttpContext().set(SKIP_AUTH,true)
    });
  }

  refreshToken(refreshToken:string):Observable<RefreshTokenResponse>{
    return this.http.post<RefreshTokenResponse>(`${this.apiUrl}/auth/refresh`, {refreshToken },{
      context: new HttpContext().set(SKIP_AUTH,true)
    });
  }
}
