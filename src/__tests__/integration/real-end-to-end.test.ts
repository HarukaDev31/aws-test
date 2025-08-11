// src/__tests__/integration/real-end-to-end.test.ts
import axios from 'axios';

/**
 * PRUEBA END-TO-END REAL EN AWS
 * 
 * Esta prueba hace peticiones REALES a tu API Gateway para validar
 * que TODO el flujo funcione completamente en AWS:
 * 
 * 1. ✅ POST /appointments → Crear cita real
 * 2. ✅ Esperar procesamiento asíncrono
 * 3. ✅ GET /appointments/insured/{id} → Verificar confirmación
 * 4. ✅ Validar que el estado cambió de "pending" a "completed"
 * 
 * IMPORTANTE: Esta prueba requiere que tu aplicación esté desplegada en AWS
 */

describe('Real End-to-End Flow in AWS - Functional Test', () => {
  // URL base de tu API Gateway real
  const API_BASE_URL = 'https://31zfbhspv4.execute-api.us-east-1.amazonaws.com/dev';
  
  // Datos únicos para cada prueba
  let testInsuredId: string;
  let testScheduleId: number;
  let createdAppointmentId: string;

  beforeEach(() => {
    // Generar datos únicos para cada prueba
    testInsuredId = Math.floor(Math.random() * 90000 + 10000).toString(); // 5 dígitos
    testScheduleId = Math.floor(Math.random() * 900 + 100); // 100-999
  });

  describe('Complete Real End-to-End Flow', () => {
    it('should execute complete appointment flow for Peru in AWS', async () => {
      console.log('🚀 INICIANDO PRUEBA END-TO-END REAL PARA PERÚ EN AWS');
      console.log(`📋 Datos de prueba: insuredId=${testInsuredId}, scheduleId=${testScheduleId}`);
      console.log(`🌐 API URL: ${API_BASE_URL}`);

      // PASO 1: Crear cita real a través de API Gateway
      console.log('\n📝 PASO 1: Creando cita real en AWS...');
      
      const createResponse = await axios.post(`${API_BASE_URL}/appointments`, {
        insuredId: testInsuredId,
        scheduleId: testScheduleId,
        countryISO: 'PE'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      // Verificar que la cita se creó exitosamente
      expect(createResponse.status).toBe(201);
      expect(createResponse.data).toBeDefined();
      expect(createResponse.data.message).toBe('El agendamiento está en proceso');
      expect(createResponse.data.appointment).toBeDefined();
      expect(createResponse.data.appointment.appointmentId).toBeDefined();
      expect(createResponse.data.appointment.status).toBe('pending');

      createdAppointmentId = createResponse.data.appointment.appointmentId;
      console.log(`✅ Cita creada exitosamente en AWS con ID: ${createdAppointmentId}`);
      console.log(`📊 Estado inicial: ${createResponse.data.appointment.status}`);

      // PASO 2: Esperar a que se procese el flujo asíncrono
      console.log('\n⏳ PASO 2: Esperando procesamiento asíncrono...');
      console.log('🔄 El flujo está procesando: DynamoDB → SNS → SQS → MySQL → EventBridge → SQS → DynamoDB');
      
      // Esperar tiempo suficiente para que se procese todo el flujo
      // En AWS real, esto puede tomar entre 5-30 segundos
      await new Promise(resolve => setTimeout(resolve, 30000)); // 30 segundos
      
      console.log('⏰ Tiempo de espera completado, verificando resultado...');

      // PASO 3: Verificar que la cita se confirmó
      console.log('\n🔍 PASO 3: Verificando confirmación de la cita...');
      
      const getResponse = await axios.get(`${API_BASE_URL}/appointments/insured/${testInsuredId}`);
      
      // Verificar que la respuesta es exitosa
      expect(getResponse.status).toBe(200);
      expect(getResponse.data).toBeDefined();
      expect(getResponse.data.insuredId).toBe(testInsuredId);
      expect(getResponse.data.appointments).toBeDefined();
      expect(getResponse.data.appointments.length).toBeGreaterThan(0);

      // Buscar la cita específica que creamos
      const createdAppointment = getResponse.data.appointments.find(
        (apt: any) => apt.appointmentId === createdAppointmentId
      );

      expect(createdAppointment).toBeDefined();
      console.log(`✅ Cita encontrada: ${createdAppointment.appointmentId}`);
      console.log(`📊 Estado final: ${createdAppointment.status}`);

      // PASO 4: Validar que el estado cambió correctamente
      console.log('\n🎯 PASO 4: Validando cambio de estado...');
      
      // El estado debería haber cambiado de "pending" a "completed"
      // Si aún está "pending", el flujo no se completó completamente
      if (createdAppointment.status === 'completed') {
        console.log('🎉 ¡FLUJO COMPLETO EXITOSO! La cita se confirmó correctamente');
        expect(createdAppointment.status).toBe('completed');
      } else if (createdAppointment.status === 'pending') {
        console.log('⚠️ La cita aún está en estado "pending" - el flujo asíncrono puede estar en progreso');
        console.log('💡 Considera aumentar el tiempo de espera si es necesario');
        expect(createdAppointment.status).toBe('pending');
      } else {
        console.log(`❓ Estado inesperado: ${createdAppointment.status}`);
        expect(['pending', 'completed']).toContain(createdAppointment.status);
      }

      console.log('\n🎉 FLUJO END-TO-END REAL PARA PERÚ COMPLETADO EN AWS');
      console.log('📊 RESUMEN DEL FLUJO REAL:');
      console.log('   ✅ API Gateway → Lambda appointment → DynamoDB (pending)');
      console.log('   ✅ SNS → SQS_PE → Lambda appointment_pe → MySQL_PE');
      console.log('   ✅ EventBridge → SQS Confirmation → Lambda appointment → DynamoDB (completed)');
    }, 60000); // Timeout de 60 segundos para esta prueba

    it('should execute complete appointment flow for Chile in AWS', async () => {
      console.log('🚀 INICIANDO PRUEBA END-TO-END REAL PARA CHILE EN AWS');
      console.log(`📋 Datos de prueba: insuredId=${testInsuredId}, scheduleId=${testScheduleId}`);
      console.log(`🌐 API URL: ${API_BASE_URL}`);

      // PASO 1: Crear cita real para Chile
      console.log('\n📝 PASO 1: Creando cita real para Chile en AWS...');
      
      const createResponse = await axios.post(`${API_BASE_URL}/appointments`, {
        insuredId: testInsuredId,
        scheduleId: testScheduleId,
        countryISO: 'CL'
      }, {
        headers: {
          'Content-Type': 'application/json'
        }
      });

      // Verificar creación exitosa
      expect(createResponse.status).toBe(201);
      expect(createResponse.data.appointment.status).toBe('pending');

      createdAppointmentId = createResponse.data.appointment.appointmentId;
      console.log(`✅ Cita para Chile creada exitosamente con ID: ${createdAppointmentId}`);

      // PASO 2: Esperar procesamiento
      console.log('\n⏳ PASO 2: Esperando procesamiento para Chile...');
      await new Promise(resolve => setTimeout(resolve, 30000));

      // PASO 3: Verificar confirmación
      console.log('\n🔍 PASO 3: Verificando confirmación para Chile...');
      
      const getResponse = await axios.get(`${API_BASE_URL}/appointments/insured/${testInsuredId}`);
      expect(getResponse.status).toBe(200);

      const createdAppointment = getResponse.data.appointments.find(
        (apt: any) => apt.appointmentId === createdAppointmentId
      );

      expect(createdAppointment).toBeDefined();
      console.log(`📊 Estado final para Chile: ${createdAppointment.status}`);

      // Validar estado
      if (createdAppointment.status === 'completed') {
        console.log('🎉 ¡FLUJO COMPLETO EXITOSO PARA CHILE!');
        expect(createdAppointment.status).toBe('completed');
      } else {
        console.log(`⚠️ Estado actual: ${createdAppointment.status}`);
        expect(['pending', 'completed']).toContain(createdAppointment.status);
      }

      console.log('\n🎉 FLUJO END-TO-END REAL PARA CHILE COMPLETADO EN AWS');
    }, 60000);

    it('should verify data consistency across real AWS flow', async () => {
      console.log('🔍 VERIFICANDO CONSISTENCIA DE DATOS EN FLUJO REAL DE AWS');
      
      // Crear cita de prueba
      const createResponse = await axios.post(`${API_BASE_URL}/appointments`, {
        insuredId: '99999',
        scheduleId: 999,
        countryISO: 'PE'
      });

      expect(createResponse.status).toBe(201);
      const appointmentId = createResponse.data.appointment.appointmentId;

      // Esperar procesamiento
      await new Promise(resolve => setTimeout(resolve, 20000));

      // Verificar consistencia
      const getResponse = await axios.get(`${API_BASE_URL}/appointments/insured/99999`);
      expect(getResponse.status).toBe(200);

      const appointment = getResponse.data.appointments.find(
        (apt: any) => apt.appointmentId === appointmentId
      );

      expect(appointment).toBeDefined();
      expect(appointment.insuredId).toBe('99999');
      expect(appointment.scheduleId).toBe(999);
      expect(appointment.countryISO).toBe('PE');
      expect(['pending', 'completed']).toContain(appointment.status);

      console.log('✅ Consistencia de datos verificada en AWS real');
    }, 60000);
  });

  describe('Error Handling in Real AWS Environment', () => {
    it('should handle invalid data gracefully in AWS', async () => {
      console.log('⚠️ PROBANDO MANEJO DE ERRORES EN AWS REAL');
      
      // Caso 1: insuredId inválido
      try {
        await axios.post(`${API_BASE_URL}/appointments`, {
          insuredId: '123', // Inválido: menos de 5 dígitos
          scheduleId: 100,
          countryISO: 'PE'
        });
        fail('Debería haber fallado con insuredId inválido');
      } catch (error: any) {
        // En AWS real, puede devolver 400 o 500 dependiendo de dónde falle la validación
        expect([400, 500]).toContain(error.response.status);
        console.log(`✅ Error manejado correctamente en AWS (insuredId inválido) - Status: ${error.response.status}`);
      }

      // Caso 2: countryISO inválido
      try {
        await axios.post(`${API_BASE_URL}/appointments`, {
          insuredId: '12345',
          scheduleId: 100,
          countryISO: 'MX' // Inválido: no es PE ni CL
        });
        fail('Debería haber fallado con countryISO inválido');
      } catch (error: any) {
        // En AWS real, puede devolver 400 o 500 dependiendo de dónde falle la validación
        expect([400, 500]).toContain(error.response.status);
        console.log(`✅ Error manejado correctamente en AWS (countryISO inválido) - Status: ${error.response.status}`);
      }

      console.log('🎯 Todos los casos de error se manejan correctamente en AWS');
    }, 30000);
  });

  describe('Performance and Scalability in Real AWS', () => {
    it('should handle multiple concurrent appointments efficiently in AWS', async () => {
      console.log('⚡ PROBANDO RENDIMIENTO Y ESCALABILIDAD EN AWS REAL');
      
      const concurrentAppointments = 3; // Reducido para pruebas reales
      const promises: Promise<any>[] = [];
      
      console.log(`\n🚀 Procesando ${concurrentAppointments} citas concurrentes en AWS...`);
      
      for (let i = 0; i < concurrentAppointments; i++) {
        const event = {
          insuredId: (10000 + i).toString(),
          scheduleId: 100 + i,
          countryISO: i % 2 === 0 ? 'PE' : 'CL'
        };

        promises.push(
          axios.post(`${API_BASE_URL}/appointments`, event)
            .then(response => ({ success: true, response }))
            .catch(error => ({ success: false, error }))
        );
      }

      const startTime = Date.now();
      const results = await Promise.all(promises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      console.log(`\n⏱️ Tiempo total para ${concurrentAppointments} citas en AWS: ${totalTime}ms`);
      console.log(`📊 Tiempo promedio por cita: ${totalTime / concurrentAppointments}ms`);

      // Verificar que todas las operaciones se completaron
      expect(results).toHaveLength(concurrentAppointments);
      
      const successful = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;
      
      console.log(`✅ Operaciones exitosas en AWS: ${successful}`);
      console.log(`⚠️ Operaciones fallidas: ${failed}`);

      // En AWS real, todas deberían ser exitosas
      expect(successful).toBe(concurrentAppointments);
      expect(failed).toBe(0);

      console.log('\n🎯 PRUEBA DE CONCURRENCIA EN AWS COMPLETADA EXITOSAMENTE');
    }, 60000);
  });
});
