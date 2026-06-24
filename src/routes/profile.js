const express = require("express")
const { userAuth, adminOnly } = require("../middlewares/auth")
const { validateEditProfileData } = require("../helpers/validation")
const UserModel = require("../models/user")
const router = express.Router()

router.get("/profile/view", userAuth, async (req, res) => {
  try {
    const user = req.user
    const isAdmin = req.isAdmin

    if (isAdmin) {
      return res.json({
        role: "admin",
        data: req.user,
      })
    }
    res.json({
      role: "user",
      data: req.user,
    })
  } catch (error) {
    console.log(error)
  }
})

router.patch("/profile/edit", userAuth, async (req, res) => {
  try {
    if (!validateEditProfileData(req)) throw new Error("Edit Not Allowed")

    const user = req.user

    Object.keys(req.body).every((key) => (user[key] = req.body[key]))
    // New:
    // Todo: New Concept
    await user.save()
    console.log(
      user,
      new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    )
    // res.send(user)
    res.json({
      data: user,
      message: "data sent successfully.",
    })
  } catch (error) {
    console.log(
      error.message,
      new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    )
    res.status(400).send(error.message)
  }
})

router.delete("/profile/user", userAuth, adminOnly, async (req, res) => {
  const userId = req.body.userId
  console.log(userId)
  console.log(req.user._id)
  if (userId === req.user._id.toString())
    return res.json({ message: "Can't Delete Yourself ." })
  try {
    const user = await UserModel.findByIdAndDelete(userId)
    res.send("user deleted successfully")
  } catch (error) {
    res.status(400).send("Something went wrong")
  }
})

module.exports = router
