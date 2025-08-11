import { AppointmentStatus } from "./appointment.entity";

export class AppointmentConfirmation {
    constructor(
      public readonly appointmentId: string,
      public readonly insuredId: string,
      public readonly scheduleId: number,
      public readonly status: AppointmentStatus,
      public readonly confirmedAt: Date
    ) {}
  }