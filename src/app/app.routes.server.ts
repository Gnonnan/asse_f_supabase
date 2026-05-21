import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'view-meeting/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'edit-meeting/:id',
    renderMode: RenderMode.Server
  },
  {
    path: 'folders/:id',
    renderMode: RenderMode.Server
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
