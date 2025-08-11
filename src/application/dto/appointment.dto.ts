import { IsString, IsNumber, IsIn, Length } from 'class-validator';
import { Appointment, CountryISO, AppointmentStatus } from '../../domain/models/appointment.entity';

export class CreateAppointmentDto {
  @IsString()
  @Length(1, 50)
  insuredId: string;

  @IsNumber()
  scheduleId: number;

  @IsIn(Object.values(CountryISO))
  countryISO: CountryISO;
}

export class AppointmentResponseDto {
  appointmentId: string;
  insuredId: string;
  scheduleId: number;
  countryISO: CountryISO;
  status: AppointmentStatus;
  createdAt: Date;
  updatedAt: Date;

  constructor(appointment: Appointment) {
    this.appointmentId = appointment.appointmentId;
    this.insuredId = appointment.insuredId;
    this.scheduleId = appointment.scheduleId;
    this.countryISO = appointment.countryISO;
    this.status = appointment.status;
    this.createdAt = appointment.createdAt;
    this.updatedAt = appointment.updatedAt;
  }
}
