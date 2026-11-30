import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import Swal from 'sweetalert2';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { AuthService } from '@core/service/auth.service';
import { ProjectsService } from 'app/services/projects/projects.service';
import { ModalAssignUsersComponent } from 'app/pages/modal-assign-users/modal-assign-users.component';

@Component({
  selector: 'app-project-detail',
  imports: [
    BreadcrumbComponent,
    DatePipe,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatPaginatorModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './project-detail.component.html',
  styleUrl: './project-detail.component.scss'
})
export class ProjectDetailComponent implements OnInit {

  displayedColumns: string[] = ['name', 'email'];

  breadscrums = [
    {
      title: 'Detalle del proyecto',
      items: ['Gestión de proyectos'],
      active: 'Detalle',
    },
  ];

  dataSource = new MatTableDataSource<any>([]);
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  projectId!: number;
  project: any = null;
  isLoading = false;
  isAdmin = false;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly router: Router,
    private readonly projectsService: ProjectsService,
    private readonly authService: AuthService,
    private readonly dialogModel: MatDialog,
    private readonly _snackBar: MatSnackBar,
    private readonly cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdminLogged();
    if (this.isAdmin) {
      this.displayedColumns = ['name', 'email', 'action'];
    } else {
      this.breadscrums[0].items = ['Mis proyectos'];
    }
    // El id llega como texto en la ruta /page/projects/:id
    this.projectId = Number(this.route.snapshot.paramMap.get('id'));
    this.getProject();
  }

  getProject(): void {
    this.isLoading = true;
    this.projectsService.getProjectById(this.projectId).subscribe({
      next: (response: any) => {
        this.project = response.project;
        this.dataSource.data = response.project.usuarios || [];
        this.isLoading = false;
        // La plantilla usa Angular sin zone.js: hay que avisar que cambió el estado
        this.cdr.detectChanges();
        // El paginador está dentro de @if (project): existe después de dibujar la vista
        this.dataSource.paginator = this.paginator;
      },
      error: (error) => {
        this.isLoading = false;
        this._snackBar.open(this.getErrorMessage(error, 'No se pudo cargar el proyecto'), 'Cerrar', { duration: 5000 });
        this.goBack();
      }
    });
  }

  openModalAssignUsers(): void {
    const assignedIds = (this.project?.usuarios || []).map((user: any) => user.id);
    const dialogRef = this.dialogModel.open(ModalAssignUsersComponent, {
      minWidth: '300px',
      maxWidth: '800px',
      width: '600px',
      disableClose: true,
      data: { projectId: this.projectId, assignedIds }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getProject();
      }
    });
  }

  removeUser(user: any): void {
    Swal.fire({
      title: '¿Quitar usuario del proyecto?',
      text: `${user.nombre} dejará de participar en este proyecto.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, quitar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }
      this.projectsService.removeUserFromProject(this.projectId, user.id).subscribe({
        next: (response) => {
          this._snackBar.open(response.message, 'Cerrar', { duration: 5000 });
          this.getProject();
        },
        error: (error) => {
          this._snackBar.open(this.getErrorMessage(error, 'Error al quitar el usuario'), 'Cerrar', { duration: 5000 });
        }
      });
    });
  }

  goBack(): void {
    this.router.navigate(['/page/projects']);
  }

  private getErrorMessage(error: any, defaultMessage: string): string {
    if (typeof error === 'string') {
      return error;
    }
    return error?.error?.message || defaultMessage;
  }

}
