import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '@core/service/auth.service';
import { BreadcrumbComponent } from '@shared/components/breadcrumb/breadcrumb.component';

// Página de inicio: saluda al usuario, muestra el rol que trae su token
// y le ofrece accesos directos según ese rol.
@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule, BreadcrumbComponent],
})
export class MainComponent implements OnInit {

  userName = '';
  userEmail = '';
  roleName = '';
  isAdmin = false;

  constructor(private readonly authService: AuthService) { }

  ngOnInit(): void {
    const session = this.authService.getAuthFromSessionStorage();
    const roleInfo = this.authService.getRoleInfoByToken();

    this.userName = session?.nombre || '';
    this.userEmail = session?.email || '';
    this.roleName = roleInfo?.roleName || 'Desconocido';
    this.isAdmin = roleInfo?.roleId === 1;
  }

}
