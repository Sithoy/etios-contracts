import { cpSync, mkdirSync } from "node:fs";

for (const service of ["core", "commerce"]) {
  mkdirSync(`dist/${service}`, { recursive: true });
  cpSync(`src/${service}/schema.d.ts`, `dist/${service}/schema.d.ts`);
}
