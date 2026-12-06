import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UsersService } from 'app/services/users/users.service';
import { ProjectsService } from 'app/services/projects/projects.service';

// Muestra los usuarios (rol 2) que todavía no participan en el proyecto
// para seleccionar varios con un check y asignarlos de una sola vez.
@Component({
  selector: 'app-modal-assign-users',
  imports: [MatDialogModule, MatButtonModule, MatCheckboxModule, MatProgressSpinnerModule],
  templateUrl: './modal-assign-users.component.html',
  styleUrl: './modal-assign-users.component.scss'
})
export class ModalAssignUsersComponent implements OnInit {

  availableUsers: any[] = [];
  selectedIds = new Set<number>();
  isLoading = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { projectId: number, assignedIds: number[] },
    private readonly _userService: UsersService,
    private readonly _projectsService: ProjectsService,
    private readonly dialogRef: MatDialogRef<ModalAssignUsersComponent>,
    private readonly _snackBar: MatSnackBar,
    private readonly cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.getAvailableUsers();
  }

  getAvailableUsers(): void {
    this.isLoading = true;
    this._userService.getAllUsers().subscribe({
      next: (res) => {
        this.availableUsers = (res.users || []).filter(
          (user: any) => !this.data.assignedIds.includes(user.id)
        );
        this.isLoading = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error(err);
        this.isLoading = false;
        this.cdr.markForCheck();
      }
    });
  }

  toggleUser(userId: number, checked: boolean): void {
    if (checked) {
      this.selectedIds.add(userId);
    } else {
      this.selectedIds.delete(userId);
    }
  }

  onSubmit(): void {
    const usersIds = Array.from(this.selectedIds);
    this._projectsService.assignUsersToProject(this.data.projectId, usersIds).subscribe({
      next: (response) => {
        this._snackBar.open(response.message, 'Cerrar', { duration: 5000 });
        this.dialogRef.close(true);
      },
      error: (error) => {
        const errorMessage = typeof error === 'string'
          ? error
          : error?.error?.message || 'No se pudieron asignar los usuarios';
        this._snackBar.open(errorMessage, 'Cerrar', { duration: 5000 });
      }
    });
  }
}
