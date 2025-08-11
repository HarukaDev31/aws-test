export interface ISchedule {
  id: number;
  centerId: number;
  specialtyId: number;
  medicId: number;
  date: string;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class Schedule implements ISchedule {
  constructor(
    public id: number,
    public centerId: number,
    public specialtyId: number,
    public medicId: number,
    public date: string,
    public isAvailable: boolean = true,
    public createdAt: Date = new Date(),
    public updatedAt: Date = new Date()
  ) {}

  static create(
    id: number,
    centerId: number,
    specialtyId: number,
    medicId: number,
    date: string
  ): Schedule {
    return new Schedule(id, centerId, specialtyId, medicId, date);
  }

  markAsUnavailable(): void {
    this.isAvailable = false;
    this.updatedAt = new Date();
  }

  markAsAvailable(): void {
    this.isAvailable = true;
    this.updatedAt = new Date();
  }

  updateDate(newDate: string): void {
    this.date = newDate;
    this.updatedAt = new Date();
  }
}
