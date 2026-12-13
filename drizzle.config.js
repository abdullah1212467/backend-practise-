import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
    schema: "./src/model/*.js",
    out: "./drizzle",
    dialect: "postgresql",
    dbCredentials: {
        url: process.env.data_base_url,
    },
});
