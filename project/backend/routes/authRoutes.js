const express = require("express");
const router = express.Router();
const AuthController = require("../controllers/authController");
const authModel = require("../models/authModel");

const checkAuthenticatedUser  = require("../middlewares/authMiddlewares");

router.post("/user/register", AuthController.userRegistration);
router.post("/user/login", AuthController.userLogin);
router.post("/user/logout", AuthController.userLogout);

router.get("/get/category", checkAuthenticatedUser, AuthController.getNewCategory);

module.exports = router;