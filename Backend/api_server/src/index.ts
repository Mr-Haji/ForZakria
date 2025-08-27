import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, '../../.env') });  // adjust path relative to your entry file
console.log('CWD:', process.cwd());
console.log('DIRNAME:', __dirname);
console.log('Mongo DB URI:', process.env.MONGO_URI);

import { startupTasks } from "@config/utils/startup";

async function main() {
  await startupTasks();
  const { app } = await import("./api/app");
  const { PORT } = await import("@config/linked/constants");
  const { startupLogs } = await import("@config/linked/utils");
  app.listen(PORT);
  startupLogs();
}

main().catch(console.error);

//
