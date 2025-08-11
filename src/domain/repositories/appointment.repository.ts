// src/domain/repositories/appointment.repository.ts
import { Appointment } from '../entities/appointment.entity';

export interface IAppointmentRepository {
  save(appointment: Appointment): Promise<void>;
  findById(appointmentId: string): Promise<Appointment | null>;
  findByInsuredId(insuredId: string): Promise<Appointment[]>;
  update(appointment: Appointment): Promise<void>;
}
