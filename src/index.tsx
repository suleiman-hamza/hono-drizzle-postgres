import { Hono } from 'hono';
import { serve } from "@hono/node-server";

// loads environment variables from `.env`, will be used later
// import * as dotenv from "dotenv";
// dotenv.config();

// initialize web application
const app = new Hono();

app.get('/', (c) => {
  return c.text('Hello Hono!')
})

serve(app)
export default app