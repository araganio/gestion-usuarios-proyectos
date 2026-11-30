import { Route } from "@angular/router";
import { UsersComponent } from "./users/users.component";
import { ProjectsComponent } from "./projects/projects.component";
import { ProjectDetailComponent } from "./project-detail/project-detail.component";
import { AdminGuard } from "@core/guard/admin.guard";

export const PAGES_ROUTE: Route[] = [
  {
    path: "users",
    component: UsersComponent,
    canActivate: [AdminGuard]
  },
  {
    // Sin AdminGuard: el administrador ve "Gestión de proyectos" y el usuario "Mis proyectos".
    // Crear, editar, eliminar y asignar solo se muestran al administrador,
    // y el backend también los rechaza si no los pide el administrador responsable.
    path: "projects",
    component: ProjectsComponent
  },
  {
    path: "projects/:id",
    component: ProjectDetailComponent
  },
]
