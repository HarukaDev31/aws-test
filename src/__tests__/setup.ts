/**
 * Configuración global para las pruebas unitarias
 * 
 * Este archivo se ejecuta antes de cada prueba y configura
 * el entorno necesario para las pruebas
 */

// Configurar variables de entorno para pruebas
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'error'; // Reducir logs durante pruebas
process.env.AWS_REGION = 'us-east-1';

// Mock de AWS SDK para pruebas
jest.mock('@aws-sdk/client-dynamodb');
jest.mock('@aws-sdk/client-sns');
jest.mock('@aws-sdk/client-sqs');
jest.mock('@aws-sdk/client-eventbridge');
jest.mock('@aws-sdk/lib-dynamodb');

// Mock de MySQL para pruebas
jest.mock('mysql2/promise');

// Configurar timeouts globales
jest.setTimeout(10000);

// Limpiar mocks después de cada prueba
afterEach(() => {
  jest.clearAllMocks();
});

// Configurar console para suprimir logs durante pruebas
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
