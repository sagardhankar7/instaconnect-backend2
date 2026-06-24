const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
})

io.on("connection", (socket) => {
  console.log("User connected:", socket.id)
  // Join personal room

  socket.on("join", (userId) => {
    socket.join(userId)
  })

  // Handle message sending
  socket.on("sendMessage", async (data) => {
    try {
      const { fromUserId, toUserId, message } = data

      const savedMessage = await sendMessageService({
        fromUserId,
        toUserId,
        message,
      })

      // Send to both users
      io.to(toUserId).emit("receiveMessage", savedMessage)
      io.to(fromUserId).emit("receiveMessage", savedMessage)
    } catch (err) {
      socket.emit("errorMessage", err.message)
    }
  })

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id)
  })
})
