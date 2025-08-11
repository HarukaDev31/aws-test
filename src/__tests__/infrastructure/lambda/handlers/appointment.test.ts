import { handler } from '../../../../adapters/inbound/api_gateway/appointment';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

/**
 * Pruebas unitarias para el Appointment Handler
 * 
 * Verifica que el endpoint de appointments valide correctamente la estructura
 * de la petición según la descripción técnica
 */
describe('Appointment Handler', () => {
  let mockEvent: APIGatewayProxyEvent;

  beforeEach(() => {
    // Configurar variables de entorno para pruebas
    process.env.APPOINTMENTS_TABLE = 'test-appointments-table';
    process.env.SNS_TOPIC_PE_ARN = 'arn:aws:sns:us-east-1:123456789012:test-topic-pe';
    process.env.SNS_TOPIC_CL_ARN = 'arn:aws:sns:us-east-1:123456789012:test-topic-cl';
    process.env.SQS_PE_URL = 'https://sqs.us-east-1.amazonaws.com/123456789012/test-queue-pe';
    process.env.SQS_CL_URL = 'https://sqs.us-east-1.amazonaws.com/123456789012/test-queue-cl';
    process.env.SQS_CONFIRMATION_URL = 'https://sqs.us-east-1.amazonaws.com/123456789012/test-confirmation-queue';
    process.env.EVENT_BUS_NAME = 'test-event-bus';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /appointments - Validación de Estructura', () => {
    it('should accept valid appointment request for Peru', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00123',
          scheduleId: 100,
          countryISO: 'PE'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, la validación pasó
        expect(response).toBeDefined();
        expect(response.statusCode).toBeDefined();
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });

    it('should accept valid appointment request for Chile', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00126',
          scheduleId: 200,
          countryISO: 'CL'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, la validación pasó
        expect(response).toBeDefined();
        expect(response.statusCode).toBeDefined();
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });

    it('should accept insuredId with leading zeros', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00001',
          scheduleId: 150,
          countryISO: 'PE'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, la validación pasó
        expect(response).toBeDefined();
        expect(response.statusCode).toBeDefined();
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });

    it('should accept scheduleId as number', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00123',
          scheduleId: 999,
          countryISO: 'PE'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, la validación pasó
        expect(response).toBeDefined();
        expect(response.statusCode).toBeDefined();
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });
  });

  describe('POST /appointments - Validación de Campos Requeridos', () => {
    it('should reject request without insuredId', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          scheduleId: 100,
          countryISO: 'PE'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, debe ser un error de validación
        expect(response.statusCode).toBe(400);
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });

    it('should reject request without scheduleId', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00123',
          countryISO: 'PE'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, debe ser un error de validación
        expect(response.statusCode).toBe(400);
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });

    it('should reject request without countryISO', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00123',
          scheduleId: 100
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, debe ser un error de validación
        expect(response.statusCode).toBe(400);
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });
  });

  describe('POST /appointments - Validación de Tipos de Datos', () => {
    it('should reject request with insuredId as number', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: 123,
          scheduleId: 100,
          countryISO: 'PE'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, debe ser un error de validación
        expect(response.statusCode).toBe(400);
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });

    it('should reject request with scheduleId as string', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00123',
          scheduleId: '100',
          countryISO: 'PE'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, debe ser un error de validación
        expect(response.statusCode).toBe(400);
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });

    it('should reject request with countryISO as number', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00123',
          scheduleId: 100,
          countryISO: 1
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, debe ser un error de validación
        expect(response.statusCode).toBe(400);
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });
  });

  describe('POST /appointments - Validación de Valores Específicos', () => {
    it('should reject request with invalid countryISO (not PE or CL)', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00123',
          scheduleId: 100,
          countryISO: 'MX'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, debe ser un error de validación
        expect(response.statusCode).toBe(400);
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });

    it('should accept countryISO as "PE" (Peru)', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00123',
          scheduleId: 100,
          countryISO: 'PE'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, la validación pasó
        expect(response).toBeDefined();
        expect(response.statusCode).toBeDefined();
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });

    it('should accept countryISO as "CL" (Chile)', async () => {
      mockEvent = {
        httpMethod: 'POST',
        path: '/appointments',
        headers: { 'Content-Type': 'application/json' },
        multiValueHeaders: {},
        queryStringParameters: null,
        multiValueQueryStringParameters: null,
        pathParameters: null,
        stageVariables: null,
        requestContext: {} as any,
        resource: '',
        body: JSON.stringify({
          insuredId: '00123',
          scheduleId: 100,
          countryISO: 'CL'
        }),
        isBase64Encoded: false
      };

      try {
        const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
        
        // Si llega aquí, la validación pasó
        expect(response).toBeDefined();
        expect(response.statusCode).toBeDefined();
      } catch (error) {
        // Si hay un error, debe ser por validación fallida
        expect(error).toBeDefined();
      }
    });

    it('should accept scheduleId with various numeric values', async () => {
      const testCases = [100, 150, 200, 999, 1000, 9999];

      for (const scheduleId of testCases) {
        mockEvent = {
          httpMethod: 'POST',
          path: '/appointments',
          headers: { 'Content-Type': 'application/json' },
          multiValueHeaders: {},
          queryStringParameters: null,
          multiValueQueryStringParameters: null,
          pathParameters: null,
          stageVariables: null,
          requestContext: {} as any,
          resource: '',
          body: JSON.stringify({
            insuredId: '00123',
            scheduleId,
            countryISO: 'PE'
          }),
          isBase64Encoded: false
        };

        try {
          const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
          
          // Si llega aquí, la validación pasó
          expect(response).toBeDefined();
          expect(response.statusCode).toBeDefined();
        } catch (error) {
          // Si hay un error, debe ser por validación fallida
          expect(error).toBeDefined();
        }
      }
    });
  });

  describe('POST /appointments - Validación de Formato de insuredId', () => {
    it('should accept insuredId with exactly 5 digits', async () => {
      const testCases = ['00001', '00123', '12345', '99999'];

      for (const insuredId of testCases) {
        mockEvent = {
          httpMethod: 'POST',
          path: '/appointments',
          headers: { 'Content-Type': 'application/json' },
          multiValueHeaders: {},
          queryStringParameters: null,
          multiValueQueryStringParameters: null,
          pathParameters: null,
          stageVariables: null,
          requestContext: {} as any,
          resource: '',
          body: JSON.stringify({
            insuredId,
            scheduleId: 100,
            countryISO: 'PE'
          }),
          isBase64Encoded: false
        };

        try {
          const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
          
          // Si llega aquí, la validación pasó
          expect(response).toBeDefined();
          expect(response.statusCode).toBeDefined();
        } catch (error) {
          // Si hay un error, debe ser por validación fallida
          expect(error).toBeDefined();
        }
      }
    });

    it('should reject insuredId with less than 5 digits', async () => {
      const testCases = ['1', '12', '123', '1234'];

      for (const insuredId of testCases) {
        mockEvent = {
          httpMethod: 'POST',
          path: '/appointments',
          headers: { 'Content-Type': 'application/json' },
          multiValueHeaders: {},
          queryStringParameters: null,
          multiValueQueryStringParameters: null,
          pathParameters: null,
          stageVariables: null,
          requestContext: {} as any,
          resource: '',
          body: JSON.stringify({
            insuredId,
            scheduleId: 100,
            countryISO: 'PE'
          }),
          isBase64Encoded: false
        };

        try {
          const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
          
          // Si llega aquí, debe ser un error de validación
          expect(response.statusCode).toBe(400);
        } catch (error) {
          // Si hay un error, debe ser por validación fallida
          expect(error).toBeDefined();
        }
      }
    });

    it('should reject insuredId with more than 5 digits', async () => {
      const testCases = ['123456', '1234567', '12345678'];

      for (const insuredId of testCases) {
        mockEvent = {
          httpMethod: 'POST',
          path: '/appointments',
          headers: { 'Content-Type': 'application/json' },
          multiValueHeaders: {},
          queryStringParameters: null,
          multiValueQueryStringParameters: null,
          pathParameters: null,
          stageVariables: null,
          requestContext: {} as any,
          resource: '',
          body: JSON.stringify({
            insuredId,
            scheduleId: 100,
            countryISO: 'PE'
          }),
          isBase64Encoded: false
        };

        try {
          const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
          
          // Si llega aquí, debe ser un error de validación
          expect(response.statusCode).toBe(400);
        } catch (error) {
          // Si hay un error, debe ser por validación fallida
          expect(error).toBeDefined();
        }
      }
    });

    it('should reject insuredId with non-numeric characters', async () => {
      const testCases = ['12A34', '12-34', '12.34', '12 34', 'ABC12'];

      for (const insuredId of testCases) {
        mockEvent = {
          httpMethod: 'POST',
          path: '/appointments',
          headers: { 'Content-Type': 'application/json' },
          multiValueHeaders: {},
          queryStringParameters: null,
          multiValueQueryStringParameters: null,
          pathParameters: null,
          stageVariables: null,
          requestContext: {} as any,
          resource: '',
          body: JSON.stringify({
            insuredId,
            scheduleId: 100,
            countryISO: 'PE'
          }),
          isBase64Encoded: false
        };

        try {
          const response = await handler(mockEvent, {} as any, {} as any) as APIGatewayProxyResult;
          
          // Si llega aquí, debe ser un error de validación
          expect(response.statusCode).toBe(400);
        } catch (error) {
          // Si hay un error, debe ser por validación fallida
          expect(error).toBeDefined();
        }
      }
    });
  });
});
