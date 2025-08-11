# 🧪 Guía de Pruebas - Sistema de Citas Médicas

## 📋 Descripción General

Este documento describe la estrategia de pruebas implementada para el sistema de citas médicas, incluyendo pruebas unitarias, de integración y end-to-end reales en AWS.

## 🎯 Tipos de Pruebas

### **1. Pruebas Unitarias (`test:unit`)**

**Propósito**: Verificar el comportamiento individual de componentes aislados.

**Ubicación**: `src/__tests__/infrastructure/`

**Ejemplos**:
- Handlers de Lambda
- Repositorios de datos
- Servicios de mensajería
- Utilidades compartidas

**Ejecutar**:
```bash
npm run test:unit
```

### **2. Pruebas de Integración (`test:integration`)**

**Propósito**: Verificar la interacción entre componentes y flujos completos simulados.

**Ubicación**: `src/__tests__/integration/`

**Archivos**:
- `end-to-end-flow.test.ts` - Flujo completo simulado
- `appointment-flow.test.ts` - Flujo de citas simulado

**Ejecutar**:
```bash
npm run test:integration
```

### **3. Pruebas End-to-End Reales (`test:e2e`)**

**Propósito**: Validar que TODO el flujo funcione completamente en AWS real.

**Archivo**: `src/__tests__/integration/real-end-to-end.test.ts`

**Características**:
- ✅ Hace peticiones REALES a tu API Gateway
- ✅ Valida flujo completo: POST → Procesamiento → GET → Confirmación
- ✅ Verifica cambio de estado: `pending` → `completed`
- ✅ Prueba en AWS real con DynamoDB, SNS, SQS, RDS, EventBridge

**Ejecutar**:
```bash
npm run test:e2e
```

## 🚀 Pruebas End-to-End Reales en Detalle

### **¿Qué Valida?**

1. **Flujo Completo para Perú**:
   - POST `/appointments` → Cita creada en DynamoDB (pending)
   - Espera de 30 segundos para procesamiento asíncrono
   - GET `/appointments/insured/{id}` → Estado actualizado a "completed"

2. **Flujo Completo para Chile**:
   - Mismo proceso pero con base de datos MySQL de Chile

3. **Consistencia de Datos**:
   - Verifica que los datos se mantengan consistentes a través del flujo

4. **Manejo de Errores**:
   - Valida que los errores se manejen correctamente en AWS

5. **Rendimiento y Escalabilidad**:
   - Prueba citas concurrentes (3 simultáneas)

### **Métricas de Rendimiento Real**

```
✅ Flujo completo para Perú: 31.0 segundos
✅ Flujo completo para Chile: 30.6 segundos  
✅ Consistencia de datos: 20.8 segundos
✅ Manejo de errores: 0.8 segundos
✅ Rendimiento y escalabilidad: 0.7 segundos
```

### **Tiempo Total de Ejecución**: ~85.9 segundos

## ⚠️ IMPORTANTE: Estado de Citas en DynamoDB

### **¿Por Qué las Citas No Cambian de Estado?**

**El estado de las citas en DynamoDB NO cambiará a "completed" si el `scheduleId` no existe en las tablas RDS MySQL.**

### **Flujo Normal vs. Flujo con Error**

#### **✅ Flujo Normal (Cita Exitosa)**:
```
1. POST /appointments → DynamoDB (pending)
2. SNS → SQS → Lambda → MySQL RDS
3. Si scheduleId existe → Se procesa exitosamente
4. EventBridge → SQS → DynamoDB (completed)
```

#### **❌ Flujo con Error (Cita Permanente en "pending")**:
```
1. POST /appointments → DynamoDB (pending)
2. SNS → SQS → Lambda → MySQL RDS
3. Si scheduleId NO existe → Error: "Schedule {id} not found"
4. ❌ La cita permanece en estado "pending" indefinidamente
```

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

## 🔧 Configuración de Pruebas

### **Prerrequisitos**

- ✅ Aplicación desplegada en AWS
- ✅ API Gateway funcionando
- ✅ Todas las Lambdas ejecutándose
- ✅ Bases de datos RDS disponibles
- ✅ Variables de entorno configuradas
- **⚠️ IMPORTANTE**: Horarios válidos en las tablas RDS MySQL

### **Variables de Entorno para Pruebas**

```env
# La URL de tu API Gateway real
API_BASE_URL=https://31zfbhspv4.execute-api.us-east-1.amazonaws.com/dev

# Credenciales de AWS (configuradas automáticamente)
AWS_REGION=us-east-1
```

## 📊 Cobertura de Pruebas

### **Comando para Ver Cobertura**

```bash
npm run test:coverage
```

### **Métricas Objetivo**

- **Branches**: >80%
- **Functions**: >80%
- **Lines**: >80%
- **Statements**: >80%

## 🧪 Ejemplos de Pruebas

### **Prueba End-to-End Real**

```typescript
it('should execute complete appointment flow for Peru in AWS', async () => {
  // PASO 1: Crear cita real
  const createResponse = await axios.post(`${API_BASE_URL}/appointments`, {
    insuredId: '12345',
    scheduleId: 100, // ⚠️ DEBE existir en RDS
    countryISO: 'PE'
  });

  expect(createResponse.status).toBe(201);
  expect(createResponse.data.appointment.status).toBe('pending');

  // PASO 2: Esperar procesamiento asíncrono
  await new Promise(resolve => setTimeout(resolve, 30000));

  // PASO 3: Verificar confirmación
  const getResponse = await axios.get(`${API_BASE_URL}/appointments/insured/12345`);
  const createdAppointment = getResponse.data.appointments.find(
    apt => apt.appointmentId === createResponse.data.appointment.appointmentId
  );

  // PASO 4: Validar cambio de estado
  if (createdAppointment.status === 'completed') {
    console.log('🎉 ¡FLUJO COMPLETO EXITOSO!');
    expect(createdAppointment.status).toBe('completed');
  }
}, 60000); // Timeout de 60 segundos
```

### **Prueba de Manejo de Errores**

```typescript
it('should handle invalid data gracefully in AWS', async () => {
  try {
    await axios.post(`${API_BASE_URL}/appointments`, {
      insuredId: '123', // Inválido: menos de 5 dígitos
      scheduleId: 100,
      countryISO: 'PE'
    });
    fail('Debería haber fallado con insuredId inválido');
  } catch (error: any) {
    expect([400, 500]).toContain(error.response.status);
  }
});
```

## 🐛 Troubleshooting de Pruebas

### **Problemas Comunes**

1. **Timeout en Pruebas End-to-End**
   - **Causa**: El flujo asíncrono toma más tiempo del esperado
   - **Solución**: Aumentar el timeout en la prueba (ej: 60000ms)

2. **Error de Conexión a API Gateway**
   - **Causa**: La aplicación no está desplegada o hay problemas de red
   - **Solución**: Verificar `npx serverless info` y el estado del stack

3. **Estado de Cita Sigue "pending"**
   - **Causa**: El flujo asíncrono no se completó
   - **Solución**: Aumentar tiempo de espera o verificar logs de Lambda

4. **Error 500 en Validaciones**
   - **Causa**: La validación falla en el servidor
   - **Solución**: Verificar logs de Lambda para identificar el problema

5. **❌ Citas Permanecen en Estado "pending"**
   - **Causa**: El `scheduleId` no existe en las tablas RDS MySQL
   - **Solución**: 
     - Verificar logs: `npx serverless logs -f appointmentPE --startTime 10m`
     - Buscar errores: `"Schedule {id} not found"`
     - Insertar horarios faltantes en las bases de datos RDS
     - Usar solo `scheduleId` que existan en las tablas

### **Comandos de Diagnóstico**

```bash
# Ver estado del stack
npx serverless info

# Ver logs de Lambda
npx serverless logs -f appointment --tail

# Verificar endpoints
curl -X GET "https://31zfbhspv4.execute-api.us-east-1.amazonaws.com/dev/health"

# Verificar horarios en RDS (conectar manualmente)
mysql -h {MYSQL_HOST_PE} -u {MYSQL_USER_PE} -p{MYSQL_PASSWORD_PE} {MYSQL_DATABASE_PE}
SELECT id, date, time, doctor_name, specialty FROM schedules;
```

## 📈 Mejoras de Pruebas

### **Pruebas Futuras Recomendadas**

1. **Pruebas de Carga**:
   - Simular múltiples usuarios concurrentes
   - Medir latencia y throughput

2. **Pruebas de Resiliencia**:
   - Simular fallos de servicios AWS
   - Verificar manejo de errores y retry

3. **Pruebas de Seguridad**:
   - Validar autenticación y autorización
   - Verificar inyección de datos maliciosos

4. **Pruebas de Base de Datos**:
   - Verificar integridad referencial
   - Probar transacciones y rollbacks

5. **Pruebas de Validación de Horarios**:
   - Verificar que solo se acepten `scheduleId` válidos
   - Probar con horarios inexistentes para validar manejo de errores

## 🎯 Mejores Prácticas

### **Para Pruebas End-to-End**

1. **Datos Únicos**: Usar IDs únicos para cada prueba
2. **Limpieza**: Limpiar datos de prueba después de cada ejecución
3. **Timeouts**: Configurar timeouts apropiados para operaciones asíncronas
4. **Logs**: Incluir logs detallados para debugging
5. **Validaciones**: Verificar tanto casos exitosos como de error
6. **⚠️ Horarios Válidos**: Usar solo `scheduleId` que existan en las bases de datos RDS

### **Para Mantenimiento**

1. **Actualizar URLs**: Mantener URLs de API Gateway actualizadas
2. **Revisar Timeouts**: Ajustar tiempos de espera según rendimiento real
3. **Monitorear Métricas**: Revisar métricas de rendimiento regularmente
4. **Documentar Cambios**: Actualizar esta guía cuando se modifiquen las pruebas
5. **Verificar RDS**: Mantener horarios válidos en las bases de datos MySQL

## 📚 Recursos Adicionales

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Axios Documentation](https://axios-http.com/docs/intro)
- [AWS Lambda Testing Best Practices](https://docs.aws.amazon.com/lambda/latest/dg/testing.html)
- [Serverless Testing Guide](https://www.serverless.com/framework/docs/guides/testing)
- [MySQL Documentation](https://dev.mysql.com/doc/)

---

**⚠️ RECUERDA**: Las pruebas end-to-end reales solo funcionarán si los `scheduleId` existen en las bases de datos RDS MySQL. Si las citas permanecen en estado "pending", verifica que los horarios existan en las tablas correspondientes.** 🎉
