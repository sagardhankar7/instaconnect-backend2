# Auth Routes

- POST /signup
- POST /login
- POST /logout

# Profile Router

- GET /profile/view
- PATCH /profile/edit
- PATCH /profile/password

# Connection Request Router

- POST /request/send/interested/:userId
- POST /request/send/ignored/:userId
- POST /request/review/accepted/:requestId
- POST /request/review/rejected/:requestId

# User Router

- GET /user/connections ## To view all the connections of the user
- GET /user/requests ## To view all the connection requests ~(received only)
- GET /user/feed
