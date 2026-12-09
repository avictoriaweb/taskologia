import { FormControl, ValidationErrors } from '@angular/forms';
import { FieldValidator } from '@angular/forms/signals';

export const passwordNameValidator: FieldValidator<string> = ({ value }) => {
  return /testologia/i.test(value())
    ? {
        kind: 'passwordNameForbidden',
        message: 'Запрещено использовать testologia в пароле',
      }
    : null;
};

// export function passwordNameValidator(control: FormControl): ValidationErrors | null {
//   return /testologia/i.test(control.value) ? { passwordNameForbidden: true } : null;
// }
