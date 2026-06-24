const express = require("express")
const { userAuth } = require("../middlewares/auth")
const RequestOfConnection = require("../models/connectionRequest")
const User = require("../models/user")
const router = express.Router()

router.post("/request/send/:status/:toUserId", userAuth, async (req, res) => {
  try {
    const fromUserId = req.user._id
    const toUserId = req.params.toUserId
    const status = req.params.status

    if (fromUserId == toUserId) throw new Error("Cannot happen sender=receiver")

    const allowedStatus = ["ignored", "interested"]
    if (!allowedStatus.includes(status))
      throw new Error("Invalid Status type" + status)

    const toUser = await User.findById(toUserId)
    if (!toUser) throw new Error("ToUser Not Exist in DB")

    // To make this query fast, i have to make a compound index
    const existingConnectionRequest = await RequestOfConnection.findOne({
      $or: [
        { fromUserId: fromUserId, toUserId: toUserId },
        { fromUserId: toUserId, toUserId: fromUserId },
      ],
    })

    if (existingConnectionRequest) throw new Error("Connection already exist")

    const connectionRequest = new RequestOfConnection({
      fromUserId,
      toUserId,
      status,
    })

    const data = await connectionRequest.save()

    res.json({
      message: "Connection request sent successfully",
      data,
    })
  } catch (error) {
    res.status(400).send("ERROR: " + error.message)
  }
})

router.post(
  "/request/review/:status/:requestId",
  userAuth,
  async (req, res) => {
    try {
      const reqId = req.params.requestId
      const status = req.params.status

      //  toUserId must be logged in
      // request status = interested (= means must be)

      const allowedStatus = ["accepted", "rejected"]
      if (!allowedStatus.includes(status))
        throw new Error("Invalid Status type" + status)

      const acon = await RequestOfConnection.findOne({ _id: reqId })
      if (acon) {
        const loggedinUser = req.user
        if (loggedinUser._id.equals(acon.fromUserId))
          res.send("Cannot respond to own requests")
      }

      const connectionRequest = await RequestOfConnection.findOne({
        _id: reqId,
        toUserId: req.user._id,
        status: "interested",
      })

      if (!connectionRequest) throw new Error("Connection Request Not Found")

      connectionRequest.status = status
      await connectionRequest.save()
      res.json({
        message: "Connection request reviewed successfully",
        data: connectionRequest,
      })
    } catch (error) {
      res.status(400).send("ERROR: " + error.message)
    }
  },
)

module.exports = router
