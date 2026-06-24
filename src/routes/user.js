const express = require("express")
const { userAuth } = require("../middlewares/auth")
// const ConnectionRequestModel = require("../models/connectionRequest")
const RequestOfConnection = require("../models/connectionRequest")
const UserModel = require("../models/user")
const router = express.Router()

const USER_SAFE_STRING = [
  "firstName",
  "lastName",
  "photoUrl",
  "about",
  "skills",
]
// Get all pending connection requests for loggedin user
router.get("/user/requests", userAuth, async (req, res) => {
  try {
    const loggedinUser = req.user
    const connectionRequests = await RequestOfConnection.find({
      toUserId: loggedinUser._id,
      status: "interested",
    }).populate("fromUserId", [
      "firstName",
      "lastName",
      "photoUrl",
      "gender",
      "about",
      "skills",
    ])

    res.json({ message: "Data fetched successfully", data: connectionRequests })
  } catch (error) {
    res.status(400).send("ERROR: " + error.message)
  }
})

// Get all accepted connections
router.get("/user/connections", userAuth, async (req, res) => {
  try {
    const loggedinUser = req.user
    const connectionRequest = await RequestOfConnection.find({
      $or: [
        { toUserId: loggedinUser._id, status: "accepted" },
        { fromUserId: loggedinUser._id, status: "accepted" },
      ],
    })
      .populate("fromUserId", USER_SAFE_STRING)
      .populate("toUserId", USER_SAFE_STRING)

    res.json({ data: connectionRequest })
  } catch (error) {
    res.status(400).send("ERROR: " + error.message)
  }
})

router.get("/feed", userAuth, async (req, res) => {
  try {
    const loggedinUser = req.user
    let limit = parseInt(req.query.limit) || 10
    const page = parseInt(req.query.page) || 1
    limit = limit > 15 ? 15 : limit
    const skip = (page - 1) * limit

    // find all connection - sent or received
    const connectionRequest = await RequestOfConnection.find({
      $or: [{ fromUserId: loggedinUser._id }, { toUserId: loggedinUser._id }],
    }).select("fromUserId toUserId status")
    // .populate("fromUserId", SAFE_USER_STRING)
    // .populate("toUserId", SAFE_USER_STRING)

    const hideUserFromFeed = new Set()
    connectionRequest.forEach((connection) => {
      // what to add in hideUserFromFeed set , for connections having status=['ignored', 'accepted', 'rejected']
      // not to include for connnection having status = 'interested'

      if (connection.status != "interested") {
        hideUserFromFeed.add(connection.fromUserId.toString())
        hideUserFromFeed.add(connection.toUserId.toString())
      } else {
        if (connection.fromUserId.toString == loggedinUser._id.toString()) {
          hideUserFromFeed.add(connection.toUserId.toString())
        }
      }
    })

    // we have to show user's data only
    const user = await UserModel.find({
      _id: { $nin: Array.from(hideUserFromFeed) },
    })
      .select(USER_SAFE_STRING)
      .skip(skip)
      .limit(limit)

    res.send(user)
  } catch (error) {
    res.status(400).send("ERROR: " + error.message)
  }
})

module.exports = router
