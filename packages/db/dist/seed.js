import {
  createPrismaClient,
  seedConsoleData,
  syncCatalogue
} from "./chunk-JTMGFYDA.js";
import {
  assertLocalOnly
} from "./chunk-OJXIDCHZ.js";

// src/seed.ts
try {
  process.loadEnvFile("../../.env");
} catch {
}
async function main() {
  assertLocalOnly(process.env, "the seed");
  const url = process.env.DIRECT_URL;
  if (!url) throw new Error("the seed needs DIRECT_URL (the database owner)");
  const prisma = createPrismaClient(url, { max: 2 });
  try {
    const result = await syncCatalogue(prisma);
    console.log(
      `seed: catalogue synced (${result.modules} modules, ${result.features} features, ${result.permissions} permissions; marked removed: ${result.removed.features} features, ${result.removed.permissions} permissions)`
    );
    const shipped = await seedConsoleData(prisma);
    console.log(
      `seed: shipped catalogue data added (templates: ${shipped.templates.join(", ") || "none new"}; country packs: ${shipped.countryPacks.join(", ") || "none new"}; plans: ${shipped.plans.join(", ") || "none new"})`
    );
  } finally {
    await prisma.$disconnect();
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
