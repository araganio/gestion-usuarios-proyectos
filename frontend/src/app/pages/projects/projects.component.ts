import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';
import { AuthService } from '@core/service/auth.service';
import { ProjectsService } from 'app/services/projects/projects.service';
import { ModalCreateProjectComponent } from 'app/pages/modal-create-project/modal-create-project.component';

@Component({
  selector: 'app-projects',
  imports: [
    BreadcrumbComponent,
    DatePipe,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatTooltipModule,
    MatIconModule,
    MatPaginatorModule,
    MatButtonModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent implements OnInit {

  displayedColumns: string[] = [
    'name',
    'description',
    'createdAt',
    'totalUsers',
    'administrator',
    'action'
  ];

  breadscrums = [
    {
      title: 'Gestión de proyectos',
      items: [],
      active: 'Lista de proyectos',
    },
  ];

  // table
  dataSource = new MatTableDataSource<any>([]);
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  // search
  projectFormSearchFilter!: FormGroup;
  projectsList: any[] = [];

  isLoading = false;
  isAdmin = false;

  constructor(
    private readonly _formBuilder: FormBuilder,
    private readonly projectsService: ProjectsService,
    private readonly authService: AuthService,
    private readonly dialogModel: MatDialog,
    private readonly _snackBar: MatSnackBar,
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.isAdmin = this.authService.isAdminLogged();
    if (this.isAdmin) {
      this.breadscrums[0].title = 'Gestión de proyectos';
    } else {
      this.breadscrums[0].title = 'Mis proyectos';
      this.breadscrums[0].active = 'Proyectos asignados';
    }
    this.createProjectFormSearchFilter();
    this.configureFilter();
    this.getProjects();
    this.handleProjectFilterChange();
  }

  private createProjectFormSearchFilter() {
    this.projectFormSearchFilter = this._formBuilder.group({
      name: ['']
    });
  }

  // La búsqueda por nombre se hace sobre la lista que ya llegó del backend
  private configureFilter() {
    this.dataSource.filterPredicate = (project: any, filter: string) =>
      (project.nombre || '').toLowerCase().includes(filter);
  }

  private handleProjectFilterChange() {
    this.projectFormSearchFilter.controls['name'].valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe((value: string) => {
      this.dataSource.filter = (value || '').trim().toLowerCase();
      this.dataSource.paginator?.firstPage();
    });
  }

  getProjects(): void {
    this.isLoading = true;
    this.projectsService.getProjects().subscribe({
      next: (response: any) => {
        this.projectsList = response.projects;
        this.dataSource.data = response.projects;
        this.dataSource.paginator = this.paginator;
        this.isLoading = false;
        // La plantilla usa Angular sin zone.js: hay que avisar que cambió el estado
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isLoading = false;
        this.cdr.markForCheck();
        this._snackBar.open(this.getErrorMessage(error, 'No se pudieron cargar los proyectos'), 'Cerrar', { duration: 5000 });
      }
    });
  }

  openModalCreateProject(): void {
    const dialogRef = this.dialogModel.open(ModalCreateProjectComponent, {
      minWidth: '300px',
      maxWidth: '1000px',
      width: '840px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getProjects();
      }
    });
  }

  openModalUpdateProject(projectInformation: any): void {
    const dialogRef = this.dialogModel.open(ModalCreateProjectComponent, {
      minWidth: '300px',
      maxWidth: '1000px',
      width: '840px',
      disableClose: true,
      data: { project: projectInformation }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.getProjects();
      }
    });
  }

  viewProjectDetail(projectId: number): void {
    this.router.navigate(['/page/projects', projectId]);
  }

  deleteProject(project: any): void {
    Swal.fire({
      title: '¿Eliminar proyecto?',
      text: `Se eliminará "${project.nombre}" y sus usuarios asignados quedarán desvinculados.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }
      this.projectsService.deleteProject(project.id).subscribe({
        next: (response) => {
          this._snackBar.open(response.message, 'Cerrar', { duration: 5000 });
          this.getProjects();
        },
        error: (error) => {
          this._snackBar.open(this.getErrorMessage(error, 'Error al eliminar el proyecto'), 'Cerrar', { duration: 5000 });
        }
      });
    });
  }

  // El interceptor de errores devuelve el mensaje del backend como texto
  private getErrorMessage(error: any, defaultMessage: string): string {
    if (typeof error === 'string') {
      return error;
    }
    return error?.error?.message || defaultMessage;
  }

}
