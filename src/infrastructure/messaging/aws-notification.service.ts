// src/infrastructure/messaging/aws-notification.service.ts
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';
import { INotificationService } from '../../domain/services/notification.service';
import { Appointment } from '../../domain/models/appointment.entity';
import { Logger } from '../logging/logger';

export class AWSNotificationService implements INotificationService {
  private readonly snsClient: SNSClient;
  private readonly eventBridgeClient: EventBridgeClient;
  private readonly logger: Logger;

  constructor() {
    this.snsClient = new SNSClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });

    this.eventBridgeClient = new EventBridgeClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });

    this.logger = new Logger('AWSNotificationService');
  }

  async publishAppointmentRequest(appointment: Appointment): Promise<void> {
    const topicArn = appointment.countryISO === 'PE' 
      ? process.env.SNS_TOPIC_PE_ARN 
      : process.env.SNS_TOPIC_CL_ARN;

    const message = {
      appointmentId: appointment.appointmentId,
      insuredId: appointment.insuredId,
      scheduleId: appointment.scheduleId,
      countryISO: appointment.countryISO,
      createdAt: appointment.createdAt.toISOString(),
    };

    try {
      await this.snsClient.send(
        new PublishCommand({
          TopicArn: topicArn,
          Message: JSON.stringify(message),
          MessageAttributes: {
            country: {
              DataType: 'String',
              StringValue: appointment.countryISO,
            },
          },
        })
      );

      this.logger.info('Appointment request published to SNS', { 
        appointmentId: appointment.appointmentId,
        country: appointment.countryISO 
      });
    } catch (error) {
      this.logger.error('Failed to publish appointment request', error as Error);
      throw error;
    }
  }

  async publishAppointmentConfirmation(appointment: Appointment): Promise<void> {
    const eventDetail = {
      appointmentId: appointment.appointmentId,
      insuredId: appointment.insuredId,
      scheduleId: appointment.scheduleId,
      status: appointment.status,
      confirmedAt: new Date().toISOString(),
    };

    try {
      await this.eventBridgeClient.send(
        new PutEventsCommand({
          Entries: [
            {
              Source: 'appointment.service',
              DetailType: 'AppointmentConfirmed',
              Detail: JSON.stringify(eventDetail),
              EventBusName: process.env.EVENT_BUS_NAME,
            },
          ],
        })
      );

      this.logger.info('Appointment confirmation published to EventBridge', {
        appointmentId: appointment.appointmentId,
      });
    } catch (error) {
      this.logger.error('Failed to publish appointment confirmation', error as Error);
      throw error;
    }
  }
}
