export const DEMO_USER_CREDENTIALS = {
  email: "admin@circuitovivo.com",
  password: "123456",
} as const;

export const DEMO_USER_SEED = {
  id: "demo-user-circuitovivo",
  nombre: "Usuario Demo",
  apellido: "Circuito Vivo",
  dni: "30000000",
  telefono: "1100000000",
  email: DEMO_USER_CREDENTIALS.email,
  password: DEMO_USER_CREDENTIALS.password,
} as const;
