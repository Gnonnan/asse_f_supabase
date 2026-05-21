import { Component, OnInit, ChangeDetectorRef, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiBase } from '../../services/api-base/api-base';
import { Auth } from '../../services/auth/auth';
import { NotificationService } from '../../services/notification/notification.service';

@Component({
  selector: 'app-folders',
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './folders.html',
  styleUrl: './folders.css',
})
export class Folders implements OnInit {
  folders: any[] = [];
  newFolderName = '';
  isCreating = false;
  showCreateInput = false;

  editingFolderId: number | null = null;
  editingFolderName = '';

  deletingFolderId: number | null = null;

  private userId = '';

  constructor(
    private apiBase: ApiBase,
    private auth: Auth,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  async ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      const user = await this.auth.getUser();
      if (user) {
        this.userId = user.id;
        await this.loadFolders();
      }
    }
  }

  async loadFolders() {
    try {
      this.folders = await this.apiBase.getFolders(this.userId);
      this.cdr.detectChanges();
    } catch (error) {
      console.error('Error loading folders:', error);
    }
  }

  toggleCreateInput() {
    this.showCreateInput = !this.showCreateInput;
    this.newFolderName = '';
  }

  async createFolder() {
    const name = this.newFolderName.trim();
    if (!name || this.isCreating) return;

    this.isCreating = true;
    try {
      await this.apiBase.createFolder(name, this.userId);
      this.notificationService.pushNotification('folder', `Le dossier "${name}" a été créé.`);
      this.newFolderName = '';
      this.showCreateInput = false;
      await this.loadFolders();
    } catch (error) {
      console.error('Error creating folder:', error);
    } finally {
      this.isCreating = false;
    }
  }

  startRename(folder: any) {
    this.editingFolderId = folder.id;
    this.editingFolderName = folder.name;
  }

  cancelRename() {
    this.editingFolderId = null;
    this.editingFolderName = '';
  }

  async confirmRename(folderId: number) {
    const newName = this.editingFolderName.trim();
    if (!newName) return;

    try {
      await this.apiBase.renameFolder(folderId, newName);
      this.notificationService.pushNotification('folder', `Le dossier a été renommé en "${newName}".`);
      this.editingFolderId = null;
      this.editingFolderName = '';
      await this.loadFolders();
    } catch (error) {
      console.error('Error renaming folder:', error);
    }
  }

  confirmDelete(folderId: number) {
    this.deletingFolderId = folderId;
  }

  cancelDelete() {
    this.deletingFolderId = null;
  }

  async deleteFolder(folderId: number) {
    try {
      const folder = this.folders.find(f => f.id === folderId);
      await this.apiBase.deleteFolder(folderId);
      this.notificationService.pushNotification('folder', `Le dossier "${folder?.name}" a été supprimé.`);
      this.deletingFolderId = null;
      await this.loadFolders();
    } catch (error) {
      console.error('Error deleting folder:', error);
    }
  }

  openFolder(folderId: number) {
    this.router.navigate(['/folders', folderId]);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }
}
