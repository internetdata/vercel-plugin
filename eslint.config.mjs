import { svc, typeChecked } from "@mslmio/eslint-config";

export default [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  ...svc,
  typeChecked(import.meta.dirname),
];
