# 🏗️ Arquitectura del Sistema de Citas Médicas

## 📋 Tabla de Contenidos
- [Visión General](#visión-general)
- [Arquitectura Clean](#arquitectura-clean)
- [Flujo Completo](#flujo-completo)
- [Componentes del Sistema](#componentes-del-sistema)
- [Bases de Datos](#bases-de-datos)
- [Estados y Transiciones](#estados-y-transiciones)
- [Ejemplos de Uso](#ejemplos-de-uso)

## 🎯 Visión General

El sistema de citas médicas es una aplicación serverless que implementa Clean Architecture para gestionar citas médicas en múltiples países (PE/CL) usando una arquitectura event-driven con múltiples bases de datos.

### Características Principales
- ✅ Multi-país (PE/CL)
- ✅ Event-driven architecture
- ✅ Bases de datos híbridas (DynamoDB + MySQL)
- ✅ Procesamiento asíncrono
- ✅ Clean Architecture

## 🏛️ Arquitectura Clean

### 1. Capa de Dominio (`src/domain/`)
- Entidades core del negocio
- Reglas de negocio
- Interfaces de repositorios
- Value Objects

### 2. Capa de Aplicación (`src/application/`)
- Casos de uso
- DTOs
- Orquestación de servicios

### 3. Capa de Infraestructura (`src/infrastructure/`)
- Implementaciones de repositorios
- Servicios de mensajería
- Configuración de bases de datos

### 4. Capa de Adaptadores (`src/adapters/`)
- Handlers de API Gateway
- Handlers de SQS
- Transformación de datos

## 🌊 Flujo Completo

### 1. Entrada API Gateway
\`\`\`typescript
// src/adapters/inbound/api_gateway/appointment.ts
export const createAppointment: APIGatewayProxyHandler = async (event) => {
  const dto = plainToClass(CreateAppointmentDto, JSON.parse(event.body));
  const createAppointmentUseCase = new CreateAppointmentUseCase(
    appointmentRepository,
    notificationService
  );
  const appointment = await createAppointmentUseCase.execute(request);
}
\`\`\`

### 2. Validación DTO
\`\`\`typescript
// src/application/dto/appointment.dto.ts
export class CreateAppointmentDto {
  @IsString()
  @Length(1, 5)
  insuredId: string;

  @IsNumber()
  scheduleId: number;

  @IsIn(Object.values(CountryISO))
  countryISO: CountryISO;
}
\`\`\`

### 3. Caso de Uso de Creación
\`\`\`typescript
// src/application/use_cases/create-appointment.use-case.ts
export class CreateAppointmentUseCase {
  async execute(request: AppointmentRequest): Promise<Appointment> {
    const appointment = Appointment.create(
      uuidv4(),
      request.insuredId,
      request.scheduleId,
      request.countryISO
    );
    await this.appointmentRepository.save(appointment);
    await this.notificationService.publishAppointmentRequest(appointment);
    return appointment;
  }
}
\`\`\`

### 4. Persistencia DynamoDB
\`\`\`typescript
// src/infrastructure/db/dynamodb/dynamodb-appointment.repository.ts
export class DynamoDBAppointmentRepository implements IAppointmentRepository {
  async save(appointment: Appointment): Promise<void> {
    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: this.toDynamoDBItem(appointment)
      })
    );
  }
}
\`\`\`

### 5. Notificación SNS → SQS
\`\`\`typescript
// src/infrastructure/messaging/aws-notification.service.ts
export class AWSNotificationService implements INotificationService {
  async publishAppointmentRequest(appointment: Appointment): Promise<void> {
    const topicArn = appointment.countryISO === 'PE' 
      ? process.env.SNS_TOPIC_PE_ARN 
      : process.env.SNS_TOPIC_CL_ARN;

    await this.snsClient.send(
      new PublishCommand({
        TopicArn: topicArn,
        Message: JSON.stringify(appointment)
      })
    );
  }
}
\`\`\`

### 6. Procesamiento Lambda PE/CL
\`\`\`typescript
// src/adapters/inbound/api_gateway/appointment-pe.ts
export const handler: SQSHandler = async (event) => {
  const processAppointmentUseCase = new ProcessAppointmentUseCase(
    appointmentRepository,
    scheduleRepository,
    notificationService
  );

  for (const record of event.Records) {
    const message = JSON.parse(record.body);
    await processAppointmentUseCase.execute(message.appointmentId);
  }
}
\`\`\`

### 7. Caso de Uso de Procesamiento
\`\`\`typescript
// src/application/use_cases/process-appointment.use-case.ts
export class ProcessAppointmentUseCase {
  async execute(appointmentId: string): Promise<void> {
    const appointment = await this.appointmentRepository.findById(appointmentId);
    const schedule = await this.scheduleRepository.findById(appointment.scheduleId);
    
    if (!schedule.isAvailable) {
      appointment.status = AppointmentStatus.CANCELLED;
      await this.appointmentRepository.update(appointment);
      return;
    }

    await this.scheduleRepository.saveAppointment(appointment);
    appointment.status = AppointmentStatus.COMPLETED;
    await this.appointmentRepository.update(appointment);
    await this.notificationService.publishAppointmentConfirmation(appointment);
  }
}
\`\`\`

### 8. Persistencia MySQL
\`\`\`typescript
// src/infrastructure/db/mysql/mysql-schedule.repository.ts
export class MySQLScheduleRepository implements IScheduleRepository {
  async saveAppointment(appointment: Appointment): Promise<void> {
    await conn.execute(
      `INSERT INTO appointments (appointment_id, insured_id, schedule_id) 
       VALUES (?, ?, ?)`,
      [appointment.appointmentId, appointment.insuredId, appointment.scheduleId]
    );

    await conn.execute(
      'UPDATE schedules SET is_available = 0 WHERE id = ?',
      [appointment.scheduleId]
    );
  }
}
\`\`\`

## 🗄️ Bases de Datos

### DynamoDB
- **Tabla**: \`medical-appointments-v4-appointments-${stage}\`
- **Partición**: \`appointmentId\`
- **Índices**: \`insuredId-createdAt-index\`
- **Estados**: PENDING, COMPLETED, CANCELLED, FAILED

### MySQL PE/CL
- **Tabla**: \`schedules\`
  - \`id\`: INT PRIMARY KEY
  - \`center_id\`: INT
  - \`specialty_id\`: INT
  - \`medic_id\`: INT
  - \`appointment_date\`: DATETIME
  - \`is_available\`: BOOLEAN
  - \`created_at\`: TIMESTAMP
  - \`updated_at\`: TIMESTAMP

- **Tabla**: \`appointments\`
  - \`appointment_id\`: VARCHAR(255) PRIMARY KEY
  - \`insured_id\`: VARCHAR(50)
  - \`schedule_id\`: INT
  - \`status\`: VARCHAR(50)
  - \`created_at\`: TIMESTAMP
  - \`updated_at\`: TIMESTAMP

## 🔄 Estados y Transiciones

### Estados de Cita
\`\`\`typescript
export enum AppointmentStatus {
  PENDING = 'pending',     // Estado inicial
  COMPLETED = 'completed', // Schedule disponible
  CANCELLED = 'cancelled', // Schedule no disponible
  FAILED = 'failed'       // Error en procesamiento
}
\`\`\`

### Flujo de Estados
1. **PENDING** → Al crear en DynamoDB
2. **COMPLETED** → Schedule disponible y procesado
3. **CANCELLED** → Schedule no disponible
4. **FAILED** → Error en procesamiento

## 🧪 Ejemplos de Uso

### Crear Cita
\`\`\`bash
POST /appointments
{
  "insuredId": "12345",
  "scheduleId": 101,
  "countryISO": "PE"
}
\`\`\`

### Consultar Citas
\`\`\`bash
GET /appointments/insured/12345
\`\`\`

### Verificar Schedule
\`\`\`sql
SELECT id, is_available 
FROM schedules 
WHERE id = 101;
\`\`\`

## 🔧 Configuración por Stage

### Variables de Entorno (.env.dev)
\`\`\`bash
STAGE=dev
LOG_LEVEL=DEBUG
MYSQL_HOST_PE=medical-appointments-v4-mysql-pe-dev...
MYSQL_HOST_CL=medical-appointments-v4-mysql-cl-dev...
MYSQL_DATABASE_PE=appointments_pe_dev
MYSQL_DATABASE_CL=appointments_cl_dev
\`\`\`

### Comandos de Deployment
\`\`\`bash
# Deploy dev
npx serverless deploy --stage dev

# Deploy prod
npx serverless deploy --stage prod
\`\`\`
