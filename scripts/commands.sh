#!/bin/bash

# Comandos útiles para desarrollo y despliegue

# Instalar dependencias
echo "Installing dependencies..."
npm install

# Configurar ambiente local
echo "Setting up local environment..."
cp .env.example .env

# Iniciar DynamoDB local
echo "Starting DynamoDB local..."
sls dynamodb start --migrate &

# Ejecutar en modo desarrollo
echo "Starting development server..."
npm run dev

# Ejecutar pruebas con coverage
echo "Running tests with coverage..."
npm run test:coverage

# Desplegar a AWS (desarrollo)
echo "Deploying to AWS (dev)..."
npm run deploy

# Desplegar a AWS (producción)
echo "Deploying to AWS (production)..."
npm run deploy:prod

# Ver logs de Lambda
echo "Tailing Lambda logs..."
serverless logs -f appointment -t

# Invocar función localmente
echo "Invoking function locally..."
serverless invoke local -f appointment -p event.json

# Generar documentación API
echo "Generating API documentation..."
npx @redocly/openapi-cli bundle openapi.yml -o api-docs.html

# Limpiar recursos
echo "Cleaning up..."
rm -rf node_modules .serverless .dynamodb dist coverage

# Verificar estado de servicios AWS
echo "Checking AWS services status..."
aws health describe-events --region us-east-1

# Listar funciones Lambda
echo "Listing Lambda functions..."
aws lambda list-functions --region us-east-1

# Ver métricas de CloudWatch
echo "Checking CloudWatch metrics..."
aws cloudwatch list-metrics --namespace AWS/Lambda --region us-east-1
