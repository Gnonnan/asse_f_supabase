import { Routes } from '@angular/router';
import { Signin } from './components/signin/signin';
import { Signup } from './components/signup/signup';
import { Acceuil } from './components/acceuil/acceuil';
import { EmailConfirm } from './components/email-confirm/email-confirm';
import { NewReunion } from './components/new-reunion/new-reunion';
import { Transcription } from './components/transcription/transcription';

import { authGuard, UnsavedChangesGuard } from './guards/auth-guard';
import { Rapport } from './components/rapport/rapport';
import { ViewMeeting } from './components/view-meeting/view-meeting';
import { MyMeetings } from './components/my-meetings/my-meetings';
import { EditMeeting } from './components/edit-meeting/edit-meeting';
import { Notif } from './components/notif/notif';
import { ForgotPassword } from './components/forgot-password/forgot-password';
import { ResetPassword } from './components/reset-password/reset-password';
import { Folders } from './components/folders/folders';
import { FolderDetail } from './components/folder-detail/folder-detail';
import { TasksComponent } from './components/tasks/tasks';

export const routes: Routes = [
    { path: '', component: Signup, data: { hideLayout: true } },
    { path: 'signin', component: Signin, data: { hideLayout: true } },
    { path: 'forgot-password', component: ForgotPassword, data: { hideLayout: true } },
    { path: 'reset-password', component: ResetPassword, data: { hideLayout: true } },
    { path: 'confirm_mail', component: EmailConfirm, data: { hideLayout: true } },
    { path: 'acceuil', component: Acceuil, canActivate: [authGuard] },
    { path: 'new-reunion', component: NewReunion, canActivate: [authGuard] },
    { path: 'transcription', component: Transcription, canActivate: [authGuard], canDeactivate: [UnsavedChangesGuard] },
    { path: 'report', component: Rapport, canActivate: [authGuard], canDeactivate: [UnsavedChangesGuard] },
    { path: 'view-meeting/:id', component: ViewMeeting, canActivate: [authGuard] },
    { path: 'edit-meeting/:id', component: EditMeeting, canActivate: [authGuard] },
    { path: 'my-meetings', component: MyMeetings, canActivate: [authGuard] },
    { path: 'notif', component: Notif, canActivate: [authGuard] },
    { path: 'folders', component: Folders, canActivate: [authGuard] },
    { path: 'folders/:id', component: FolderDetail, canActivate: [authGuard] },
    { path: 'tasks', component: TasksComponent, canActivate: [authGuard] },
];

