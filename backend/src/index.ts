import { createServer } from "node:http";
import { app } from "./app";
import { env } from "./config/env";
import { initSocket } from "./realtime/socket";

const server = createServer(app);
initSocket(server);

server.listen(env.PORT, () => {
  console.log(`[backend] listening on http://localhost:${env.PORT}`);
});
