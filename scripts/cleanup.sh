#!/bin/bash

# Script de limpieza y remoción de recursos
# Uso: ./cleanup.sh <stage>

STAGE=$1

if [ -z "$STAGE" ]; then
    echo "❌ Error: Debes especificar un stage"
    echo "Uso: ./cleanup.sh <stage>"
    echo "Stages disponibles: dev, qa, prod"
    exit 1
fi

# Validar stage
if [[ ! "$STAGE" =~ ^(dev|qa|prod)$ ]]; then
    echo "❌ Error: Stage inválido '$STAGE'"
    echo "Stages válidos: dev, qa, prod"
    exit 1
fi

echo "🗑️ Iniciando limpieza de recursos en $STAGE..."

# Confirmar antes de eliminar
echo "⚠️  ATENCIÓN: Esto eliminará TODOS los recursos del stage $STAGE"
read -p "¿Estás seguro? (escribe 'yes' para confirmar): " confirmation

if [ "$confirmation" != "yes" ]; then
    echo "❌ Operación cancelada"
    exit 0
fi

echo "🗑️  Eliminando recursos con Serverless..."
sls remove --stage $STAGE --verbose

if [ $? -eq 0 ]; then
    echo "✅ Limpieza completada exitosamente!"
else
    echo "❌ Error durante la limpieza"
    exit 1
fi

echo "🎉 Proceso de limpieza completado!"
