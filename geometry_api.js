// ...existing code...
import express from "express";
import cluster from "cluster";
import os from "os";
import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

const PROTO_PATH = "./geometry.proto";
const packageDefinition = protoLoader.loadSync(PROTO_PATH);
const geometryProto = grpc.loadPackageDefinition(packageDefinition).geometry;

// Client gRPC
const client = new geometryProto.Geometry(
  "localhost:50051",
  grpc.credentials.createInsecure()
);

const app = express();
app.use(express.json());

// Endpoint utama
app.post("/geometry", (req, res) => {
  const { bentuk, parameter } = req.body;

  if (!bentuk || !parameter) {
    return res.status(400).json({ error: "Bentuk dan parameter harus diisi" });
  }

  const handleGrpc = (err, response) => {
    if (err) {
      console.error("gRPC error:", err);
      return res.status(500).json({ error: err.message || "gRPC error" });
    }
    return res.json(response);
  };

  switch (bentuk.toLowerCase()) {
    case "persegi":
      client.Persegi(parameter, handleGrpc);
      break;
    case "persegi_panjang":
      client.PersegiPanjang(parameter, handleGrpc);
      break;
    case "segitiga":
      client.Segitiga(parameter, handleGrpc);
      break;
    case "lingkaran":
      client.Lingkaran(parameter, handleGrpc);
      break;
    default:
      res.status(400).json({ error: "Bentuk tidak dikenali" });
  }
});

// Jalankan dengan maksimal 4 worker (atau jumlah CPU jika lebih sedikit)
const numCPUs = Math.min(os.cpus().length || 1, 4);
if (cluster.isPrimary) {
  console.log(`Master PID: ${process.pid}`);
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on("exit", (worker, code, signal) => {
    console.warn(`Worker ${worker.process.pid} keluar (code:${code}, signal:${signal}). Mem-fork worker baru.`);
    cluster.fork();
  });
} else {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () =>
    console.log(`Worker ${process.pid} ✅ API berjalan di port ${PORT}`)
  );
}
// ...existing code...