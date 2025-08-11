import { IAppointmentRepository } from '../../domain/repositories/appointment.repository';
import { INotificationService } from '../../domain/services/notification.service';
import { Appointment, AppointmentStatus } from '../../domain/models/appointment.entity';
import { Logger } from '../../infrastructure/logging/logger';

export class ConfirmAppointmentUseCase {
  constructor(
    private appointmentRepository: IAppointmentRepository,
    private notificationService: INotificationService,
    private logger: Logger
  ) {}

  async execute(appointmentId: string): Promise<void> {
    try {
      this.logger.info(`Confirming appointment ${appointmentId}`);
      
      const appointment = await this.appointmentRepository.findById(appointmentId);
      if (!appointment) {
        throw new Error(`Appointment ${appointmentId} not found`);
      }

      // Update appointment status
      appointment.status = AppointmentStatus.COMPLETED;
      
      const updatedAppointment = await this.appointmentRepository.update(appointment);
      
      // Send confirmation event
      await this.notificationService.publishAppointmentConfirmation(appointment);
      
      this.logger.info(`Appointment ${appointmentId} completed   successfully`);
      
    } catch (error) {
      this.logger.error(`Error confirming appointment ${appointmentId}:`, error);
      throw error;
    }
  }
}
