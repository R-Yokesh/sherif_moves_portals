import swaggerJSDoc from "swagger-jsdoc";

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Sherif Moves API",
      version: "1.0.0",
      description: "Role based login APIs (Admin / Tutor / Student)",
    },
    servers: [
      {
        url: "http://localhost:5000",
        // url: "https://devapi.sherifmoves.com",
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [
      {
        BearerAuth: [],
      },
    ],
  },
apis: ["./src/routes/**/*.js"],
};

const swaggerSpec = swaggerJSDoc(swaggerOptions);

export default swaggerSpec;
