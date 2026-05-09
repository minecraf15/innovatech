import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { 
  IonContent, IonHeader, IonTitle, IonToolbar, 
  IonButton, IonList, IonItem, IonLabel, 
  IonIcon, IonText, IonAccordion, IonAccordionGroup
} from '@ionic/angular/standalone';
import { BluetoothService } from '../services/bluetooth.service';
import { addIcons } from 'ionicons';
import { bluetoothOutline, power, listOutline, checkmarkCircle, closeCircle } from 'ionicons/icons';

addIcons({
  'bluetooth-outline': bluetoothOutline,
  'power': power,
  'list-outline': listOutline,
  'checkmark-circle': checkmarkCircle,
  'close-circle': closeCircle
});

@Component({
  selector: 'app-innovatech',
  templateUrl: './innovatech.page.html',
  styleUrls: ['./innovatech.page.scss'],
  standalone: true,
  imports: [
    IonContent, IonHeader, IonTitle, IonToolbar, 
    IonButton, IonList, IonItem, IonLabel, 
    IonAccordion, IonAccordionGroup, IonIcon, IonText,
    CommonModule, FormsModule, RouterModule
  ]
})
export class InnovatechPage implements OnInit {
  isConnected = false;
  messages: string[] = [];

  constructor(public bleService: BluetoothService) { }

  ngOnInit() {
    this.bleService.isConnected$.subscribe(status => this.isConnected = status);
    this.bleService.messages$.subscribe(msgs => this.messages = msgs);
  }

  scanAndConnect() {
    this.bleService.scanAndConnect();
  }

  disconnect() {
    this.bleService.disconnect();
  }
}
