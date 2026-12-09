import { computed, inject, Service, signal } from '@angular/core';
import { LocalStorage } from '../shared/local-storage';
import { User } from './user';
import { AuthRepository } from './auth-repository';

@Service()
export class AuthStore {
  private readonly tokenKey = 'token';
  private readonly userKey = 'user';

  private readonly localStorage = inject(LocalStorage);
  private readonly authRepository = inject(AuthRepository);

  private token = signal<string | null>(this.localStorage.getItem(this.tokenKey));
  user = signal<User | null>(this.localStorage.getItem(this.userKey));

  isLoggedIn = computed(() => !!this.token());

login(email:string, password:string):boolean{
  const response = this.authRepository.login(email, password);
  if(!response){
    return  false;
  }

  this.localStorage.setItem(this.tokenKey, response.token);
  this.localStorage.setItem(this.userKey, response.user);

  this.token.set(response.token);
  this.user.set(response.user);
  return true;
}

logout():void{
  this.localStorage.removeItem(this.tokenKey);
  this.localStorage.removeItem(this.userKey);
  this.token.set(null);
  this.user.set(null);
}
}
