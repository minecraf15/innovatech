import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { addIcons } from 'ionicons';
import { atOutline, keyOutline } from 'ionicons/icons';
import { environment } from 'src/environments/environment.prod';

addIcons({
  'at-outline': atOutline,
  'key-outline': keyOutline
});

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    RouterModule
  ]
})
export class LoginPage {

  email: string = '';
  password: string = '';

  constructor(
    private http: HttpClient,
    private router: Router
  ) { }

  login() {

    // 🔴 VALIDACIÓN
    if (!this.email || !this.password) {
      alert("Debes ingresar correo y contraseña");
      return;
    }

    const data = {
      email: this.email,
      password: this.password
    };

    this.http.post(`${environment.ruta}/login`, data)
      .subscribe({
        next: (response: any) => {

          console.log("OK:", response);

          // 🔥 GUARDAR USUARIO Y ROL
          localStorage.setItem('user', response.user);
          localStorage.setItem('rol', response.rol);
          if (response.genero) {
            localStorage.setItem('genero', response.genero);
          }

          alert("Bienvenido " + response.user);
          this.router.navigate(['/home']);

        },
        error: (err) => {
          console.log("ERROR COMPLETO:", err.message);
          alert("Correo o contraseña incorrectos");
        }
      });
  }

  // 🚧 BYPASS TEMPORAL — acceso directo sin backend
  bypassLogin() {
    localStorage.setItem('user', 'Admin');
    localStorage.setItem('rol', 'admin');
    this.router.navigate(['/home']);
  }
}