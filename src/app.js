const express = require("express")
const connectionDB = require("./config/database")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const http = require("http")
const { Server } = require("socket.io")
const sendMessageService = require("./utils/sendMessage")
const authRouter = require("./routes/auth")
const profileRouter = require("./routes/profile")
const connectionRouter = require("./routes/request")
const userRouter = require("./routes/user")
const messageRouter = require("./routes/message")
const adminRouter = require("./routes/admin")

const startServer = async () => {
  try {
    await connectionDB()
    console.log("Database connection established")

    const app = express()

    app.use(
      cors({
        origin: true,
        credentials: true, // allow cookies
      }),
    )
    app.use(express.json()) // this is a middleware for all the routes => json->JS Object
    app.use(cookieParser())
    app.get("/", (req, res) => {
      res.json({
        message: "Hello Ji, this is live",
      })
    })
    app.use("/", authRouter)
    app.use("/", profileRouter)
    app.use("/", connectionRouter)
    app.use("/", userRouter)
    app.use("/", messageRouter)
    app.use("/", adminRouter)

    const server = http.createServer(app)

    server.listen(7744, () => {
      console.log("Listening on port 7744 ....")
    })
  } catch (error) {
    console.log("ERROR DB Connection lost , ", error)
  }
}
startServer()

// app.listen(7744, () => {
//   console.log("Listening on port 7744 ....")
// })
