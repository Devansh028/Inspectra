import swaggerJSDoc from 'swagger-jsdoc';

export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Inspectra API',
      version: '1.0.0',
      description: 'REST API for the Inspectra AI-Powered Web Security Testing Platform'
    },
    servers: [{ url: 'http://localhost:5000/api' }],
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
      }
    },
    security: [{ bearerAuth: [] }],
    paths: {
      '/auth/register': {
        post: {
          tags: ['Auth'],
          summary: 'Register a new user',
          responses: { 201: { description: 'Registered' } }
        }
      },
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Login and receive access and refresh tokens',
          responses: { 200: { description: 'Authenticated' } }
        }
      },
      '/projects': {
        get: { tags: ['Projects'], summary: 'List projects', responses: { 200: { description: 'Projects' } } },
        post: { tags: ['Projects'], summary: 'Create project', responses: { 201: { description: 'Project created' } } }
      },
      '/users': {
        get: { tags: ['Users'], summary: 'List users', responses: { 200: { description: 'Users' } } },
        post: { tags: ['Users'], summary: 'Create user', responses: { 201: { description: 'User created' } } }
      },
      '/users/{id}': {
        get: { tags: ['Users'], summary: 'Get user', responses: { 200: { description: 'User' } } },
        put: { tags: ['Users'], summary: 'Update user', responses: { 200: { description: 'User updated' } } },
        delete: { tags: ['Users'], summary: 'Delete user', responses: { 200: { description: 'User deleted' } } }
      },
      '/requests': {
        get: { tags: ['Requests'], summary: 'List captured requests', responses: { 200: { description: 'Requests' } } },
        post: { tags: ['Requests'], summary: 'Create captured request', responses: { 201: { description: 'Request created' } } }
      },
      '/requests/{id}': {
        get: { tags: ['Requests'], summary: 'Get captured request and responses', responses: { 200: { description: 'Request' } } },
        put: { tags: ['Requests'], summary: 'Update captured request', responses: { 200: { description: 'Request updated' } } },
        delete: { tags: ['Requests'], summary: 'Delete captured request', responses: { 200: { description: 'Request deleted' } } }
      },
      '/responses': {
        get: { tags: ['Responses'], summary: 'List captured responses', responses: { 200: { description: 'Responses' } } },
        post: { tags: ['Responses'], summary: 'Create captured response', responses: { 201: { description: 'Response created' } } }
      },
      '/responses/{id}': {
        get: { tags: ['Responses'], summary: 'Get captured response', responses: { 200: { description: 'Response' } } },
        put: { tags: ['Responses'], summary: 'Update captured response', responses: { 200: { description: 'Response updated' } } },
        delete: { tags: ['Responses'], summary: 'Delete captured response', responses: { 200: { description: 'Response deleted' } } }
      },
      '/scans': {
        get: { tags: ['Scans'], summary: 'List scans', responses: { 200: { description: 'Scans' } } },
        post: { tags: ['Scans'], summary: 'Create scan record', responses: { 201: { description: 'Scan created' } } }
      },
      '/scans/{id}': {
        get: { tags: ['Scans'], summary: 'Get scan', responses: { 200: { description: 'Scan' } } },
        put: { tags: ['Scans'], summary: 'Update scan', responses: { 200: { description: 'Scan updated' } } },
        delete: { tags: ['Scans'], summary: 'Delete scan', responses: { 200: { description: 'Scan deleted' } } }
      },
      '/reports': {
        get: { tags: ['Reports'], summary: 'List reports', responses: { 200: { description: 'Reports' } } },
        post: { tags: ['Reports'], summary: 'Create report record or upload report file', responses: { 201: { description: 'Report created' } } }
      },
      '/reports/{id}': {
        get: { tags: ['Reports'], summary: 'Get report', responses: { 200: { description: 'Report' } } },
        put: { tags: ['Reports'], summary: 'Update report', responses: { 200: { description: 'Report updated' } } },
        delete: { tags: ['Reports'], summary: 'Delete report', responses: { 200: { description: 'Report deleted' } } }
      },
      '/dashboard': {
        get: { tags: ['Dashboard'], summary: 'Dashboard metrics', responses: { 200: { description: 'Dashboard data' } } }
      },
      '/proxy/history': {
        get: { tags: ['Proxy'], summary: 'Captured request history', responses: { 200: { description: 'History' } } }
      },
      '/tools/scanner/start': {
        post: { tags: ['Scanner'], summary: 'Run web security scan', responses: { 201: { description: 'Scan complete' } } }
      },
      '/tools/repeater/send': {
        post: { tags: ['Repeater'], summary: 'Send a custom HTTP request', responses: { 200: { description: 'Response' } } }
      },
      '/tools/intruder/start': {
        post: { tags: ['Intruder'], summary: 'Run payload attack', responses: { 200: { description: 'Attack results' } } }
      },
      '/tools/reports': {
        get: { tags: ['Reports'], summary: 'List reports', responses: { 200: { description: 'Reports' } } },
        post: { tags: ['Reports'], summary: 'Generate report', responses: { 201: { description: 'Report' } } }
      }
    }
  },
  apis: []
});
