import { inject, Service } from '@angular/core';
import { LoginResponse } from './user';
import { HttpClient, HttpContext } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SKIP_AUTH } from './auth-interceptor';

@Service()
export class AuthRepository {
  private readonly http = inject(HttpClient);

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>('http://localhost:3001/auth/login', { email, password },{
      context: new HttpContext().set(SKIP_AUTH,true)
    });
  }

  logout(refreshToken:string):Observable<void>{
    return  this.http.post<void>('http://localhost:3001/auth/logout', { refreshToken },{
      context: new HttpContext().set(SKIP_AUTH,true)
    });
  }
}
