// src/domain/services/notification.service.ts
import { Appointment } from '../entities/appointment.entity';

export interface INotificationService {
  publishAppointmentRequest(appointment: Appointment): Promise<void>;
  publishAppointmentConfirmation(appointment: Appointment): Promise<void>;
}
