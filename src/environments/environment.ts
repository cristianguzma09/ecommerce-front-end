/**
 * Configuración de producción. La API se consume con ruta relativa (/api)
 * y nginx la redirige al API Gateway (variable API_GATEWAY_URL del contenedor).
 */
export const environment = {
  production: true,
  apiUrl: '',
};
