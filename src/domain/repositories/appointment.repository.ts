import { Appointment } from '../models/appointment.entity';

export interface IAppointmentRepository {
  save(appointment: Appointment): Promise<void>;
  findById(appointmentId: string): Promise<Appointment | null>;
  findByInsuredId(insuredId: string): Promise<Appointment[]>;
  update(appointment: Appointment): Promise<void>;
}
