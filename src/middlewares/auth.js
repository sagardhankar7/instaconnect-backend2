const jwt = require("jsonwebtoken")
const User = require("../models/user")
const isAdmin = require("../utils/isAdmin")
require("dotenv").config()

const userAuth = async (req, res, next) => {
  //   Read the token from cookie
  try {
    const { token } = req.cookies
    if (!token) throw new Error("Token Is Not Valid...")
    // verify the token
    const decodedObj = await jwt.verify(token, process.env.JWT_SECRET)
    // console.log(decodedObj)
    // find the user
    const { _id } = decodedObj
    const user = await User.findById({ _id })
    // console.log(user)
    if (user) {
      req.user = user
      req.isAdmin = isAdmin(user.email) // Flag for Admin in the middleware
      next()
    } else throw new Error("User Not Found")
  } catch (error) {
    res.status(400).send("User Auth Failed"+error.message)
  }
}

const adminOnly = async (req, res, next) => {
  if (req.isAdmin) next()
  else return res.status(403).send("Access Denied ! ")
}

module.exports = { userAuth, adminOnly }
