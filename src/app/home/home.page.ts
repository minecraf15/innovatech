import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ToastController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { BluetoothService } from '../services/bluetooth.service';
import { Subscription } from 'rxjs';
import { addIcons } from 'ionicons';
import {
  settingsOutline,
  notificationsOutline,
  powerOutline,
  personOutline,
  pulseOutline,
  flame,
  home,
  thermometerOutline,
  waterOutline,
  closeOutline,
  bluetoothOutline,
  addCircleOutline,
  removeCircleOutline,
  book,
  closeCircle,
  warning,
  bluetooth,
  thermometer,
  notifications,
  add,
  remove,
  checkmarkCircle,
  languageOutline,
  timeOutline,
  mailOutline,
  saveOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [CommonModule, IonicModule, FormsModule, RouterModule],
})
export class HomePage implements OnInit, OnDestroy {

  // 🔥 Nombre y género dinámicos
  userName: string | null = '';
  genero: string | null = '';

  isOn: boolean = false;
  isConnected: boolean = false;
  currentTemp: number = 24;
  targetTemp: number = 32; // Default starting target
  showAlert: boolean = false;
  isManualOpen: boolean = false;

  private lastAlertState: 'muy-caliente' | 'tibio' | 'normal' = 'normal';

  // Profile settings
  isProfileOpen: boolean = false;
  userEmail: string = '';
  userTimeZone: string = 'America/Mexico_City';
  userLanguage: string = 'es';
  profileSaved: boolean = false;

  private subs: Subscription = new Subscription();

  schedules = [
    { id: '1', time: '06:30 AM', days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'], enabled: true },
    { id: '2', time: '10:00 PM', days: ['Sáb', 'Dom'], enabled: false },
  ];

  constructor(private bleService: BluetoothService, private toastCtrl: ToastController) {

    // 🔹 Obtener usuario guardado en login
    this.userName = localStorage.getItem('user') || '';
    this.genero = localStorage.getItem('genero');
    this.userEmail = localStorage.getItem('email') || 'usuario@correo.com';
    this.userTimeZone = localStorage.getItem('timezone') || 'America/Mexico_City';
    this.userLanguage = localStorage.getItem('language') || 'es';

    addIcons({
      personOutline,
      settingsOutline,
      waterOutline,
      flame,
      powerOutline,
      thermometerOutline,
      home,
      pulseOutline,
      notificationsOutline,
      closeOutline,
      bluetoothOutline,
      addCircleOutline,
      removeCircleOutline,
      book,
      closeCircle,
      warning,
      bluetooth,
      thermometer,
      notifications,
      add,
      remove,
      checkmarkCircle,
      languageOutline,
      timeOutline,
      mailOutline,
      saveOutline
    });
  }

  ngOnInit() {
    this.subs.add(this.bleService.isConnected$.subscribe(status => this.isConnected = status));
    this.subs.add(this.bleService.isHeating$.subscribe(heating => this.isOn = heating));
    this.subs.add(this.bleService.temperature$.subscribe(temp => {
      this.currentTemp = temp;

      // Apagado de emergencia
      if (this.currentTemp >= 85 && this.isOn) {
        this.showAlert = true;
        this.bleService.turnOffResitance(); // Apaga automático por seguridad real
      }

      // Notificaciones Automáticas de Rango
      if (temp >= 36 && temp <= 39 && this.lastAlertState !== 'muy-caliente') {
        this.showToast('⚠️ Nivel detectado: MUY CALIENTE', 'danger', 'flame');
        this.lastAlertState = 'muy-caliente';
      } else if (temp >= 28 && temp <= 29 && this.lastAlertState !== 'tibio') {
        this.showToast('ℹ️ Nivel detectado: TIBIO', 'warning', 'water');
        this.lastAlertState = 'tibio';
      } else if (temp < 28 || (temp > 29 && temp < 36) || temp > 39) {
        this.lastAlertState = 'normal'; // Reset state if out of specific ranges
      }

    }));
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }
  //botton funcion
  async togglePower() {
    console.log("🔥 BOTÓN PRESIONADO")
    if (!this.isConnected) {
      const toast = await this.toastCtrl.create({
        message: 'Por favor, conéctate primero al dispositivo en la vista Bluetooth.',
        duration: 3000,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
      return;
    }

    if (this.isOn) {
      await this.bleService.turnOffResitance();
    } else {
      await this.bleService.turnOnResistance();
    }
  }

  closeAlert() {
    this.showAlert = false;
  }

  openProfile() {
    this.isProfileOpen = true;
    this.profileSaved = false;
  }

  closeProfile() {
    this.isProfileOpen = false;
  }

  saveProfile() {
    localStorage.setItem('user', this.userName || '');
    localStorage.setItem('email', this.userEmail);
    localStorage.setItem('timezone', this.userTimeZone);
    localStorage.setItem('language', this.userLanguage);

    // Cambia el estado a guardado para animar el botón a azul
    this.profileSaved = true;

    setTimeout(() => {
      this.profileSaved = false;
      this.closeProfile();
    }, 1500);
  }

  get avatarUrl(): string {
    if (this.genero === 'Mujer') {
      return 'https://cdn-icons-png.flaticon.com/512/4140/4140047.png'; // Avatar Mujer genérico
    } else if (this.genero === 'Hombre') {
      return 'https://cdn-icons-png.flaticon.com/512/4140/4140048.png'; // Avatar Hombre genérico
    }
    // No binario
    return 'https://images.unsplash.com/photo-1576558656222-ba66febe3dec?q=80&w=200';
  }

  adjustTargetTemp(delta: number) {
    if (this.targetTemp + delta >= 0 && this.targetTemp + delta <= 100) {
      this.targetTemp += delta;
      // Aquí se podría enviar también la T° objetivo al hardware si el ESP32 la maneja internamente.
    }
  }

  async showToast(msg: string, color: string, icon: string = 'notifications-outline') {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 3500,
      position: 'top',
      color: color,
      icon: icon
    });
    await toast.present();
  }
}