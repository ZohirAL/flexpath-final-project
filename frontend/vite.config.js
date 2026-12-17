// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
//   server: {
//     proxy: {
//       "/api": {
//         target: "http://localhost:8080/",
//         changeOrigin: false,
//         secure: false,
//         ws: true,
//         configure: (proxy, _options) => {
//           proxy.on("error", (err, _req, _res) => {
//             console.log("proxy error", err);
//           });
//           proxy.on("proxyReq", (proxyReq, req, _res) => {
//             console.log("Sending Request to the Target:", req.method, req.url);
//           });
//           proxy.on("proxyRes", (proxyRes, req, _res) => {
//             console.log(
//               "Received Response from the Target:",
//               proxyRes.statusCode,
//               req.url
//             );
//           });
//         },
//       },
//     },
//   },
// });
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backend = "http://localhost:8080";

const logProxy = (proxy) => {
  proxy.on("error", (err) => console.log("proxy error", err));
  proxy.on("proxyReq", (_proxyReq, req) =>
    console.log("Sending request to target:", req.method, req.url),
  );
  proxy.on("proxyRes", (proxyRes, req) =>
    console.log("Received response from target:", proxyRes.statusCode, req.url),
  );
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/auth": { target: backend, changeOrigin: false, configure: logProxy },
      "/api/recipes": { target: backend, changeOrigin: false, configure: logProxy },
      "/api/cookbooks": { target: backend, changeOrigin: false, configure: logProxy }
    },
  },
});
