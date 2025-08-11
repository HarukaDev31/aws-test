// src/domain/entities/appointment.entity.ts
export enum AppointmentStatus {
    PENDING = 'pending',
    COMPLETED = 'completed',
    FAILED = 'failed',
    CANCELLED = 'cancelled'
  }
  
  export enum CountryISO {
    PE = 'PE',
    CL = 'CL'
  }
  
  export class Appointment {
    constructor(
      public readonly appointmentId: string,
      public readonly insuredId: string,
      public readonly scheduleId: number,
      public readonly countryISO: CountryISO,
      public status: AppointmentStatus,
      public readonly createdAt: Date,
      public updatedAt: Date,
      public centerId?: number,
      public specialtyId?: number,
      public medicId?: number,
      public appointmentDate?: Date,
      public errorMessage?: string
    ) {}
  
    static create(
      appointmentId: string,
      insuredId: string,
      scheduleId: number,
      countryISO: CountryISO
    ): Appointment {
      const now = new Date();
      return new Appointment(
        appointmentId,
        insuredId,
        scheduleId,
        countryISO,
        AppointmentStatus.PENDING,
        now,
        now
      );
    }
  
    markAsCompleted(): void {
      this.status = AppointmentStatus.COMPLETED;
      this.updatedAt = new Date();
    }
  
    markAsFailed(errorMessage: string): void {
      this.status = AppointmentStatus.FAILED;
      this.errorMessage = errorMessage;
      this.updatedAt = new Date();
    }
  
    isValidCountry(): boolean {
      return Object.values(CountryISO).includes(this.countryISO);
    }
  }
  

  
  // src/domain/value-objects/
