import { Routes } from '@angular/router';
import { RenderMode } from '@angular/ssr';
import { Signin } from './components/signin/signin';
import { Signup } from './components/signup/signup';
import { Acceuil } from './components/acceuil/acceuil';
import { EmailConfirm } from './components/email-confirm/email-confirm';
import { NewReunion } from './components/new-reunion/new-reunion';
import { Transcription } from './components/transcription/transcription';

import { authGuard, UnsavedChangesGuard } from './guards/auth-guard';
import { Rapport } from './components/rapport/rapport';
import { ViewMeeting } from './components/view-meeting/view-meeting';
import { History } from './components/history/history';
import { EditMeeting } from './components/edit-meeting/edit-meeting';
import { Notif } from './components/notif/notif';

export const routes: Routes = [
    { path: '', component: Signup, data: { hideLayout: true } },
    { path: 'signin', component: Signin, data: { hideLayout: true } },
    { path: 'confirm_mail', component: EmailConfirm, data: { hideLayout: true } },
    { path: 'acceuil', component: Acceuil, canActivate: [authGuard] },
    { path: 'new-reunion', component: NewReunion, canActivate: [authGuard] },
    { path: 'transcription', component: Transcription, canActivate: [authGuard], canDeactivate: [UnsavedChangesGuard] },
    { path: 'report', component: Rapport, canActivate: [authGuard], canDeactivate: [UnsavedChangesGuard] },
    { path: 'view-meeting/:id', component: ViewMeeting, renderMode: RenderMode.Server, canActivate: [authGuard] } as any,
    { path: 'edit-meeting/:id', component: EditMeeting, renderMode: RenderMode.Server, canActivate: [authGuard] } as any,
    { path: 'history', component: History, canActivate: [authGuard] },
    { path: 'notif', component: Notif, canActivate: [authGuard] },
];
