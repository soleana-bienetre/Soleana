import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Exécute les fonctions Netlify avec `npm run dev` (l'admin en a besoin). */
function netlifyFunctionsDev(): Plugin {
  return {
    name: 'netlify-functions-dev',
    apply: 'serve',
    configureServer(server) {
      Object.assign(process.env, loadEnv(server.config.mode, server.config.root, ''));
      server.middlewares.use('/.netlify/functions', async (req, res) => {
        const name = (req.url ?? '').split('?')[0].slice(1);
        if (!/^[a-z][a-z-]*$/.test(name)) {
          res.statusCode = 404;
          return res.end();
        }
        try {
          const chunks: Uint8Array[] = [];
          for await (const chunk of req) chunks.push(chunk);
          const { handler } = await server.ssrLoadModule(`/netlify/functions/${name}.js`);
          const result = await handler({ httpMethod: req.method, headers: req.headers, body: Buffer.concat(chunks).toString() });
          res.writeHead(result.statusCode, result.headers);
          res.end(result.body);
        } catch (error) {
          server.config.logger.error(String(error));
          res.statusCode = 500;
          res.end();
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), netlifyFunctionsDev()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // React core — partagé entre tous les lazy chunks sans duplication
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router-dom/') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          // Supabase — lourd et stable, isolé en chunk dédié
          if (id.includes('node_modules/@supabase/')) {
            return 'vendor-supabase';
          }
          // Lucide icons — tree-shaked par Rollup, groupé pour éviter duplication
          if (id.includes('node_modules/lucide-react/')) {
            return 'vendor-lucide';
          }
        },
      },
    },
  },
});
