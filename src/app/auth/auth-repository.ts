import { Service } from '@angular/core';
import { LoginResponse } from './user';

@Service()
export class AuthRepository {
  login(email: string, password: string): LoginResponse | null {
    if (email === 'admin@admin.com' && password === '123456') {
      return {
        token: 'fake-token',
        user: {
          email: email,
          name: 'Администратор',
        },
      };
    }else return null;
  }
}
