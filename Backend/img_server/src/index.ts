import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(__dirname, '../../.env') });  // adjust path relative to your entry file
console.log('CWD:', process.cwd());
console.log('DIRNAME:', __dirname);
console.log('Mongo DB URI:', process.env.MONGO_URI);


console.log('TOKEN_SECRET=', process.env.TOKEN_SECRET);
import { TLS_PORT } from "@config/linked/constants";
import { startupTasks } from "@config/utils/startup";

async function main() {
  await startupTasks();
  const { app } = await import("./api/app");
  const { PORT } = await import("@config/linked/constants");
  const { startupLogs } = await import("@config/linked/utils");

  if (!["1", "true", "yes"].includes(process.env.USE_TLS + "")) {
    app.listen(PORT);
  } else {
    const https = await import("https");
    const fs = await import("fs");

    const options = {
      key: fs.readFileSync("/tls/tls.key"),
      cert: fs.readFileSync("/tls/tls.crt"),
    };

    const server = https.createServer(options, app);

    server.listen(TLS_PORT);
  }

  startupLogs();
}

main().catch(console.error);
