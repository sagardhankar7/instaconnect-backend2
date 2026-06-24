const mongoose = require("mongoose")
const validator = require("validator")

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      maxLength: 50, // DB Level Validation
      required: true,
    },
    lastName: {
      type: String,
      maxLength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      maxLength: 50,
      validate(value) {
        const check = validator.isEmail(value)
        if (!check) throw new Error("Invalid Email")
      },
    },
    password: {
      type: String,
      required: true,
      maxLength: 100,
      validate(value) {
        const check = validator.isStrongPassword(value)
        if (!check) throw new Error("Enter a strong password")
      },
    },
    gender: {
      type: String,
      validate(value) {
        if (!["male", "female", "others"].includes(value)) {
          throw new Error("Gender data is not valid")
        }
      },
    },
    photoUrl: {
      type: String,
      default:
        "https://kristalle.com/wp-content/uploads/2020/07/dummy-profile-pic-1.jpg",
      maxLength: 500,
      validate(value) {
        const check = validator.isURL(value)
        if (!check) throw new Error("Invalid Url")
      },
    },
    about: {
      type: String,
      default: "This is default about added automatically",
      maxLength: 500,
    },
    skills: {
      type: [String],
      validate(value) {
        if (value.length > 10)
          throw new Error("Cannot Set Skills more than 10.")
      },
    },
    phone: {
      type: String,
      maxLength: 10,
    },
    age: {
      type: Number,
      min: 10,
    },
    strikes: {
      type: Number,
      default: 0,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  {
    timestamps: true,
  },
)

const UserModel = mongoose.model("User", userSchema)
module.exports = UserModel
