import { computed, inject, Service, signal } from '@angular/core';
import { LocalStorage } from '../shared/local-storage';
import { LoginResponse, User } from './user';
import { AuthRepository } from './auth-repository';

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

login(email:string, password:string):Promise<void>{
  return new Promise((resolve,reject)=>{
    this.authRepository.login(email, password).subscribe({
      next: (response:LoginResponse) => {
        this.localStorage.setItem(this.accessTokenKey, response.token);
        this.localStorage.setItem(this.refreshTokenKey, response.refreshToken);
        this.localStorage.setItem(this.userKey, response.user);

        this.accessToken.set(response.token);
        this.refreshToken.set(response.refreshToken);
        this.user.set(response.user);
        resolve();
      },
      error: () => {reject();},
    });

  });

}

logout():void{
  const refreshToken = this.refreshToken();
  this.localStorage.removeItem(this.accessTokenKey);
  this.localStorage.removeItem(this.refreshTokenKey);
  this.localStorage.removeItem(this.userKey);
  this.accessToken.set(null);
  this.refreshToken.set(null);
  this.user.set(null);
  if(refreshToken){
    this.authRepository.logout(refreshToken).subscribe(()=>{});

  }

}
}
