// src/adapters/inbound/api_gateway/appointment.ts
import { APIGatewayProxyHandler, SQSHandler } from 'aws-lambda';
import { CreateAppointmentUseCase } from '../../../application/use_cases/create-appointment.use-case';
import { GetAppointmentsByInsuredUseCase } from '../../../application/use_cases/get-appointments-by-insured.use-case';
import { ConfirmAppointmentUseCase } from '../../../application/use_cases/confirm-appointment.use-case';
import { DynamoDBAppointmentRepository } from '../../../infrastructure/db/dynamodb/dynamodb-appointment.repository';
import { AWSNotificationService } from '../../../infrastructure/messaging/aws-notification.service';
// Los siguientes imports pueden causar errores si el archivo no existe o está mal referenciado.
// Asegúrate de que '../../../application/dto/appointment.dto' existe y exporta correctamente los DTOs.
import { CreateAppointmentDto, AppointmentResponseDto } from '../../../application/dto/appointment.dto';
import { AppointmentRequest } from '../../../domain/models/appointment-request.vo';
import { AppointmentConfirmation } from '../../../domain/models/appointment-confirmation.vo';
import { AppointmentStatus } from '../../../domain/models/appointment.entity';
import { validateOrReject } from 'class-validator';
import { plainToClass } from 'class-transformer';
import { Logger } from '../../../infrastructure/logging/logger';
import { HttpResponse } from '../../../shared/utils/http-response';

const logger = new Logger('AppointmentHandler');
const appointmentRepository = new DynamoDBAppointmentRepository();
const notificationService = new AWSNotificationService();

// POST /appointments
export const createAppointment: APIGatewayProxyHandler = async (event) => {
  try {
    // Parse and validate request body
    if (!event.body) {
      return HttpResponse.badRequest('Request body is required');
    }

    const body = JSON.parse(event.body);
    const dto = plainToClass(CreateAppointmentDto, body);

    try {
      await validateOrReject(dto);
    } catch (validationErrors) {
      return HttpResponse.badRequest('Validation failed', validationErrors);
    }

    // Create appointment request value object
    const request = new AppointmentRequest(
      dto.insuredId,
      dto.scheduleId,
      dto.countryISO
    );

    // Execute use case
    const createAppointmentUseCase = new CreateAppointmentUseCase(
      appointmentRepository,
      notificationService
    );

    const appointment = await createAppointmentUseCase.execute(request);

    logger.info('Appointment created successfully', {
      appointmentId: appointment.appointmentId,
      insuredId: appointment.insuredId,
    });

    // Return response
    return HttpResponse.success(
      {
        message: 'El agendamiento está en proceso',
        appointment: new AppointmentResponseDto(appointment),
      },
      201
    );
  } catch (error) {
    logger.error('Failed to create appointment', error as Error);
    return HttpResponse.serverError('Failed to process appointment request');
  }
};

// GET /appointments/insured/{insuredId}
export const getAppointmentsByInsured: APIGatewayProxyHandler = async (event) => {
  try {
    const insuredId = event.pathParameters?.insuredId;

    if (!insuredId) {
      return HttpResponse.badRequest('InsuredId is required');
    }

    const getAppointmentsUseCase = new GetAppointmentsByInsuredUseCase(
      appointmentRepository,
      logger
    );

    const appointments = await getAppointmentsUseCase.execute(insuredId);

    logger.info('Citas recuperadas para el asegurado', {
      insuredId,
      count: appointments.length,
    });

    return HttpResponse.success({
      insuredId,
      appointments: appointments.map(apt => new AppointmentResponseDto(apt)),
    });
  } catch (error) {
    logger.error('Failed to get appointments', error as Error);

    if ((error as Error).message.includes('Invalid insuredId')) {
      return HttpResponse.badRequest((error as Error).message);
    }

    return HttpResponse.serverError('Failed to retrieve appointments');
  }
};

// SQS Handler for confirmation messages
export const processConfirmation: SQSHandler = async (event) => {
  const confirmAppointmentUseCase = new ConfirmAppointmentUseCase(
    appointmentRepository,
    notificationService,
    logger
  );

  for (const record of event.Records) {
    try {
      const body = JSON.parse(record.body);

      // Handle EventBridge message structure
      const detail = body.detail ? JSON.parse(body.detail) : body;

      const confirmation = new AppointmentConfirmation(
        detail.appointmentId,
        detail.insuredId,
        detail.scheduleId,
        AppointmentStatus.COMPLETED,
        new Date(detail.confirmedAt)
      );

      await confirmAppointmentUseCase.execute(confirmation.appointmentId);

      logger.info('Appointment confirmed successfully', {
        appointmentId: confirmation.appointmentId,
      });
    } catch (error) {
      logger.error('Failed to process confirmation', error as Error, {
        messageId: record.messageId,
      });
      throw error; // This will return the message to the queue for retry
    }
  }
};

// Exportación separada de los handlers para evitar problemas de tipos
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

// Handler para API Gateway
export const apiHandler: APIGatewayProxyHandler = async (
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> => {
  const httpMethod = event.httpMethod;
  const path = event.path;

  // Debug logging
  console.log('🔍 DEBUG - Event received:', {
    httpMethod,
    path,
    eventKeys: Object.keys(event)
  });

  if (httpMethod === 'POST' && path === '/appointments') {
    console.log('✅ POST /appointments route matched');
    const resultado = await createAppointment(event, {} as any, {} as any);
    if (!resultado) {
      return HttpResponse.serverError('Error al crear la cita');
    }
    return resultado;
  }

  if (httpMethod === 'GET' && path.startsWith('/appointments/insured/')) {
    console.log('✅ GET /appointments/insured route matched');
    const resultado = await getAppointmentsByInsured(event, {} as any, {} as any);
    if (!resultado) {
      return HttpResponse.serverError('Error al obtener las citas');
    }
    return resultado;
  }

  console.log('❌ No route matched, returning 404');
  return HttpResponse.notFound('Endpoint no encontrado');
};

// Handler para SQS
export const sqsHandler: SQSHandler = async (event) => {
  return processConfirmation(event, {} as any, {} as any);
};

// Handler combinado para exportar como único entrypoint
export const handler = async (event: any, context: any, callback: any) => {
  // Si es un evento de SQS
  if (event.Records && event.Records[0]?.eventSource === 'aws:sqs') {
    return sqsHandler(event, context, callback);
  }
  // Si es un evento de API Gateway
  return apiHandler(event, context, callback);
};
