import { IAppointmentRepository } from '../../domain/repositories/appointment.repository';
import { IScheduleRepository } from '../../domain/repositories/schedule.repository';
import { INotificationService } from '../../domain/services/notification.service';
import { Appointment, AppointmentStatus } from '../../domain/models/appointment.entity';
import { Logger } from '../../infrastructure/logging/logger';
import { Schedule } from '../../domain/models/schedule.entity';

export class ProcessAppointmentUseCase {
  constructor(
    private appointmentRepository: IAppointmentRepository,
    private scheduleRepository: IScheduleRepository,
    private notificationService: INotificationService,
    private logger: Logger
  ) {}

  async execute(appointmentId: string, countryISO: string): Promise<void> {
    try {
      this.logger.info(`Processing appointment ${appointmentId} for country ${countryISO}`);

      // Get appointment from repository
      const appointment = await this.appointmentRepository.findById(appointmentId);
      if (!appointment) {
        throw new Error(`Appointment ${appointmentId} not found`);
      }

      // Get schedule information
      const schedule = await this.scheduleRepository.findById(appointment.scheduleId);
      if (!schedule) {
        throw new Error(`Schedule ${appointment.scheduleId} not found`);
      }

      // Check if schedule is available
      if (!schedule.isAvailable) {
        throw new Error(`Schedule ${appointment.scheduleId} is not available`);
      }

      // Update appointment status to confirmed
      appointment.status = AppointmentStatus.COMPLETED;
      appointment.updatedAt = new Date();
      
      await this.appointmentRepository.update(appointment);

      // Send confirmation notification
      await this.notificationService.publishAppointmentConfirmation(appointment as Appointment);

      this.logger.info(`Appointment ${appointmentId} processed successfully`);
    } catch (error) {
      this.logger.error(`Error processing appointment ${appointmentId}:`, error);
      throw error;
    }
  }
}
