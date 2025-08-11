// src/application/use_cases/create-appointment.use-case.ts
import { IAppointmentRepository } from '../../domain/repositories/appointment.repository';
import { INotificationService } from '../../domain/services/notification.service';
import { Appointment, CountryISO } from '../../domain/models/appointment.entity';
import { AppointmentRequest } from '../../domain/models/appointment-request.vo';
import { v4 as uuidv4 } from 'uuid';

export class CreateAppointmentUseCase {
  constructor(
    private readonly appointmentRepository: IAppointmentRepository,
    private readonly notificationService: INotificationService
  ) {}

  async execute(request: AppointmentRequest): Promise<Appointment> {
    // Create appointment entity
    const appointment = Appointment.create(
      uuidv4(),
      request.insuredId,
      request.scheduleId,
      request.countryISO as CountryISO
    );

    // Save to DynamoDB
    await this.appointmentRepository.save(appointment);

    // Publish to SNS
    await this.notificationService.publishAppointmentRequest(appointment);

    return appointment;
  }
}

