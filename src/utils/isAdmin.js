const isAdmin = (email) => {
    const admins = process.env.ADMIN_EMAILS.split(",")
    // console.log(admins)
    return admins.includes(email)
}

module.exports = isAdmin