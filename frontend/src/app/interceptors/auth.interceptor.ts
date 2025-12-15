import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Get token from localStorage directly (avoiding injection issues in interceptor)
  let token: string | null = null;
  
  try {
    const tokenDataStr = localStorage.getItem('uas_token_data');
    if (tokenDataStr) {
      const tokenData = JSON.parse(tokenDataStr);
      token = tokenData?.token || null;
    }
  } catch (e) {
    // Ignore parse errors
  }

  // Clone request and add authorization header if token exists
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      },
      withCredentials: true // Important for cookies
    });
  } else {
    req = req.clone({
      withCredentials: true
    });
  }

  return next(req);
};

