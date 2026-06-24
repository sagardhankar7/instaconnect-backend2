const Message = require("../models/message")
const RequestOfConnection = require("../models/connectionRequest")
const { USER_SAFE_STRING } = require("../helpers/constants")

const sendMessageService = async ({ fromUserId, toUserId, message }) => {
  const connectionRequest = await RequestOfConnection.findOne({
    $or: [
      { fromUserId: fromUserId, toUserId: toUserId, status: "accepted" },
      { fromUserId: toUserId, toUserId: fromUserId, status: "accepted" },
    ],
  })
  console.log(connectionRequest)
  if (!connectionRequest)
    throw new Error("Connection not accepted yet, cannot send message")
  // const message = req.body?.message
  if (!message) throw new Error("Empty message")

  const messageRequest = new Message({
    fromUserId,
    toUserId,
    message,
  })
  const data = await messageRequest.save()

  const dataToClient = await Message.findById(data._id)
    .populate("fromUserId", USER_SAFE_STRING)
    .populate("toUserId", USER_SAFE_STRING)

  return dataToClient
}

module.exports = sendMessageService
