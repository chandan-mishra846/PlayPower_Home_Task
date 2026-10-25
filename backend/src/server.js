import dotenv from "dotenv";
import { createApp } from "./app.js";
import { createRepository } from "./persistence/createRepository.js";
import { createServices } from "./services/index.js";
import { assertAuthConfig, jwtSecret } from "./utils/tokens.js";
import { scrubSecrets } from "./utils/httpError.js";

dotenv.config();

const port = Number(process.env.PORT || 4000);

try {
  assertAuthConfig();
  jwtSecret();
  const repository = await createRepository();
  const app = createApp(createServices(repository));
  const server = app.listen(port, () => {
    console.log(`API listening on http://localhost:${port}`);
  });
  server.on("error", (error) => {
    const message = error.code === "EADDRINUSE" ? `Port ${port} is already in use.` : error.message;
    console.error(scrubSecrets(message || "Server failed to start"));
    process.exit(1);
  });
} catch (error) {
  console.error(scrubSecrets(error.message || "Server failed to start"));
  process.exit(1);
}
