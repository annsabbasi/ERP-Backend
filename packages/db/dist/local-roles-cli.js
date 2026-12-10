import {
  enableLocalLoginRoles
} from "./chunk-JKG5KCVE.js";
import "./chunk-OJXIDCHZ.js";

// src/local-roles-cli.ts
try {
  process.loadEnvFile("../../.env");
} catch {
}
enableLocalLoginRoles(process.env).then((roles) => console.log(`db:local-roles: ${roles.join(" and ")} can sign in`)).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
