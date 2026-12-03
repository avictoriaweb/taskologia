import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { required } from '@angular/forms/signals';

@Component({
  imports: [FormsModule],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  LoginForm={
    email:'',
    password:'',
  };

  login(form: NgForm){
    if(form.invalid){
      return;
    }
    console.log(this.LoginForm);
  }

}
