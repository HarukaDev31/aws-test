import { APIGatewayProxyHandler } from 'aws-lambda';

export const handler: APIGatewayProxyHandler = async () => {
  try {
    // Crear HTML con Swagger UI y especificación inline
    const html = `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>API de Citas Médicas - Swagger UI</title>
    <link rel="stylesheet" type="text/css" href="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui.css" />
    <style>
        html { box-sizing: border-box; overflow: -moz-scrollbars-vertical; overflow-y: scroll; }
        *, *:before, *:after { box-sizing: inherit; }
        body { margin:0; background: #fafafa; }
        .swagger-ui .topbar { display: none; }
        .swagger-ui .info .title { color: #2c3e50; }
        .swagger-ui .info .description { color: #34495e; }
    </style>
</head>
<body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui-bundle.js"></script>
    <script src="https://unpkg.com/swagger-ui-dist@5.9.0/swagger-ui-standalone-preset.js"></script>
    <script>
        window.onload = function() {
            const ui = SwaggerUIBundle({
                spec: {
                    openapi: "3.0.0",
                    info: {
                        title: "API de Citas Médicas",
                        description: "Sistema de agendamiento de citas médicas para Perú y Chile",
                        version: "1.0.0",
                        contact: {
                            name: "Equipo de Desarrollo",
                            email: "dev@medical-appointments.com"
                        }
                    },
                    servers: [
                        {
                            url: "https://31zfbhspv4.execute-api.us-east-1.amazonaws.com/dev",
                            description: "Servidor de Desarrollo AWS"
                        }
                    ],
                    paths: {
                        "/appointments": {
                            post: {
                                summary: "Crear nueva cita médica",
                                description: "Crea una nueva cita médica y la envía para procesamiento",
                                tags: ["Citas"],
                                requestBody: {
                                    required: true,
                                    content: {
                                        "application/json": {
                                            schema: {
                                                type: "object",
                                                required: ["insuredId", "scheduleId", "countryISO"],
                                                properties: {
                                                    insuredId: {
                                                        type: "string",
                                                        description: "ID del asegurado (exactamente 5 dígitos)",
                                                        example: "12345",
                                                        minLength: 5,
                                                        maxLength: 5
                                                    },
                                                    scheduleId: {
                                                        type: "integer",
                                                        description: "ID del horario disponible",
                                                        example: 100,
                                                        minimum: 1
                                                    },
                                                    countryISO: {
                                                        type: "string",
                                                        enum: ["PE", "CL"],
                                                        description: "Código ISO del país (PE: Perú, CL: Chile)",
                                                        example: "PE"
                                                    }
                                                }
                                            }
                                        }
                                    }
                                },
                                responses: {
                                    "201": {
                                        description: "Cita creada exitosamente",
                                        content: {
                                            "application/json": {
                                                schema: {
                                                    type: "object",
                                                    properties: {
                                                        message: {
                                                            type: "string",
                                                            example: "El agendamiento está en proceso"
                                                        },
                                                        appointment: {
                                                            type: "object",
                                                            properties: {
                                                                appointmentId: {
                                                                    type: "string",
                                                                    example: "3b2be831-d295-4887-bc66-1fbd39d4ca8a"
                                                                },
                                                                insuredId: {
                                                                    type: "string",
                                                                    example: "12345"
                                                                },
                                                                scheduleId: {
                                                                    type: "integer",
                                                                    example: 100
                                                                },
                                                                countryISO: {
                                                                    type: "string",
                                                                    example: "PE"
                                                                },
                                                                status: {
                                                                    type: "string",
                                                                    example: "pending"
                                                                },
                                                                createdAt: {
                                                                    type: "string",
                                                                    format: "date-time"
                                                                }
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    },
                                    "400": {
                                        description: "Datos de entrada inválidos",
                                        content: {
                                            "application/json": {
                                                schema: {
                                                    type: "object",
                                                    properties: {
                                                        error: {
                                                            type: "string",
                                                            example: "Datos de entrada inválidos"
                                                        },
                                                        details: {
                                                            type: "array",
                                                            items: {
                                                                type: "string"
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    },
                                    "500": {
                                        description: "Error interno del servidor"
                                    }
                                }
                            }
                        },
                        "/appointments/insured/{insuredId}": {
                            get: {
                                summary: "Obtener citas por asegurado",
                                description: "Retorna todas las citas asociadas a un asegurado específico",
                                tags: ["Citas"],
                                parameters: [
                                    {
                                        name: "insuredId",
                                        in: "path",
                                        required: true,
                                        description: "ID del asegurado",
                                        schema: {
                                            type: "string",
                                            minLength: 5,
                                            maxLength: 5
                                        },
                                        example: "12345"
                                    }
                                ],
                                responses: {
                                    "200": {
                                        description: "Citas encontradas exitosamente",
                                        content: {
                                            "application/json": {
                                                schema: {
                                                    type: "object",
                                                    properties: {
                                                        insuredId: {
                                                            type: "string",
                                                            example: "12345"
                                                        },
                                                        appointments: {
                                                            type: "array",
                                                            items: {
                                                                type: "object",
                                                                properties: {
                                                                    appointmentId: {
                                                                        type: "string"
                                                                    },
                                                                    scheduleId: {
                                                                        type: "integer"
                                                                    },
                                                                    countryISO: {
                                                                        type: "string"
                                                                    },
                                                                    status: {
                                                                        type: "string",
                                                                        enum: ["pending", "completed", "cancelled"]
                                                                    },
                                                                    createdAt: {
                                                                        type: "string",
                                                                        format: "date-time"
                                                                    }
                                                                }
                                                            }
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    },
                                    "404": {
                                        description: "Asegurado no encontrado"
                                    },
                                    "500": {
                                        description: "Error interno del servidor"
                                    }
                                }
                            }
                        },
                        "/health": {
                            get: {
                                summary: "Estado del sistema",
                                description: "Verifica el estado de salud de la API",
                                tags: ["Sistema"],
                                responses: {
                                    "200": {
                                        description: "Sistema funcionando correctamente",
                                        content: {
                                            "application/json": {
                                                schema: {
                                                    type: "object",
                                                    properties: {
                                                        status: {
                                                            type: "string",
                                                            example: "healthy"
                                                        },
                                                        timestamp: {
                                                            type: "string",
                                                            format: "date-time"
                                                        },
                                                        service: {
                                                            type: "string",
                                                            example: "medical-appointments-v4"
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },
                    tags: [
                        {
                            name: "Citas",
                            description: "Operaciones relacionadas con citas médicas"
                        },
                        {
                            name: "Sistema",
                            description: "Operaciones del sistema"
                        }
                    ],
                    components: {
                        schemas: {
                            Appointment: {
                                type: "object",
                                properties: {
                                    appointmentId: {
                                        type: "string",
                                        format: "uuid"
                                    },
                                    insuredId: {
                                        type: "string",
                                        minLength: 5,
                                        maxLength: 5
                                    },
                                    scheduleId: {
                                        type: "integer",
                                        minimum: 1
                                    },
                                    countryISO: {
                                        type: "string",
                                        enum: ["PE", "CL"]
                                    },
                                    status: {
                                        type: "string",
                                        enum: ["pending", "completed", "cancelled"]
                                    },
                                    createdAt: {
                                        type: "string",
                                        format: "date-time"
                                    }
                                }
                            }
                        }
                    }
                },
                dom_id: '#swagger-ui',
                deepLinking: true,
                presets: [
                    SwaggerUIBundle.presets.apis,
                    SwaggerUIStandalonePreset
                ],
                plugins: [
                    SwaggerUIBundle.plugins.DownloadUrl
                ],
                layout: "StandaloneLayout",
                docExpansion: "list",
                defaultModelsExpandDepth: 1,
                defaultModelExpandDepth: 1,
                tryItOutEnabled: true,
                supportedSubmitMethods: ['get', 'post', 'put', 'delete', 'patch']
            });
        };
    </script>
</body>
</html>`;

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/html',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET'
      },
      body: html
    };
  } catch (error) {
    console.error('Error loading Swagger documentation:', error);
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      },
      body: JSON.stringify({
        error: 'Error al cargar la documentación Swagger',
        message: error instanceof Error ? error.message : 'Error desconocido'
      })
    };
  }
};
