const express = require("express")

const router = express.Router()
const { validateSignupData } = require("../helpers/validation")
const bcrypt = require("bcrypt")
const User = require("../models/user")
const jwt = require("jsonwebtoken")
require("dotenv").config()

router.post("/signup", async (req, res) => {
  try {
    // API Level Validation
    validateSignupData(req)

    const { firstName, lastName, email, password } = req.body

    // Encrypt password
    const passwordHash = await bcrypt.hash(password, 10)
    console.log(passwordHash)

    // creating new instance of User model
    const user = new User({
      firstName,
      lastName,
      email,
      password: passwordHash,
    }) // creating new user with above data

    await user.save() // .save on user instance
    const token = await jwt.sign({ _id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    })
    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      sameSite: "lax"
    })
    // console.log("Data pushed successfully.")
    // res.send("user saved successfully")
    res.json({
      message: "user Signedup successfully",
      data: user,
    })
  } catch (error) {
    res.status(400).send("Error saving the user : " + error.message)
  }
})

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email: email })
    console.log(user)
    if (user) {
      const isPasswordValid = await bcrypt.compare(password, user.password)
      if (isPasswordValid) {
        const token = await jwt.sign(
          { _id: user._id },
          process.env.JWT_SECRET,
          {
            expiresIn: "7d",
          },
        )
        console.log(user, token)
        res.cookie("token", token, {
          httpOnly: true,
          secure: false,
          sameSite: "lax"
        })
        res.json({
          message: "user loggedin successfully",
          data: user,
        })
      } else throw new Error("Password is incorrect")
    } else throw new Error("User Not Found")
  } catch (error) {
    res.status(400).send("Something went wrong" + error.message)
  }
})

router.post("/logout", async (req, res) => {
  res.cookie("token", null, {
    expires: new Date(Date.now()),
  })
  res.send("Logout Successful")
})

module.exports = router
