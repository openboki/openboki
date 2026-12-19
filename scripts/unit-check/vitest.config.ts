import { defineConfig } from "vitest/config";
import path from "node:path";

// make unit-checkの実行用。src/libのTypeScriptと.veliteを読むためにvitestを実行役に使う
const root = path.resolve(__dirname, "../..");
export default defineConfig({
  root,
  resolve: { alias: { "@": path.resolve(root, "src"), "#content": path.resolve(root, ".velite") } },
  test: { environment: "node", include: ["scripts/unit-check/report.ts"] },
});
