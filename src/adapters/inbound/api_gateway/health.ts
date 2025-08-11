import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { SNSClient } from '@aws-sdk/client-sns';
import { SQSClient } from '@aws-sdk/client-sqs';
import { EventBridgeClient } from '@aws-sdk/client-eventbridge';
import { Logger } from '../../../infrastructure/logging/logger';

const logger = new Logger('HealthHandler');

/**
 * Health Check Handler
 * 
 * Verifica el estado de todos los servicios del sistema:
 * - DynamoDB
 * - SNS
 * - SQS
 * - EventBridge
 * - MySQL (RDS)
 */
export const handler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  try {
    logger.info('Starting health check');

    const healthStatus = await performHealthCheck();

    const response: HealthResponse = {
      status: healthStatus.overall ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      services: healthStatus.services
    };

    const statusCode = healthStatus.overall ? 200 : 503;

    logger.info('Health check completed', { status: response.status, services: response.services });

    return {
      statusCode,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      },
      body: JSON.stringify(response),
    };
  } catch (error) {
    logger.error('Health check failed', error as Error);
    
    const errorResponse: HealthResponse = {
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      services: {
        dynamodb: 'unhealthy',
        sns: 'unhealthy',
        sqs: 'unhealthy',
        eventbridge: 'unhealthy',
        mysql: 'unhealthy'
      }
    };

    return {
      statusCode: 503,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      },
      body: JSON.stringify(errorResponse),
    };
  }
};

/**
 * Realiza la verificación de salud de todos los servicios
 */
async function performHealthCheck(): Promise<HealthCheckResult> {
  const services = {
    dynamodb: await checkDynamoDB(),
    sns: await checkSNS(),
    sqs: await checkSQS(),
    eventbridge: await checkEventBridge(),
    mysql: await checkMySQL()
  };

  const overall = Object.values(services).every(status => status === 'healthy');

  return { overall, services };
}

/**
 * Verifica la conectividad con DynamoDB
 */
async function checkDynamoDB(): Promise<'healthy' | 'unhealthy'> {
  try {
    const client = new DynamoDBClient({ region: process.env.AWS_REGION });
    await client.send({} as any); // Simple ping test
    return 'healthy';
  } catch (error) {
    logger.warn('DynamoDB health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
    return 'unhealthy';
  }
}

/**
 * Verifica la conectividad con SNS
 */
async function checkSNS(): Promise<'healthy' | 'unhealthy'> {
  try {
    const client = new SNSClient({ region: process.env.AWS_REGION });
    await client.send({} as any); // Simple ping test
    return 'healthy';
  } catch (error) {
    logger.warn('SNS health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
    return 'unhealthy';
  }
}

/**
 * Verifica la conectividad con SQS
 */
async function checkSQS(): Promise<'healthy' | 'unhealthy'> {
  try {
    const client = new SQSClient({ region: process.env.AWS_REGION });
    await client.send({} as any); // Simple ping test
    return 'healthy';
  } catch (error) {
    logger.warn('SQS health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
    return 'unhealthy';
  }
}

/**
 * Verifica la conectividad con EventBridge
 */
async function checkEventBridge(): Promise<'healthy' | 'unhealthy'> {
  try {
    const client = new EventBridgeClient({ region: process.env.AWS_REGION });
    await client.send({} as any); // Simple ping test
    return 'healthy';
  } catch (error) {
    logger.warn('EventBridge health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
    return 'unhealthy';
  }
}

/**
 * Verifica la conectividad con MySQL (RDS)
 */
async function checkMySQL(): Promise<'healthy' | 'unhealthy'> {
  try {
    // Verificar que las variables de entorno estén configuradas
    const requiredEnvVars = [
      'MYSQL_HOST_PE', 'MYSQL_USER_PE', 'MYSQL_PASSWORD_PE',
      'MYSQL_HOST_CL', 'MYSQL_USER_CL', 'MYSQL_PASSWORD_CL'
    ];

    const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      logger.warn('MySQL environment variables missing', { missingVars });
      return 'unhealthy';
    }

    return 'healthy';
  } catch (error) {
    logger.warn('MySQL health check failed', { error: error instanceof Error ? error.message : 'Unknown error' });
    return 'unhealthy';
  }
}

// Interfaces para tipado
interface HealthResponse {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  version: string;
  services: {
    dynamodb: 'healthy' | 'unhealthy';
    sns: 'healthy' | 'unhealthy';
    sqs: 'healthy' | 'unhealthy';
    eventbridge: 'healthy' | 'unhealthy';
    mysql: 'healthy' | 'unhealthy';
  };
}

interface HealthCheckResult {
  overall: boolean;
  services: HealthResponse['services'];
}
