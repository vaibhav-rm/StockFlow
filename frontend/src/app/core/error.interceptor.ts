import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastService } from './toast.service';

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const toast = inject(ToastService);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 0) {
        toast.error('Connection error', 'Cannot reach the API. Make sure the Spring Boot server is running on port 8080.');
      } else if (error.status >= 500) {
        toast.error('Server error', 'The server could not complete the request. Please try again.');
      } else if (error.status === 404) {
        toast.error('Not found', error.error?.message ?? 'The requested record could not be found.');
      } else if (error.status === 409) {
        toast.warning('Action blocked', error.error?.message ?? 'The record conflicts with existing data.');
      } else {
        toast.error('Request failed', error.error?.message ?? 'Please review the form and try again.');
      }
      return throwError(() => error);
    })
  );
};
