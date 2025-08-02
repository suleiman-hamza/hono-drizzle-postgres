import { Hono } from 'hono';
import { serve } from "@hono/node-server";

// Database Driver
import { Pool } from "pg";

// Drizzle ORM packages
import * as schema from "./db/schema";
import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";

// loads environment variables from `.env`, will be used later
// import * as dotenv from "dotenv";
// dotenv.config();

// create pool connection to database
const pool = new Pool({ 
	connectionString: process.env.DATABASE_URL
});

// initialize ORM client with schema types
const database = drizzle(pool, { schema });


// initialize web application
const app = new Hono();

app.get('/', (c) => {
  return c.text('Holy Hono')
})

// GET latest session under project name
app.get("/api/session/:name", async (c) => {
	const name = c.req.param("name") as string;
	
	// get latest session
	const latest = await database.query.sessions.findFirst({
		where: eq(schema.sessions.projectName, name),
		orderBy: [desc(schema.sessions.start)]
	});

	// return null if latest is undefined
	return c.json({ result: latest ?? null });
});

// POST create a new session under project name
app.post("/api/session/:name", async (c) => {
	const name = c.req.param("name") as string;
	
	// get latest session
	const latest = await database.query.sessions.findFirst({
		where: eq(schema.sessions.projectName, name),
		orderBy: [desc(schema.sessions.start)]
	});

	// if no session OR latest already has an end time, then create a new session
	// else end the current session
	if (!latest || latest.end !== null) {
		const result = await database
			.insert(schema.sessions)
			.values({ projectName: name })
			.returning();

		return c.json({ result: result[0] });
	}
	else {
		const updated = await database
			.update(schema.sessions)
			.set({ end: new Date })
			.where( eq(schema.sessions.id, latest.id) )
			.returning();
		
		return c.json({ result: updated[0] });
	}
});

serve(app)
export default app