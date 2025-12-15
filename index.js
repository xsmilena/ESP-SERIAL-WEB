const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");
require("dotenv").config();

const HTTP_PORT = process.env.PORT || 3000;
const SERIAL_PATH = process.env.SERIAL_PATH || "COM5"; // ajuste aqui
const BAUD = parseInt(process.env.BAUD || "115200", 10);

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const port = new SerialPort({ path: SERIAL_PATH, baudRate: BAUD });
const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));

parser.on("data", (line) => {
  io.emit("serial-data", line.toString().trim());
  process.stdout.write(`[SERIAL] ${line}`);
});

port.on("open", () => console.log(`Serial aberta em ${SERIAL_PATH} @ ${BAUD}`));
port.on("error", (e) => console.error("Erro serial:", e.message));

io.on("connection", () => console.log("Navegador conectado"));

server.listen(HTTP_PORT, () => {
  console.log(`http://localhost:${HTTP_PORT}`);
});
