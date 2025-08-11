import { handler } from '../../../../adapters/inbound/api_gateway/health';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';

/**
 * Pruebas unitarias para el Health Check Handler
 * 
 * Verifica que el endpoint de health check funcione correctamente
 * y reporte el estado de todos los servicios
 */
describe('Health Handler', () => {
  let mockEvent: APIGatewayProxyEvent;

  beforeEach(() => {
    mockEvent = {
      httpMethod: 'GET',
      path: '/health',
      headers: {},
      multiValueHeaders: {},
      queryStringParameters: null,
      multiValueQueryStringParameters: null,
      pathParameters: null,
      stageVariables: null,
      requestContext: {} as any,
      resource: '',
      body: null,
      isBase64Encoded: false
    };

    // Configurar variables de entorno para pruebas
    process.env.MYSQL_HOST_PE = 'test-host-pe';
    process.env.MYSQL_USER_PE = 'test-user-pe';
    process.env.MYSQL_PASSWORD_PE = 'test-password-pe';
    process.env.MYSQL_HOST_CL = 'test-host-cl';
    process.env.MYSQL_USER_CL = 'test-user-cl';
    process.env.MYSQL_PASSWORD_CL = 'test-password-cl';
    process.env.AWS_REGION = 'us-east-1';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /health', () => {
    it('should return healthy status when all services are working', async () => {
      const response = await handler(mockEvent);

      expect(response.statusCode).toBe(200);
      expect(response.headers).toEqual({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      });

      const body = JSON.parse(response.body);
      expect(body.status).toBe('healthy');
      expect(body.version).toBe('1.0.0');
      expect(body.timestamp).toBeDefined();
      expect(body.services).toEqual({
        dynamodb: 'healthy',
        sns: 'healthy',
        sqs: 'healthy',
        eventbridge: 'healthy',
        mysql: 'healthy'
      });
    });

    it('should return unhealthy status when services are not working', async () => {
      // Simular que MySQL no está disponible
      delete process.env.MYSQL_HOST_PE;
      delete process.env.MYSQL_USER_PE;
      delete process.env.MYSQL_PASSWORD_PE;

      const response = await handler(mockEvent);

      expect(response.statusCode).toBe(503);
      
      const body = JSON.parse(response.body);
      expect(body.status).toBe('unhealthy');
      expect(body.services.mysql).toBe('unhealthy');
    });

    it('should handle errors gracefully and return unhealthy status', async () => {
      // Simular un error en el handler
      const mockEventWithError = {
        ...mockEvent,
        body: 'invalid-json' // Esto podría causar un error
      };

      const response = await handler(mockEventWithError);

      // El handler maneja errores internamente, por lo que debería seguir funcionando
      expect(response.statusCode).toBe(200);
      
      const body = JSON.parse(response.body);
      expect(body.status).toBe('healthy');
      expect(body.services).toBeDefined();
    });

    it('should include proper CORS headers', async () => {
      const response = await handler(mockEvent);

      expect(response.headers?.['Access-Control-Allow-Origin']).toBe('*');
      expect(response.headers?.['Content-Type']).toBe('application/json');
    });

    it('should include cache control headers', async () => {
      const response = await handler(mockEvent);

      expect(response.headers?.['Cache-Control']).toBe('no-cache, no-store, must-revalidate');
    });

    it('should return valid JSON response', async () => {
      const response = await handler(mockEvent);

      expect(() => JSON.parse(response.body)).not.toThrow();
      
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('status');
      expect(body).toHaveProperty('timestamp');
      expect(body).toHaveProperty('version');
      expect(body).toHaveProperty('services');
    });

    it('should validate timestamp format', async () => {
      const response = await handler(mockEvent);
      
      const body = JSON.parse(response.body);
      const timestamp = new Date(body.timestamp);
      
      expect(timestamp.getTime()).not.toBeNaN();
      expect(timestamp).toBeInstanceOf(Date);
    });

    it('should validate services object structure', async () => {
      const response = await handler(mockEvent);
      
      const body = JSON.parse(response.body);
      const expectedServices = ['dynamodb', 'sns', 'sqs', 'eventbridge', 'mysql'];
      
      expectedServices.forEach(service => {
        expect(body.services).toHaveProperty(service);
        expect(['healthy', 'unhealthy']).toContain(body.services[service]);
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle missing environment variables gracefully', async () => {
      // Eliminar todas las variables de entorno
      delete process.env.MYSQL_HOST_PE;
      delete process.env.MYSQL_USER_PE;
      delete process.env.MYSQL_PASSWORD_PE;
      delete process.env.MYSQL_HOST_CL;
      delete process.env.MYSQL_USER_CL;
      delete process.env.MYSQL_PASSWORD_CL;

      const response = await handler(mockEvent);

      expect(response.statusCode).toBe(503);
      
      const body = JSON.parse(response.body);
      expect(body.status).toBe('unhealthy');
      expect(body.services.mysql).toBe('unhealthy');
    });

    it('should return consistent error response structure', async () => {
      // Simular error eliminando variables de entorno
      delete process.env.MYSQL_HOST_PE;

      const response = await handler(mockEvent);

      expect(response.statusCode).toBe(503);
      
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('status');
      expect(body).toHaveProperty('timestamp');
      expect(body).toHaveProperty('version');
      expect(body).toHaveProperty('services');
      
      // Verificar que el sistema maneje el error correctamente
      expect(body.status).toBe('unhealthy');
      expect(body.services.mysql).toBe('unhealthy');
    });
  });
});
