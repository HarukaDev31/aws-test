import { IAppointmentRepository } from '../../domain/repositories/appointment.repository';
import { Appointment } from '../../domain/models/appointment.entity';
import { Logger } from '../../infrastructure/logging/logger';

export class GetAppointmentsByInsuredUseCase {
  constructor(
    private appointmentRepository: IAppointmentRepository,
    private logger: Logger
  ) {}

  async execute(insuredId: string): Promise<Appointment[]> {
    try {
      this.logger.info(`Getting appointments for insured ${insuredId}`);
      
      const appointments = await this.appointmentRepository.findByInsuredId(insuredId);
      
      this.logger.info(`Found ${appointments.length} appointments for insured ${insuredId}`);
      
      return appointments;
    } catch (error) {
      this.logger.error(`Error getting appointments for insured ${insuredId}:`, error);
      throw error;
    }
  }
}
