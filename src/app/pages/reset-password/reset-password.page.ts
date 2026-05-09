import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { environment } from 'src/environments/environment';
import { addIcons } from 'ionicons';
import { atOutline, keyOutline, lockClosedOutline, lockOpenOutline } from 'ionicons/icons';

addIcons({
  'at-outline': atOutline,
  'key-outline': keyOutline,
  'lock-closed-outline': lockClosedOutline,
  'lock-open-outline': lockOpenOutline
});

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, RouterModule],
})
export class ResetPasswordPage {

  email: string = '';
  newPassword: string = '';
  confirmNewPassword: string = '';
  errorMessage: string = '';

  constructor(private http: HttpClient, private router: Router) { }

  cambiarPassword() {
    this.errorMessage = '';

    if (!this.email || !this.newPassword || !this.confirmNewPassword) {
      this.errorMessage = "Todos los campos son obligatorios";
      return;
    }

    // 🔴 Validación Formato Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.errorMessage = 'El formato del correo electrónico no es válido';
      return;
    }

    // 🔴 Longitud de contraseña
    if (this.newPassword.length < 6) {
      this.errorMessage = 'La nueva contraseña debe tener al menos 6 caracteres';
      return;
    }

    // 🔴 Coincidencia de contraseñas
    if (this.newPassword !== this.confirmNewPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    this.http.post(`${environment.ruta}/reset-password`, {
      email: this.email,
      newPassword: this.newPassword
    }).subscribe({
      next: (resp: any) => {
        console.log("OK:", resp);
        alert(resp.message);
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.log("ERROR COMPLETO:", err);
        this.errorMessage = err.error?.message || "Error al cambiar contraseña";
      }
    });

  }
}