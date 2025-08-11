// src/infrastructure/db/mysql/mysql-schedule.repository.ts
import mysql, { Connection, RowDataPacket } from 'mysql2/promise';
import { IScheduleRepository } from '../../../domain/repositories/schedule.repository';
import { Schedule } from '../../../domain/models/schedule.entity';

export class MySQLScheduleRepository implements IScheduleRepository {
  private connection: Connection | null = null;
  private readonly country: string;

  constructor(country: string) {
    this.country = country;
  }

  private async getConnection(): Promise<Connection> {
    if (!this.connection) {
      const config = {
        host: process.env[`MYSQL_HOST_${this.country}`],
        database: process.env[`MYSQL_DATABASE_${this.country}`],
        user: process.env[`MYSQL_USER_${this.country}`],
        password: process.env[`MYSQL_PASSWORD_${this.country}`],
      };

      this.connection = await mysql.createConnection(config);
    }
    return this.connection;
  }

  async findById(scheduleId: number): Promise<Schedule | null> {
    const conn = await this.getConnection();
    const [rows] = await conn.execute<RowDataPacket[]>(
      'SELECT * FROM schedules WHERE schedule_id = ?',
      [scheduleId]
    );

    if (rows.length === 0) {
      return null;
    }

    const row = rows[0];
    return new Schedule(
      row.schedule_id,
      row.center_id,
      row.specialty_id,
      row.medic_id,
      row.date, 
      row.is_available
    );
  }

  async saveAppointment(appointment: any): Promise<void> {
    const conn = await this.getConnection();
    
    await conn.execute(
      `INSERT INTO appointments (
        appointment_id, insured_id, schedule_id, status, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        appointment.appointmentId,
        appointment.insuredId,
        appointment.scheduleId,
        appointment.status,
        appointment.createdAt,
        new Date()
      ]
    );

    // Update schedule availability
    await conn.execute(
      'UPDATE schedules SET is_available = 0 WHERE schedule_id = ?',
      [appointment.scheduleId]
    );
  }

  async close(): Promise<void> {
    if (this.connection) {
      await this.connection.end();
      this.connection = null;
    }
  }
}
