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
      console.log(`🔄 Processing appointment ${appointmentId} for country ${countryISO}`);
      this.logger.info(`Processing appointment ${appointmentId} for country ${countryISO}`);

      // Get appointment from repository
      console.log(`📋 Getting appointment ${appointmentId} from DynamoDB`);
      const appointment = await this.appointmentRepository.findById(appointmentId);
      if (!appointment) {
        throw new Error(`Appointment ${appointmentId} not found`);
      }
      console.log(`✅ Appointment found: ${appointmentId}, status: ${appointment.status}`);

      // Get schedule information
      console.log(`📅 Getting schedule ${appointment.scheduleId} from MySQL`);
      const schedule = await this.scheduleRepository.findById(appointment.scheduleId);
      if (!schedule) {
        throw new Error(`Schedule ${appointment.scheduleId} not found`);
      }
      console.log(`✅ Schedule found: ${appointment.scheduleId}, available: ${schedule.isAvailable}`);

      // Check if schedule is available
      if (!schedule.isAvailable) {
        console.log(`❌ Schedule ${appointment.scheduleId} is not available, marking appointment as CANCELLED`);
        appointment.status = AppointmentStatus.CANCELLED;
        appointment.updatedAt = new Date();
        appointment.errorMessage = `Schedule ${appointment.scheduleId} is not available`;
        await this.appointmentRepository.update(appointment);
        return;
      }

      // Save appointment to MySQL and mark schedule as unavailable
      console.log(`💾 Saving appointment to MySQL and marking schedule as unavailable`);
      await this.scheduleRepository.saveAppointment(appointment);
      console.log(`✅ Appointment saved to MySQL successfully`);

      // Update appointment status to confirmed
      console.log(`🔄 Updating appointment status to COMPLETED in DynamoDB`);
      appointment.status = AppointmentStatus.COMPLETED;
      appointment.updatedAt = new Date();
      
      await this.appointmentRepository.update(appointment);
      console.log(`✅ Appointment status updated to COMPLETED in DynamoDB`);

      // Send confirmation notification
      console.log(`📢 Publishing confirmation notification to EventBridge`);
      await this.notificationService.publishAppointmentConfirmation(appointment as Appointment);
      console.log(`✅ Confirmation notification published successfully`);

      console.log(`🎉 Appointment ${appointmentId} processed successfully`);
      this.logger.info(`Appointment ${appointmentId} processed successfully`);
    } catch (error) {
      console.error(`💥 Error processing appointment ${appointmentId}:`, error);
      this.logger.error(`Error processing appointment ${appointmentId}:`, error);
      throw error;
    }
  }
}
