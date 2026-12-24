require("dotenv").config();

// Sin una clave JWT propia cualquiera podría fabricar tokens válidos
const secreto = process.env.JWT_SECRET || "";
if (secreto.length < 16 || secreto.startsWith("cambia_esto")) {
  console.error("Falta configurar JWT_SECRET en el archivo .env (usa una clave larga y propia, mínimo 16 caracteres).");
  process.exit(1);
}

const app = require("./app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
