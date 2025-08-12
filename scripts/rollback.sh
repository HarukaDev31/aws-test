#!/bin/bash

# Script de rollback usando Serverless Framework
# Uso: ./rollback.sh <stage>

STAGE=$1

# Validar parámetros
if [ -z "$STAGE" ]; then
    echo "❌ Error: Debes especificar un stage"
    echo "Uso: ./rollback.sh <stage>"
    echo ""
    echo "Ejemplos:"
    echo "  ./rollback.sh dev"
    echo "  ./rollback.sh prod"
    exit 1
fi

# Validar stage
if [[ ! "$STAGE" =~ ^(dev|qa|prod)$ ]]; then
    echo "❌ Error: Stage inválido '$STAGE'"
    echo "Stages válidos: dev, qa, prod"
    exit 1
fi

echo "🔄 Iniciando rollback de $STAGE..."

echo "⚠️  ATENCIÓN: Para hacer rollback en Serverless, necesitarás:"
echo "   1. Revertir cambios en el código"
echo "   2. Hacer commit de la versión anterior"
echo "   3. Ejecutar: sls deploy --stage $STAGE"

echo ""
echo "🔧 Opciones de rollback:"
echo "   1. Revertir a commit anterior: git revert HEAD"
echo "   2. Resetear a commit anterior: git reset --hard HEAD~1"
echo "   3. Cambiar a branch anterior: git checkout <branch-anterior>"

echo ""
echo "📋 Estado actual del stage $STAGE:"
sls info --stage $STAGE

echo ""
echo "💡 Para hacer rollback completo:"
echo "   1. git revert HEAD"
echo "   2. ./deploy.sh $STAGE"
