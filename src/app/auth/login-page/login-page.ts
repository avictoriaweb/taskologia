import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { passwordNameValidator } from './login-validation';
import { LoginFormModel } from '../user';
import { email, form, FormField, FormRoot, minLength, required, validate } from '@angular/forms/signals';
import { AuthStore } from '../auth-store';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

@Component({
  imports: [ReactiveFormsModule, FormRoot, FormField],
  selector: 'app-login-page',
  styleUrl: './login-page.scss',
  templateUrl: './login-page.html',
})
export class LoginPage {
  private readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  loginModel = signal<LoginFormModel>({
    email: '',
    password: '',
  });

  loginForm = form(
    this.loginModel,
    (path) => {
      required(path.email, { message: 'Введите email' });
      email(path.email, { message: 'Введите корректный email' });
      required(path.password, { message: 'Введите пароль' });
      minLength(path.password, 6, { message: 'Пароль должен содержать минимум 6 символов' });
      validate(path.password, passwordNameValidator);
    },
    {
      submission: {
        action: async (field) => {
          try {
            const { email, password } = this.loginModel();
            await firstValueFrom(this.authStore.login(email, password));
            const redirectUrl = this.route.snapshot.queryParamMap.get('redirectUrl') || '/tasks';
            await this.router.navigateByUrl(redirectUrl);
            return ;
          }catch (error) {  return {
            kind: 'login-error',
            message: 'Неверный логин или пароль',
            fieldTree: field,
          };}
        },
      },
    },
  );

  //   private fb = inject(FormBuilder);
  //
  //   loginForm = this.fb.group({
  //     email: ['', [Validators.required, Validators.email]],
  //     password: ['', [Validators.required, Validators.minLength(6), passwordNameValidator]],
  //   });
  //
  //   get emailControl():FormControl{
  //     return this.loginForm.get('email') as FormControl;
  //   }
  //
  //   get passwordControl():FormControl{
  //     return this.loginForm.get('password') as FormControl;
  //   }
  //   login(){
  //     if(this.loginForm.invalid){
  //       this.loginForm.markAllAsTouched();
  //       return;
  //     }
  //     console.log(this.loginForm.value);
  //   }
}
