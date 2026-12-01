import { defineConfig,loadEnv} from "vite"
import react from "@vitejs/plugin-react";
import path from "path"

export default defineConfig(({mode}) => {

    const env = loadEnv(mode,process.cwd(),'');
    const defineEnv:Record<string,string> = {};
    Object.keys(env).forEach(k => {
        defineEnv[`process.env.${k}`] = JSON.stringify(env[k])
    });
    return {
        plugins: [react()],
        resolve: {
            alias: {
            "@": path.resolve(__dirname, "./src"),
            },
        },
        server: {
            host: true,
            port: 3000,
            open: false,
        },
        build: {
            outDir: "build",
            sourcemap: true,
        },
        css: {
            devSourcemap: true,
        },
        publicDir: "public",
        define:defineEnv
    }
});