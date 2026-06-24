const validator = require("validator")
// API Level Validation

const validateSignupData = (req) => {
  const { firstName, lastName, email, password } = req.body
  if (!firstName || !lastName) throw new Error("Name is not valid")
  else if (!validator.isEmail(email)) throw new Error("Email Not Valid")
  // else if (!validator.isStrongPassword(password))
  //   throw new Error("Password is not strong.")
}

const validateEditProfileData = (req) => {
  const allowedEditFields = [
    "firstName",
    "lastName",
    "email",
    "gender",
    "photoUrl",
    "about",
    "skills",
    "phone",
  ]

  const isEditAllowed = Object.keys(req.body).every((field) =>
    allowedEditFields.includes(field),
  )

  return isEditAllowed
}

module.exports = {
  validateSignupData,
  validateEditProfileData,
}
