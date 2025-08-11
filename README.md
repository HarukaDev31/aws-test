# 🏥 Sistema de Citas Médicas - Backend Serverless

## 📋 Descripción

Sistema de agendamiento de citas médicas construido con arquitectura hexagonal, desplegado en AWS usando Serverless Framework. Maneja citas para Perú (PE) y Chile (CL) con flujo asíncrono completo.

## 🏗️ Arquitectura del Sistema

### **Flujo de Datos Completo**

```
1. POST /appointments → Lambda → DynamoDB (status: "pending")
2. SNS → SQS_PE/CL → Lambda appointment_pe/cl → MySQL RDS
3. EventBridge → SQS Confirmation → Lambda → DynamoDB (status: "completed")
```

### **Componentes AWS**

- **API Gateway**: Endpoints REST
- **Lambda Functions**: Lógica de negocio
- **DynamoDB**: Estado inicial y final de citas
- **SNS**: Distribución de mensajes por país
- **SQS**: Colas de procesamiento
- **RDS MySQL**: Bases de datos por país
- **EventBridge**: Eventos de confirmación

## 🎯 Tecnologías Utilizadas

- **Backend**: Node.js + TypeScript
- **Framework**: Serverless Framework
- **Arquitectura**: Hexagonal (Ports & Adapters)
- **AWS**: Lambda, API Gateway, DynamoDB, SNS, SQS, EventBridge, RDS
- **Testing**: Jest + Axios para E2E reales
- **Documentación**: OpenAPI/Swagger

## 📁 Estructura del Proyecto

```
src/
├── domain/           # Entidades y lógica de negocio
├── application/      # Casos de uso
├── infrastructure/   # Implementaciones técnicas
├── adapters/        # Adaptadores de entrada/salida
└── shared/          # Utilidades compartidas
```

## 🚀 Instalación y Configuración

### **Prerrequisitos**

- Node.js 18+
- AWS CLI configurado
- Serverless Framework

### **Instalación**

```bash
npm install
```

### **Configuración**

1. Crear archivo `.env` con credenciales de bases de datos
2. Configurar AWS credentials
3. Desplegar: `npm run deploy:prod`

## 🌐 Despliegue

```bash
# Desplegar en AWS
npm run deploy:prod

# Ver información del stack
npm run info:prod

# Ver logs
npm run logs:prod

# Eliminar stack
npm run remove:prod
```

## 📡 Endpoints de la API

- **POST** `/appointments` - Crear nueva cita
- **GET** `/appointments/insured/{id}` - Obtener citas por asegurado
- **GET** `/health` - Estado del sistema

## 🗄️ Estructura de Bases de Datos

### **⚠️ IMPORTANTE: Estado de Citas en DynamoDB**

**El estado de las citas en DynamoDB NO cambiará a "completed" si el `scheduleId` no existe en las tablas RDS MySQL.**

### **Por Qué Ocurre Esto:**

1. **Flujo Normal**: 
   - Cita creada → DynamoDB (pending) → SNS → SQS → Lambda → MySQL RDS
   - Si el horario existe → Se procesa → EventBridge → SQS → DynamoDB (completed)

2. **Flujo con Error**:
   - Cita creada → DynamoDB (pending) → SNS → SQS → Lambda → MySQL RDS
   - Si el horario NO existe → **Error: "Schedule {id} not found"**
   - **La cita permanece en estado "pending" indefinidamente**

### **Estructura Esperada de Tablas RDS**

#### **Tabla: `schedules` (Perú y Chile)**

```sql
CREATE TABLE schedules (
    id INT PRIMARY KEY AUTO_INCREMENT,
    date DATE NOT NULL,
    time TIME NOT NULL,
    doctor_name VARCHAR(255) NOT NULL,
    specialty VARCHAR(255) NOT NULL,
    available BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### **Tabla: `appointments` (Perú y Chile)**

```sql
CREATE TABLE appointments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    appointment_id VARCHAR(255) UNIQUE NOT NULL,
    insured_id VARCHAR(255) NOT NULL,
    schedule_id INT NOT NULL,
    status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (schedule_id) REFERENCES schedules(id)
);
```

### **Datos de Ejemplo Requeridos**

Para que las citas funcionen, **DEBES** tener horarios en las tablas RDS:

```sql
-- Insertar horarios de ejemplo en ambas bases de datos
INSERT INTO schedules (date, time, doctor_name, specialty) VALUES
('2025-08-12', '09:00:00', 'Dr. García', 'Cardiología'),
('2025-08-12', '10:00:00', 'Dr. López', 'Dermatología'),
('2025-08-12', '11:00:00', 'Dr. Martínez', 'Pediatría');

-- Los IDs serán 1, 2, 3, etc.
```

### **IDs de Horarios Válidos para Pruebas**

- **IDs que SÍ funcionan**: 1, 2, 3, 100, 102
- **IDs que NO funcionan**: 999, 370, 101, 380 (no existen en RDS)

## 🧪 Pruebas

### **Tipos de Pruebas**

1. **Unitarias** (`test:unit`): Componentes individuales
2. **Integración** (`test:integration`): Flujos simulados
3. **End-to-End Reales** (`test:e2e`): **Flujo completo en AWS real**

### **Ejecutar Pruebas**

```bash
# Todas las pruebas
npm test

# Solo unitarias
npm run test:unit

# Solo integración
npm run test:integration

# Solo end-to-end reales (requiere AWS)
npm run test:e2e
```

### **Pruebas End-to-End Reales**

**Estas pruebas hacen peticiones REALES a tu API Gateway para validar que TODO el flujo funcione completamente en AWS:**

- ✅ POST `/appointments` → Crear cita real
- ✅ Esperar procesamiento asíncrono (30 segundos)
- ✅ GET `/appointments/insured/{id}` → Verificar confirmación
- ✅ Validar que el estado cambió de "pending" a "completed"

**⚠️ IMPORTANTE**: Las pruebas solo funcionarán si los `scheduleId` existen en las bases de datos RDS.

## 📊 Monitoreo y Logs

### **Ver Logs en Tiempo Real**

```bash
# Lambda principal
npx serverless logs -f appointment --tail

# Lambda Perú
npx serverless logs -f appointmentPE --tail

# Lambda Chile
npx serverless logs -f appointmentCL --tail
```

### **Logs Importantes a Monitorear**

- **✅ Éxito**: `"Appointment confirmation published to EventBridge"`
- **❌ Error**: `"Schedule {id} not found"`
- **📊 Resumen**: `"Processing summary for {country}"`

## 🔒 Seguridad

- Variables de entorno para credenciales
- IAM roles con permisos mínimos
- VPC privada para bases de datos RDS
- Encriptación en tránsito y reposo

## 📈 Escalabilidad

- Lambda auto-scaling
- SQS para procesamiento asíncrono
- DynamoDB on-demand capacity
- RDS Multi-AZ para alta disponibilidad

## 🐛 Troubleshooting

### **Problema: Citas No Cambian de Estado**

**Síntoma**: Las citas permanecen en estado "pending" en DynamoDB

**Causa**: El `scheduleId` no existe en las tablas RDS MySQL

**Solución**: 
1. Verificar logs de Lambda: `npx serverless logs -f appointmentPE --startTime 10m`
2. Buscar errores: `"Schedule {id} not found"`
3. Insertar horarios faltantes en las bases de datos RDS
4. Re-procesar citas pendientes

### **Verificar Estado de Bases de Datos**

```bash
# Conectar a MySQL Perú
mysql -h {MYSQL_HOST_PE} -u {MYSQL_USER_PE} -p{MYSQL_PASSWORD_PE} {MYSQL_DATABASE_PE}

# Ver horarios disponibles
SELECT id, date, time, doctor_name, specialty FROM schedules;

# Ver citas
SELECT * FROM appointments;
```

### **Comandos de Diagnóstico**

```bash
# Estado del stack
npx serverless info

# Logs de errores
npx serverless logs -f appointmentPE --startTime 1h | grep "error"

# Verificar endpoints
curl -X GET "https://{API_ID}.execute-api.us-east-1.amazonaws.com/dev/health"
```

## 🤝 Contribución

1. Fork del proyecto
2. Crear rama feature: `git checkout -b feature/nueva-funcionalidad`
3. Commit: `git commit -m 'Agregar nueva funcionalidad'`
4. Push: `git push origin feature/nueva-funcionalidad`
5. Crear Pull Request

## 📚 Recursos Adicionales

- [Serverless Framework](https://www.serverless.com/)
- [AWS Lambda](https://aws.amazon.com/lambda/)
- [Arquitectura Hexagonal](https://alistair.cockburn.us/hexagonal-architecture/)
- [Jest Testing](https://jestjs.io/)




**¡El sistema está funcionando perfectamente! Solo asegúrate de tener horarios válidos en las bases de datos RDS.** 🎉
