import { defineConfig } from "vite";
import path from "path";

const root = process.cwd();

const rawPort = process.env.PORT;
const port = rawPort ? Number(rawPort) : 5000;

const basePath = process.env.BASE_PATH ?? "/";

export default defineConfig({
  base: basePath,
  build: {
    outDir: path.resolve(root, "dist/public"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main:            path.resolve(root, "index.html"),
        shop:            path.resolve(root, "shop.html"),
        book:            path.resolve(root, "book.html"),
        auth:            path.resolve(root, "auth.html"),
        cart:            path.resolve(root, "cart.html"),
        donate:          path.resolve(root, "donate.html"),
        success:         path.resolve(root, "success.html"),
        dashboard:       path.resolve(root, "dashboard.html"),
        sellerDashboard: path.resolve(root, "seller/dashboard.html"),
        sellerListings:  path.resolve(root, "seller/listings.html"),
        sellerUpload:    path.resolve(root, "seller/upload.html"),
        sellerOrders:    path.resolve(root, "seller/orders.html"),
        sellerEarnings:  path.resolve(root, "seller/earnings.html"),
        adminIndex:      path.resolve(root, "admin/index.html"),
        adminUsers:      path.resolve(root, "admin/users.html"),
        adminBooks:      path.resolve(root, "admin/books.html"),
        adminOrders:     path.resolve(root, "admin/orders.html"),
        adminFinances:   path.resolve(root, "admin/finances.html"),
        adminSellers:    path.resolve(root, "admin/sellers.html"),
        adminReviews:    path.resolve(root, "admin/reviews.html"),
        adminCategories: path.resolve(root, "admin/categories.html"),
        adminSettings:   path.resolve(root, "admin/settings.html"),
      }
    }
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
  },
  plugins: [
    {
      name: "api-dev-middleware",
      configureServer(server) {
        server.middlewares.use("/api/create-payment", async (req, res) => {
          if (req.method === "OPTIONS") {
            res.setHeader("Access-Control-Allow-Origin", "*");
            res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS");
            res.setHeader("Access-Control-Allow-Headers", "Content-Type");
            res.writeHead(204); res.end(); return;
          }
          if (req.method !== "POST") {
            res.writeHead(405); res.end("Method not allowed"); return;
          }
          let body = "";
          req.on("data", (c) => { body += c; });
          req.on("end", async () => {
            const secretKey = process.env.PAYCHANGU_SECRET_KEY;
            if (!secretKey) {
              res.setHeader("Content-Type", "application/json");
              res.writeHead(500);
              res.end(JSON.stringify({ error: "PAYCHANGU_SECRET_KEY not set" }));
              return;
            }
            try {
              const payload = JSON.parse(body);
              const response = await fetch("https://api.paychangu.com/payment", {
                method: "POST",
                headers: {
                  "Accept": "application/json",
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${secretKey}`,
                },
                body: JSON.stringify({
                  tx_ref:       payload.tx_ref,
                  amount:       String(payload.amount),
                  currency:     payload.currency || "MWK",
                  email:        payload.email,
                  first_name:   payload.first_name || "Customer",
                  last_name:    payload.last_name  || "",
                  callback_url: payload.callback_url,
                  return_url:   payload.return_url,
                  customization: {
                    title:       payload.title       || "BookHive",
                    description: payload.description || "Book Purchase",
                  },
                  meta: { uuid: payload.tx_ref, response: "BookHive" },
                }),
              });
              const data = await response.json();
              res.setHeader("Content-Type", "application/json");
              if (!response.ok || data.status !== "success") {
                res.writeHead(400);
                res.end(JSON.stringify({ error: data.message || "Payment failed", raw: data }));
                return;
              }
              res.writeHead(200);
              res.end(JSON.stringify({
                status: "success",
                checkout_url: data.data?.checkout_url,
                tx_ref: data.data?.tx_ref || payload.tx_ref,
              }));
            } catch (err) {
              res.setHeader("Content-Type", "application/json");
              res.writeHead(500);
              res.end(JSON.stringify({ error: "Gateway error", details: err.message }));
            }
          });
        });
      },
    },
  ],
});
