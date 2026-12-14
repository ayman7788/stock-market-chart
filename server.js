const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

// بيانات مبدئية للأسهم عشان الرسم يظهر من أول ثانية
let stocks = {
  AAPL: [182, 184, 183, 186, 188, 187, 190],
  GOOG: [140, 142, 141, 144, 143, 145, 147]
};

function generatePrices(base) {
  let current = base;
  return Array.from({ length: 7 }, () => {
    const change = (Math.random() - 0.45) * 4;
    current = Math.max(10, +(current + change).toFixed(2));
    return current;
  });
}

io.on("connection", (socket) => {
  socket.emit("init-stocks", stocks);

  socket.on("add-stock", (rawSymbol) => {
    const symbol = (rawSymbol || "").trim().toUpperCase();
    if (!symbol || stocks[symbol]) return;

    const startPrice = Math.floor(Math.random() * 200) + 50;
    stocks[symbol] = generatePrices(startPrice);
    io.emit("stocks-updated", stocks);
  });

  socket.on("remove-stock", (symbol) => {
    if (!stocks[symbol]) return;
    delete stocks[symbol];
    io.emit("stocks-updated", stocks);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});