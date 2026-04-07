import { env } from "./config/env";
import { app } from "./app";

app.listen(env.PORT, () => {
  console.log(`IronMind AI backend listening on http://localhost:${env.PORT}`);
});
