const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  socket.on("join", (userId) => {
    socket.join(userId);
    console.log(`👤 User ${userId} joined room`);
  });
});

// Handle all webhook events from Maya
app.post("/webhook/payment", (req, res) => {
  const data = req.body;
  console.log("📩 Webhook received:", data);

  const userId = data.requestReferenceNumber || "user123"; // associate with real user later

  let message = "Unknown payment status";

  switch (data.status || data.paymentStatus) {
    case "PAYMENT_SUCCESS":
    case "COMPLETED":
      message = "✅ Payment successful!";
      break;
    case "PAYMENT_FAILED":
      message = "❌ Payment failed.";
      break;
    case "PAYMENT_CANCELLED":
      message = "🚫 Payment cancelled.";
      break;
    case "PAYMENT_EXPIRED":
    case "EXPIRED":
      message = "⏰ Payment expired.";
      break;
    default:
      message = `ℹ️ Status: ${data.status || data.paymentStatus}`;
  }

  // Emit to user’s room
  io.to("user123").emit("payment_update", {
    orderId: data.id,
    status: data.status,
    message,
  });

  res.status(200).send("Webhook processed");
});
server.listen(3000, () => console.log("🚀 Server running on port 3000"));
