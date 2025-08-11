// src/adapters/inbound/api_gateway/appointment-cl.ts
import { SQSHandler } from 'aws-lambda';
import { ProcessAppointmentUseCase } from '../../../application/use_cases/process-appointment.use-case';
import { MySQLScheduleRepository } from '../../../infrastructure/db/mysql/mysql-schedule.repository';
import { DynamoDBAppointmentRepository } from '../../../infrastructure/db/dynamodb/dynamodb-appointment.repository';
import { AWSNotificationService } from '../../../infrastructure/messaging/aws-notification.service';
import { Appointment, CountryISO, AppointmentStatus } from '../../../domain/models/appointment.entity';
import { Logger } from '../../../infrastructure/logging/logger';

const logger = new Logger('AppointmentCLHandler');

export const handler: SQSHandler = async (event) => {
  const scheduleRepository = new MySQLScheduleRepository('CL');
  const appointmentRepository = new DynamoDBAppointmentRepository();
  const notificationService = new AWSNotificationService();
  const processAppointmentUseCase = new ProcessAppointmentUseCase(
    appointmentRepository,
    scheduleRepository,
    notificationService,
    logger
  );

  const results = [];

  for (const record of event.Records) {
    let message: any;
    try {
      message = JSON.parse(record.body);
      
      logger.info('Processing appointment for Chile', {
        appointmentId: message.appointmentId,
        insuredId: message.insuredId,
        messageId: record.messageId,
      });

      // Reconstruct appointment entity
      const appointment = new Appointment(
        message.appointmentId,
        message.insuredId,
        message.scheduleId,
        CountryISO.CL,
        AppointmentStatus.PENDING,
        new Date(message.createdAt),
        new Date()
      );

      await processAppointmentUseCase.execute(appointment.appointmentId, appointment.countryISO);

      logger.info('Appointment processed successfully for Chile', {
        appointmentId: appointment.appointmentId,
        messageId: record.messageId,
      });

      results.push({
        messageId: record.messageId,
        success: true,
        appointmentId: appointment.appointmentId,
      });
    } catch (error) {
      logger.error('Failed to process appointment for Chile', error as Error, {
        messageId: record.messageId,
        appointmentId: message?.appointmentId,
      });
      
      // Don't throw error to prevent message from being stuck
      results.push({
        messageId: record.messageId,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        appointmentId: message?.appointmentId || 'unknown',
      });
    }
  }

  // Close database connection
  await scheduleRepository.close();

  // Log summary
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  logger.info('Processing summary for Chile', {
    total: results.length,
    successful,
    failed,
    results,
  });

  // Return results for SQS to handle
  return {
    batchItemFailures: results
      .filter(r => !r.success)
      .map(r => ({ itemIdentifier: r.messageId }))
  };
};
