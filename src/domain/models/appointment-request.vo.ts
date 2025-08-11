export class AppointmentRequest {
    constructor(
      public readonly insuredId: string,
      public readonly scheduleId: number,
      public readonly countryISO: string
    ) {
      this.validate();
    }
  
    private validate(): void {
      if (!this.insuredId || this.insuredId.length !== 5) {
        throw new Error('InsuredId must be exactly 5 digits');
      }
  
      if (!this.scheduleId || this.scheduleId <= 0) {
        throw new Error('ScheduleId must be a positive number');
      }
  
      if (!this.countryISO || !['PE', 'CL'].includes(this.countryISO)) {
        throw new Error('CountryISO must be either PE or CL');
      }
    }
  }