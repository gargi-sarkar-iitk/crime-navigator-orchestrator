const router = require("express").Router();

const { checkDuplicateUsernameOrEmail } = require("../middleware/verifyUser");

const { signUp, signIn, removeUser } = require("../controller/auth.controller");

router.post("/sign-up", checkDuplicateUsernameOrEmail, signUp);

router.post("/sign-in", signIn);

// router.post("/removeUser", verifyToken, removeUser);

module.exports = router;
