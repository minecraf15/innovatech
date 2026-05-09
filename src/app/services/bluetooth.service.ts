import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { BleClient, BleDevice, dataViewToText, textToDataView } from '@capacitor-community/bluetooth-le';

@Injectable({
  providedIn: 'root'
})
export class BluetoothService {

  // ✨ OBSERVABLES PARA ENLAZAR CON INTERFAZ DE USUARIO MÚLTIPLE (HOME E INNOVATECH)
  private _connectedDevice = new BehaviorSubject<BleDevice | null>(null);
  public connectedDevice$ = this._connectedDevice.asObservable();

  private _isConnected = new BehaviorSubject<boolean>(false);
  public isConnected$ = this._isConnected.asObservable();

  // Empezamos asumiendo temperatura 24.0
  private _temperature = new BehaviorSubject<number>(24.0);
  public temperature$ = this._temperature.asObservable();

  private _isHeating = new BehaviorSubject<boolean>(false);
  public isHeating$ = this._isHeating.asObservable();

  private _messages = new BehaviorSubject<string[]>([]);
  public messages$ = this._messages.asObservable();

  private isScanning = false;

  // ⚠️ [ACCIÓN REQUERIDA] REEMPLAZAR ESTOS UUIDs POR LOS DE TU ESP32 ⚠️
  // Si vas a usar un módulo serial genérico tipo HM-10 (BLE), por defecto usa:
  // SERVICE: '0000ffe0-0000-1000-8000-00805f9b34fb'
  // CHAR: '0000ffe1-0000-1000-8000-00805f9b34fb' (Lectura/Escritura/Notificaciones)
  private readonly SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb';
  private readonly CHAR_TEMP_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb'; // Supongamos que esta notifica la temp
  private readonly CHAR_CMD_UUID = '0000ffe2-0000-1000-8000-00805f9b34fb'; // El canal por donde la aplicación enviará los comandos de encendido y apagado.

  constructor(private ngZone: NgZone) {}

  async initBle() {
    try {
      await BleClient.initialize();
      this.addMessage('Bluetooth inicializado correctamente. Listo para manejar dispositivos.');
    } catch (error: any) {
      this.addMessage(`Error inicializando Bluetooth: ${error.message || error}`);
    }
  }

  get isWorking() {
    return this.isScanning;
  }

  async scanAndConnect() {
    try {
      this.isScanning = true;
      
      // ⚠️ IMPORTANT: Initialize the BleClient to prompt for Android permissions
      this.addMessage('Inicializando cliente Bluetooth y pidiendo permisos...');
      await BleClient.initialize();
      
      this.addMessage('Abriendo selector de dispositivos Bluetooth (buscando ESP32)...');
      
      const device = await BleClient.requestDevice({
        // Si tienes el UUID específico, puedes filtrar para que solo salgan tus placas ESP32:
        // services: [this.SERVICE_UUID], 
      });

      this.addMessage(`Dispositivo seleccionado: ${device.name || 'Desconocido'} (${device.deviceId})`);
      await this.connectToDevice(device);

    } catch (error: any) {
      this.addMessage(`Operación cancelada o error: ${error.message || error}`);
    } finally {
      this.isScanning = false;
    }
  }

  async connectToDevice(device: BleDevice) {
    try {
      this.addMessage('Conectando al dispositivo...');
      await BleClient.connect(device.deviceId, (deviceId) => this.onDisconnect(deviceId));
      
      this.ngZone.run(() => {
        this._connectedDevice.next(device);
        this._isConnected.next(true);
      });
      this.addMessage('✅ Conectado exitosamente');

      // Intentar empezar a escuchar inmediatamente la temperatura
      await this.startTemperatureNotifications(device.deviceId);

    } catch (error: any) {
      this.addMessage(`Error al conectar: ${error.message || error}`);
      await this.disconnect();
    }
  }

  async disconnect() {
    const deviceId = this._connectedDevice.value?.deviceId;
    if (!deviceId) return;
    try {
      this.addMessage('Desconectando...');
      await BleClient.disconnect(deviceId);
      // La devolución de llamada onDisconnect manejará la actualización del estado
    } catch (error) {
      this.addMessage(`Error al desconectar: ${error}`);
    }
  }

  private onDisconnect(deviceId: string) {
    this.ngZone.run(() => {
      this._isConnected.next(false);
      this._connectedDevice.next(null);
      this._isHeating.next(false);
      this.addMessage(`Dispositivo desconectado (${deviceId})`);
    });
  }

  // -------------------------------------------------------------
  // CONTROLES DE HARDWARE (CALENTADOR)
  // -------------------------------------------------------------

  async toggleResistance() {
    const currentState = this._isHeating.value;
    if (currentState) {
      await this.turnOffResitance();
    } else {
      await this.turnOnResistance();
    }
  }

  async turnOnResistance() {
    const deviceId = this._connectedDevice.value?.deviceId;
    if (!deviceId || !this._isConnected.value) {
      this.addMessage('No se puede encender. No hay dispositivo conectado.');
      return;
    }

    try {
      // Envía "1" en forma de Bytes (Text a DataView). Ajusta si usas otra forma.
      await BleClient.write(deviceId, this.SERVICE_UUID, this.CHAR_CMD_UUID, textToDataView('1'));
      this.ngZone.run(() => this._isHeating.next(true));
      this.addMessage('🔥 Comando enviado: ENCENDER');
    } catch (e: any) {
      this.addMessage(`Error al intentar encender: ${e.message || e}`);
    }
  }

  async turnOffResitance() {
    const deviceId = this._connectedDevice.value?.deviceId;
    if (!deviceId || !this._isConnected.value) {
      return;
    }

    try {
      // Envía "0" en forma de Bytes.
      await BleClient.write(deviceId, this.SERVICE_UUID, this.CHAR_CMD_UUID, textToDataView('0'));
      this.ngZone.run(() => this._isHeating.next(false));
      this.addMessage('❄️ Comando enviado: APAGAR');
    } catch (e: any) {
      this.addMessage(`Error al intentar apagar: ${e.message || e}`);
    }
  }

  // -------------------------------------------------------------
  // ESCUCHAR TEMPERATURA
  // -------------------------------------------------------------

  async startTemperatureNotifications(deviceId: string) {
    try {
      this.addMessage('Suscribiendo a notificaciones de temperatura...');
      await BleClient.startNotifications(
        deviceId,
        this.SERVICE_UUID,
        this.CHAR_TEMP_UUID,
        (value) => {
          // Asumimos que la temperatura viene como un string (ej: "24.5")
          const tempString = dataViewToText(value);
          const tempValue = parseFloat(tempString);
          if (!isNaN(tempValue)) {
            this.ngZone.run(() => {
              this._temperature.next(tempValue);
            });
          }
        }
      );
      this.addMessage('Esperando datos de temperatura...');
    } catch (e: any) {
      this.addMessage(`Advertencia: No se pudo suscribir a temperatura. Verifica los UUIDs. (${e.message || e})`);
    }
  }

  // -------------------------------------------------------------
  // LOGS Y MENSAJES
  // -------------------------------------------------------------

  addMessage(msg: string) {
    this.ngZone.run(() => {
      const msgs = this._messages.value;
      msgs.unshift(`[${new Date().toLocaleTimeString()}] ${msg}`);
      this._messages.next(msgs);
    });
  }

  clearMessages() {
    this._messages.next([]);
  }
}
