// src/domain/repositories/schedule.repository.ts
import { Schedule } from '../entities/schedule.entity';

export interface IScheduleRepository {
  findById(scheduleId: number): Promise<Schedule | null>;
  saveAppointment(appointment: any): Promise<void>;
}
