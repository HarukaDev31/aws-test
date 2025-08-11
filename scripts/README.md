# Scripts de Base de Datos y Comandos

Este directorio contiene scripts útiles para el desarrollo, despliegue y mantenimiento de la aplicación de citas médicas.

## Estructura de Directorios

```
scripts/
├── database/
│   ├── create-tables-peru.sql      # Script para crear tablas de Perú
│   ├── create-tables-chile.sql     # Script para crear tablas de Chile
│   └── migration.sql               # Script de migración para cambios futuros
├── commands.sh                     # Comandos útiles para desarrollo
├── test-api.sh                     # Script para probar endpoints de la API
└── README.md                       # Este archivo
```

## Scripts de Base de Datos

### 1. create-tables-peru.sql
Script para crear la base de datos y tablas para Perú:
- Base de datos: `appointments_pe`
- Tablas: medical_centers, specialties, medics, schedules, appointments, insured
- Incluye datos de ejemplo para especialidades y centros médicos

**Uso:**
```bash
mysql -u username -p < scripts/database/create-tables-peru.sql
```

### 2. create-tables-chile.sql
Script para crear la base de datos y tablas para Chile:
- Base de datos: `appointments_cl`
- Estructura similar a Perú con adaptaciones para Chile
- Incluye datos de ejemplo específicos de Chile

**Uso:**
```bash
mysql -u username -p < scripts/database/create-tables-chile.sql
```

### 3. migration.sql
Script de migración para cambios futuros en la base de datos:
- Agregar campos para telemedicina
- Agregar índices para mejorar performance
- Agregar campos para prioridad, tipo de consulta, costo, etc.

**Uso:**
```bash
mysql -u username -p appointments_pe < scripts/database/migration.sql
mysql -u username -p appointments_cl < scripts/database/migration.sql
```

## Scripts de Comandos

### 1. commands.sh
Script con comandos útiles para desarrollo y despliegue:
- Instalación de dependencias
- Configuración del ambiente local
- Inicio de DynamoDB local
- Despliegue a AWS
- Verificación de servicios AWS

**Uso:**
```bash
# En Linux/Mac
./scripts/commands.sh

# En Windows (Git Bash)
bash scripts/commands.sh

# En PowerShell
bash scripts/commands.sh
```

### 2. test-api.sh
Script para probar los endpoints de la API:
- Crear citas para diferentes países
- Obtener citas por asegurado
- Probar validaciones y manejo de errores
- Probar rate limiting
- Probar diferentes tipos de datos

**Uso:**
```bash
# Primero actualizar la URL de la API en el script
# Luego ejecutar:
bash scripts/test-api.sh
```

## Configuración Requerida

### Base de Datos MySQL
- MySQL 8.0 o superior
- Usuario con permisos para crear bases de datos y tablas
- Configurar variables de entorno para conexión

### AWS CLI
- AWS CLI configurado con credenciales válidas
- Permisos para Lambda, DynamoDB, SNS, EventBridge
- Región configurada (por defecto: us-east-1)

### Variables de Entorno
Crear archivo `.env` con:
```bash
# MySQL Perú
MYSQL_HOST_PE=localhost
MYSQL_DATABASE_PE=appointments_pe
MYSQL_USER_PE=username
MYSQL_PASSWORD_PE=password

# MySQL Chile
MYSQL_HOST_CL=localhost
MYSQL_DATABASE_CL=appointments_cl
MYSQL_USER_CL=username
MYSQL_PASSWORD_CL=password

# AWS
AWS_REGION=us-east-1
SNS_TOPIC_PE_ARN=arn:aws:sns:region:account:topic-name
SNS_TOPIC_CL_ARN=arn:aws:sns:region:account:topic-name
EVENT_BUS_NAME=default

# Logging
LOG_LEVEL=info
```

## Notas Importantes

1. **Backup**: Siempre hacer backup de la base de datos antes de ejecutar migraciones
2. **Testing**: Probar scripts en ambiente de desarrollo antes de producción
3. **Permisos**: Verificar que el usuario de MySQL tenga permisos suficientes
4. **AWS**: Asegurar que las credenciales de AWS tengan los permisos necesarios
5. **Datos**: Los datos de ejemplo son solo para desarrollo, no usar en producción

## Troubleshooting

### Error de Conexión MySQL
- Verificar que MySQL esté ejecutándose
- Verificar credenciales y permisos
- Verificar que el puerto esté abierto

### Error de AWS CLI
- Verificar configuración: `aws configure list`
- Verificar permisos de IAM
- Verificar región configurada

### Error de Permisos en Scripts
- En Windows, usar Git Bash o PowerShell
- En Linux/Mac, hacer scripts ejecutables: `chmod +x scripts/*.sh`
