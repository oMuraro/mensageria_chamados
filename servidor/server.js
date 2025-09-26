const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const amqp = require("amqplib");
const cors = require("cors"); 

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5174",
    methods: ["GET", "POST"]
  }
});

let chamados = [];
let canal;

async function conectarRabbit() {
  const conn = await amqp.connect("amqp://localhost");
  canal = await conn.createChannel();
  await canal.assertQueue("fila_chamados", { durable: true });

  canal.consume("fila_chamados", (msg) => {
    if (!msg) return;
    const chamado = JSON.parse(msg.content.toString());
    chamados.push(chamado);

    io.emit("novo_chamado", chamado);

    canal.ack(msg);
  });
}

app.post("/abrir-chamado", async (req, res) => {
  const { usuario, descricao } = req.body;
  if (!usuario || !descricao) {
    return res.status(400).json({ error: "Dados obrigatórios!" });
  }

  const chamado = {
    id: Date.now(),
    usuario,
    descricao,
    status: "aberto",
    criadoEm: new Date().toISOString()
  };

  canal.sendToQueue("fila_chamados", Buffer.from(JSON.stringify(chamado)), {
    persistent: true,
    contentType: "application/json"
  });

  res.json({ ok: true, chamado });
});

app.post("/fechar-chamado", (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: "ID do chamado obrigatório!" });

  const chamado = chamados.find(c => c.id === id);
  if (!chamado) return res.status(404).json({ error: "Chamado não encontrado!" });

  chamado.status = "fechado";

  io.emit("atualizar_chamado", chamado);

  res.json({ ok: true, chamado });
});

app.get("/chamados", (req, res) => {
  res.json(chamados);
});

io.on("connection", (socket) => {
  console.log("Cliente conectado");
  socket.emit("chamados_existentes", chamados);
});

server.listen(3001, () => {
  console.log("Servidor rodando em http://localhost:3001");
  conectarRabbit();
});
