const express = require("express")
const { adminOnly, userAuth } = require("../middlewares/auth")
const UserModel = require("../models/user")
const ConnectionRequestModel = require("../models/connectionRequest")
const { USER_SAFE_STRING } = require("../helpers/constants")
const router = express.Router()

router.get("/admin/getAll", userAuth, adminOnly, async (req, res) => {
  try {
    const users = await UserModel.find({})
    res.json({
      role: "admin",
      message: "All users list",
      data: users,
    })
  } catch (error) {
    res.status(400).json({
      message: "ERROR: ",
      data: error.message,
    })
  }
})

router.get("/admin/AllConnections", userAuth, adminOnly, async (req, res) => {
  try {
    const connections = await ConnectionRequestModel.find({})
      .populate("fromUserId", [...USER_SAFE_STRING, "email"])
      .populate("toUserId", [...USER_SAFE_STRING, "email"])
    res.json({
      role: "admin",
      message: "All connection list",
      data: connections,
    })
  } catch (error) {
    res.status(400).json({
      message: "ERROR: ",
      data: error.message,
    })
  }
})

router.post(
  "/admin/modifyConnectionToAccepted/",
  userAuth,
  adminOnly,
  async (req, res) => {
    const { connectionIds } = req.body
    try {
      const result = await ConnectionRequestModel.updateMany(
        { _id: { $in: connectionIds } },
        { $set: { status: "accepted" } },
      )
      res.json({
        message: "Connections updated successfully",
        modifiedCount: result.modifiedCount,
      })
    } catch (error) {
      res.status(400).json({
        message: error.message,
      })
    }
  },
)

module.exports = router
