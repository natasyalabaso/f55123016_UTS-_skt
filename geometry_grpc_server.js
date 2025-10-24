import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";

const PROTO_PATH = "./geometry.proto";
const packageDefinition = protoLoader.loadSync(PROTO_PATH);
const geometryProto = grpc.loadPackageDefinition(packageDefinition).geometry;

function persegi(call, callback) {
  const { sisi } = call.request;
  callback(null, { luas: sisi * sisi });
}

function persegiPanjang(call, callback) {
  const { panjang, lebar } = call.request;
  callback(null, { luas: panjang * lebar });
}

function segitiga(call, callback) {
  const { alas, tinggi } = call.request;
  callback(null, { luas: 0.5 * alas * tinggi });
}

function lingkaran(call, callback) {
  const { jariJari } = call.request;
  callback(null, { luas: Math.PI * jariJari * jariJari });
}

function main() {
  const server = new grpc.Server();
  server.addService(geometryProto.Geometry.service, {
    Persegi: persegi,
    PersegiPanjang: persegiPanjang,
    Segitiga: segitiga,
    Lingkaran: lingkaran,
  });
  server.bindAsync(
    "0.0.0.0:50051",
    grpc.ServerCredentials.createInsecure(),
    () => {
      console.log("Server gRPC berjalan di port 50051");
      server.start();
    }
  );
}

main();
