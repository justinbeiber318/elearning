const express = require("express");
const router = express.Router();
const userController = require("../controllers/user.controller");

router.get("/mentors", userController.getMentorsOverview);
router.get("/mentors/:id", userController.getMentorDetail);
router.get("/", userController.getAllUsers);
router.get("/students", userController.getStudents);
router.put("/:id/role", userController.updateUserRole);
router.delete("/:id", userController.deleteUser);

module.exports = router;
