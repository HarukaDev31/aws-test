#!/bin/bash

# Script para mostrar el estado de todos los stages
# Uso: ./status.sh

echo "📊 Estado de todos los stages del proyecto"
echo "=========================================="

# Verificar cada stage
for stage in dev qa prod; do
    echo ""
    echo "🔍 Verificando stage: $stage"
    echo "------------------------"
    
    # Verificar si el stage está desplegado
    if sls info --stage $stage > /dev/null 2>&1; then
        echo "✅ Stage $stage está desplegado"
        
        # Mostrar información básica
        echo "📋 Información del deployment:"
        sls info --stage $stage | head -20
        
    else
        echo "❌ Stage $stage NO está desplegado"
    fi
done

echo ""
echo "🎯 Resumen:"
echo "Para ver información detallada de un stage específico:"
echo "  sls info --stage dev"
echo "  sls info --stage qa"
echo "  sls info --stage prod"
