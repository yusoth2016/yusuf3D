import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-50e9b341/health", (c) => {
  return c.json({ status: "ok" });
});

// Products endpoints
app.get("/make-server-50e9b341/products", async (c) => {
  try {
    const products = await kv.get("products") || [];
    return c.json({ products });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

app.post("/make-server-50e9b341/products", async (c) => {
  try {
    const newProduct = await c.req.json();
    const products = await kv.get("products") || [];
    products.unshift(newProduct); // Add to beginning
    await kv.set("products", products);
    return c.json({ success: true, product: newProduct });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

app.put("/make-server-50e9b341/products/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const updates = await c.req.json();
    const products = await kv.get("products") || [];
    const index = products.findIndex((p: any) => p.id === id);

    if (index === -1) {
      return c.json({ error: "Product not found" }, 404);
    }

    products[index] = { ...products[index], ...updates };
    await kv.set("products", products);
    return c.json({ success: true, product: products[index] });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

app.delete("/make-server-50e9b341/products/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const products = await kv.get("products") || [];
    const filtered = products.filter((p: any) => p.id !== id);
    await kv.set("products", filtered);
    return c.json({ success: true });
  } catch (error) {
    return c.json({ error: error.message }, 500);
  }
});

Deno.serve(app.fetch);