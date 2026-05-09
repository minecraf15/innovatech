import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { addIcons } from 'ionicons';
import { personOutline, atOutline, keyOutline, lockClosedOutline, personAddOutline, manOutline, womanOutline } from 'ionicons/icons';

addIcons({
  'person-outline': personOutline,
  'at-outline': atOutline,
  'key-outline': keyOutline,
  'lock-closed-outline': lockClosedOutline,
  'person-add-outline': personAddOutline,
  'man-outline': manOutline,
  'woman-outline': womanOutline
});

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, RouterModule],
})
export class RegisterPage {

  nombre: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  genero: string = ''; // 'Hombre' | 'Mujer' | ''
  errorMessage: string = '';

  constructor(private http: HttpClient, private router: Router) {}

  registrar() {
    this.errorMessage = '';

    // 🔴 Validación de vacío
    if (!this.nombre || !this.email || !this.password || !this.confirmPassword) {
      this.errorMessage = 'Todos los campos de texto son obligatorios';
      return;
    }

    if (!this.genero) {
      this.errorMessage = 'Por favor selecciona un género (Hombre/Mujer)';
      return;
    }

    // 🔴 Validación Formato Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(this.email)) {
      this.errorMessage = 'El formato del correo electrónico no es válido';
      return;
    }

    // 🔴 Longitud de contraseña
    if (this.password.length < 6) {
      this.errorMessage = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    // 🔴 Coincidencia de contraseñas
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    const datos = {
      nombre: this.nombre,
      email: this.email,
      password: this.password,
      genero: this.genero
    };

    this.http.post(`${environment.ruta}/register`, datos)
      .subscribe({
        next: (resp: any) => {

          console.log("OK:", resp);
          alert(resp.message);

          // 🔥 Guardamos nombre para mostrar en Home
          localStorage.setItem('user', this.nombre);
          localStorage.setItem('genero', this.genero);

          // 🔄 Redirigir
          this.router.navigate(['/home']);
        },
        error: (err) => {
          console.log("ERROR COMPLETO:", err);
          this.errorMessage = err.error?.message || 'Error de conexión con el servidor al registrar';
        }
      });
  }
}