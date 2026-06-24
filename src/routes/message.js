const express = require("express")
const { userAuth } = require("../middlewares/auth")
const router = express.Router()
const Message = require("../models/message")
const { USER_SAFE_STRING } = require("../helpers/constants")
const RequestOfConnection = require("../models/connectionRequest")
const sendMessageService = require("../utils/sendMessage")

router.get("/msg/:toUserId", userAuth, async (req, res) => {
  try {
    const loggedinUser = req.user
    const toUserId = req.params.toUserId
    const limit = parseInt(req.query.limit) || 10
    const page = parseInt(req.query.page) || 1
    const skip = (page - 1) * limit

    const messages = await Message.find({
      $or: [
        {
          fromUserId: loggedinUser._id,
          toUserId: toUserId,
        },
        {
          toUserId: loggedinUser._id,
          fromUserId: toUserId,
        },
      ],
    })
      .sort({ createdAt: -1 })
      .populate("fromUserId", USER_SAFE_STRING)
      .populate("toUserId", USER_SAFE_STRING)
    //   .skip(skip)
    //   .limit(limit)

    res.json({
      page,
      limit,
      messages,
    })
  } catch (error) {
    res.status(400).send(error.message)
  }
})

router.post("/msg/:toUserId", userAuth, async (req, res) => {
  try {
    const loggedinUser = req.user
    const fromUserId = loggedinUser._id
    const toUserId = req.params.toUserId
    const message = req.body?.message

    const dataToSend = await sendMessageService({
      fromUserId,
      toUserId,
      message,
    })

    res.json({ message: "message sent successfully", data: dataToSend })
  } catch (error) {
    res.status(400).send(error.message)
  }
})

module.exports = router
