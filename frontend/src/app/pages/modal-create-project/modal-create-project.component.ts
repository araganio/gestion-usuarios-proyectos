import { ChangeDetectorRef, Component, Inject, OnInit, Optional } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import Swal from 'sweetalert2';
import { AuthService } from '@core/service/auth.service';
import { UsersService } from 'app/services/users/users.service';
import { ProjectsService } from 'app/services/projects/projects.service';

// Un solo modal sirve para crear y para editar:
// si recibe data.project, carga sus datos y actualiza; si no, crea uno nuevo.
@Component({
  selector: 'app-modal-create-project',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatSelectModule, MatFormFieldModule, MatInputModule],
  templateUrl: './modal-create-project.component.html',
  styleUrl: './modal-create-project.component.scss'
})
export class ModalCreateProjectComponent implements OnInit {

  formProject!: FormGroup;
  administratorsValues: any[] = [];
  isEditMode = false;

  constructor(
    @Optional() @Inject(MAT_DIALOG_DATA) public data: any,
    private readonly _formBuilder: FormBuilder,
    private readonly _projectsService: ProjectsService,
    private readonly _userService: UsersService,
    private readonly _authService: AuthService,
    private readonly dialogRef: MatDialogRef<ModalCreateProjectComponent>,
    private readonly _snackBar: MatSnackBar,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.createFormProject();
  }

  ngOnInit(): void {
    this.getAllAdministrator();

    if (this.data?.project) {
      this.isEditMode = true;
      this.loadProjectData(this.data.project);
    } else {
      // Por defecto, el administrador responsable es quien inició sesión
      const session = this._authService.getAuthFromSessionStorage();
      this.formProject.patchValue({ administrador_id: session?.id });
    }
  }

  createFormProject() {
    this.formProject = this._formBuilder.group({
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
      descripcion: ['', [Validators.maxLength(500)]],
      administrador_id: [undefined, Validators.required]
    });
  }

  loadProjectData(project: any) {
    this.formProject.patchValue({
      nombre: project.nombre,
      descripcion: project.descripcion,
      administrador_id: project.administrador_id
    });
  }

  getAllAdministrator() {
    this._userService.getAllAdministrator().subscribe({
      next: (res) => {
        this.administratorsValues = res.users;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  onSubmit() {
    if (this.formProject.invalid) {
      Swal.fire('Error', 'Por favor completa los campos obligatorios', 'error');
      return;
    }

    const projectData = {
      nombre: this.formProject.get('nombre')?.value,
      descripcion: this.formProject.get('descripcion')?.value,
      administrador_id: this.formProject.get('administrador_id')?.value
    };

    const request = this.isEditMode
      ? this._projectsService.updateProject(this.data.project.id, projectData)
      : this._projectsService.createProject(projectData);

    request.subscribe({
      next: (response) => {
        this._snackBar.open(response.message, 'Cerrar', { duration: 5000 });
        this.formProject.reset();
        this.dialogRef.close(true);
      },
      error: (error) => {
        const errorMessage = typeof error === 'string'
          ? error
          : error?.error?.message || 'Ocurrió un error inesperado. Por favor, intenta nuevamente.';
        this._snackBar.open(errorMessage, 'Cerrar', { duration: 5000 });
      }
    });
  }
}
