// 🔥 Always start with a fresh session (development mode)
localStorage.removeItem('uas_session');
localStorage.removeItem('uas_user_data');

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppComponent } from './app/app';

bootstrapApplication(AppComponent, appConfig)
  .catch(err => console.error(err));