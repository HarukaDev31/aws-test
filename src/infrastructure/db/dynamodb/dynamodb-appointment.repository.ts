// src/infrastructure/db/dynamodb/dynamodb-appointment.repository.ts
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, GetCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { IAppointmentRepository } from '../../../domain/repositories/appointment.repository';
import { Appointment, AppointmentStatus, CountryISO } from '../../../domain/models/appointment.entity';

export class DynamoDBAppointmentRepository implements IAppointmentRepository {
  private readonly docClient: DynamoDBDocumentClient;
  private readonly tableName: string;

  constructor() {
    const client = new DynamoDBClient({
      region: process.env.AWS_REGION || 'us-east-1',
      ...(process.env.IS_OFFLINE && {
        endpoint: 'http://localhost:8000',
      }),
    });
    
    this.docClient = DynamoDBDocumentClient.from(client);
    this.tableName = process.env.APPOINTMENTS_TABLE!;
  }

  async save(appointment: Appointment): Promise<void> {
    const item = this.toDynamoDBItem(appointment);
    
    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: item,
      })
    );
  }

  async findById(appointmentId: string): Promise<Appointment | null> {
    const result = await this.docClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { appointmentId },
      })
    );

    if (!result.Item) {
      return null;
    }

    return this.toDomainEntity(result.Item);
  }

  async findByInsuredId(insuredId: string): Promise<Appointment[]> {
    const result = await this.docClient.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'insuredId-createdAt-index',
        KeyConditionExpression: 'insuredId = :insuredId',
        ExpressionAttributeValues: {
          ':insuredId': insuredId,
        },
        ScanIndexForward: false, // Sort by createdAt DESC
      })
    );

    return (result.Items || []).map(item => this.toDomainEntity(item));
  }

  async update(appointment: Appointment): Promise<void> {
    await this.docClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { appointmentId: appointment.appointmentId },
        UpdateExpression: 'SET #status = :status, updatedAt = :updatedAt',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':status': appointment.status,
          ':updatedAt': appointment.updatedAt.toISOString(),
        },
      })
    );
  }

  private toDynamoDBItem(appointment: Appointment): Record<string, any> {
    return {
      appointmentId: appointment.appointmentId,
      insuredId: appointment.insuredId,
      scheduleId: appointment.scheduleId,
      countryISO: appointment.countryISO,
      status: appointment.status,
      createdAt: appointment.createdAt.toISOString(),
      updatedAt: appointment.updatedAt.toISOString(),
      ...(appointment.centerId && { centerId: appointment.centerId }),
      ...(appointment.specialtyId && { specialtyId: appointment.specialtyId }),
      ...(appointment.medicId && { medicId: appointment.medicId }),
      ...(appointment.appointmentDate && { appointmentDate: appointment.appointmentDate.toISOString() }),
      ...(appointment.errorMessage && { errorMessage: appointment.errorMessage }),
    };
  }

  private toDomainEntity(item: Record<string, any>): Appointment {
    return new Appointment(
      item.appointmentId,
      item.insuredId,
      item.scheduleId,
      item.countryISO as CountryISO,
      item.status as AppointmentStatus,
      new Date(item.createdAt),
      new Date(item.updatedAt),
      item.centerId,
      item.specialtyId,
      item.medicId,
      item.appointmentDate ? new Date(item.appointmentDate) : undefined,
      item.errorMessage
    );
  }
}
