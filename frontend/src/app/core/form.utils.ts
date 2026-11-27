import { AbstractControl, FormGroup } from '@angular/forms';

export function controlError(control: AbstractControl | null): string | null {
  if (!control || !(control.touched || control.dirty) || !control.errors) {
    return null;
  }
  const errors = control.errors;
  if (errors['server']) {
    return errors['server'];
  }
  if (errors['required']) {
    return 'This field is required.';
  }
  if (errors['minlength']) {
    return `At least ${errors['minlength'].requiredLength} characters required.`;
  }
  if (errors['maxlength']) {
    return `Maximum ${errors['maxlength'].requiredLength} characters allowed.`;
  }
  if (errors['min']) {
    return `Value must be at least ${errors['min'].min}.`;
  }
  if (errors['max']) {
    return `Value must be at most ${errors['max'].max}.`;
  }
  if (errors['pattern']) {
    return 'Invalid format.';
  }
  if (errors['email']) {
    return 'Enter a valid email address.';
  }
  return 'Invalid value.';
}

export function applyServerErrors(form: FormGroup, fieldErrors?: Record<string, string>): void {
  if (!fieldErrors) {
    return;
  }
  Object.entries(fieldErrors).forEach(([field, message]) => {
    const control = form.get(field);
    if (control) {
      control.setErrors({ ...(control.errors ?? {}), server: message });
      control.markAsTouched();
    }
  });
}

export function clearServerErrors(form: FormGroup): void {
  Object.values(form.controls).forEach((control) => {
    if (control.errors?.['server']) {
      const { server, ...rest } = control.errors;
      control.setErrors(Object.keys(rest).length ? rest : null);
    }
  });
}

export function todayIso(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

export function generateReference(prefix: string): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const random = String(Math.floor(Math.random() * 9000) + 1000);
  return `${prefix}-${stamp}-${random}`;
}
