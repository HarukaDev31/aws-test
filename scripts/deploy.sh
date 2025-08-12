#!/bin/bash

# Script de deployment usando Serverless Framework
# Uso: ./deploy.sh <stage>

STAGE=$1

# Validar parámetros
if [ -z "$STAGE" ]; then
    echo "❌ Error: Debes especificar un stage"
    echo "Uso: ./deploy.sh <stage>"
    echo "Stages disponibles: dev, qa, prod"
    echo ""
    echo "Ejemplos:"
    echo "  ./deploy.sh dev"
    echo "  ./deploy.sh qa"
    echo "  ./deploy.sh prod"
    exit 1
fi

# Validar stage
if [[ ! "$STAGE" =~ ^(dev|qa|prod)$ ]]; then
    echo "❌ Error: Stage inválido '$STAGE'"
    echo "Stages válidos: dev, qa, prod"
    exit 1
fi

echo "🚀 Iniciando deployment a $STAGE..."

# Variables de entorno específicas por stage
export STAGE=$STAGE
export NODE_ENV=$STAGE

# Verificar que existe el archivo .env correspondiente
ENV_FILE=".env.$STAGE"
if [ ! -f "$ENV_FILE" ]; then
    echo "⚠️  Advertencia: No se encontró el archivo $ENV_FILE"
    echo "Se usará la configuración por defecto"
else
    echo "✅ Usando archivo de configuración: $ENV_FILE"
fi

# Ejecutar deployment con Serverless
echo "🔧 Ejecutando: sls deploy --stage $STAGE"
sls deploy --stage $STAGE --verbose

if [ $? -eq 0 ]; then
    echo "✅ Deployment a $STAGE completado exitosamente!"
    
    # Mostrar información del deployment
    echo "📊 Información del deployment:"
    sls info --stage $STAGE
    
else
    echo "❌ Error en el deployment a $STAGE"
    exit 1
fi

echo "🎉 Proceso completado!"
