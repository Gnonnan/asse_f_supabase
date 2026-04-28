import { HttpInterceptorFn } from '@angular/common/http';
import { supabase } from '../supabase.client';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const session = supabase.auth.getSession();

  session.then(({ data }) => {
    const token = data.session?.access_token;

    if (token) {
      req = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
  });

  return next(req);
};