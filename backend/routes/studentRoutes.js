
const express = require("express");
const router = express.Router();
const { check } = require("express-validator");

const {
  registerStudent,
  getStudent,
  getAllStudents,
  updateStudent,
  deleteStudent,
  csvStudent,
} = require("../controllers/studentController");

// ======================================
// REGISTER STUDENT
// POST /api/student/register-student
// ======================================

router.post(
  "/register-student",
  [
    check("name")
      .trim()
      .notEmpty()
      .withMessage("Student name is required."),

    check("cms_id")
      .trim()
      .isNumeric()
      .withMessage("CMS ID must contain only digits.")
      .bail()
      .isLength({ min: 6 })
      .withMessage("CMS ID must contain at least 6 digits."),

    check("room_no")
      .trim()
      .notEmpty()
      .withMessage("Room number is required."),

    check("batch")
      .trim()
      .matches(/^\d{4}$/)
      .withMessage("Batch must be a 4-digit year."),

    check("dept")
      .trim()
      .notEmpty()
      .withMessage("Department is required."),

    check("course")
      .trim()
      .notEmpty()
      .withMessage("Course is required."),

    check("email")
      .trim()
      .isEmail()
      .withMessage("Please enter a valid email address."),

    check("father_name")
      .trim()
      .notEmpty()
      .withMessage("Father name is required."),

    check("contact")
      .trim()
      .isNumeric()
      .withMessage("Contact must contain only digits.")
      .bail()
      .isLength({ min: 11, max: 11 })
      .withMessage("Contact number must contain exactly 11 digits."),

    check("address")
      .trim()
      .notEmpty()
      .withMessage("Address is required."),

    check("dob")
      .notEmpty()
      .withMessage("Date of birth is required.")
      .isISO8601()
      .withMessage("Enter a valid date of birth."),

    check("cnic")
      .trim()
      .isNumeric()
      .withMessage("CNIC must contain only digits.")
      .bail()
      .isLength({ min: 13, max: 13 })
      .withMessage("CNIC must contain exactly 13 digits."),

    check("hostel")
      .notEmpty()
      .withMessage("Hostel is required."),

    check("password")
      .isLength({ min: 8 })
      .withMessage("Password must contain at least 8 characters."),
  ],
  registerStudent
);

// ======================================
// GET STUDENT
// POST /api/student/get-student
// ======================================

router.post(
  "/get-student",
  [
    check("isAdmin")
      .exists()
      .withMessage("isAdmin is required."),

    check("token")
      .notEmpty()
      .withMessage("Valid token is required."),
  ],
  getStudent
);

// ======================================
// GET ALL STUDENTS
// POST /api/student/get-all-students
// ======================================

router.post(
  "/get-all-students",
  [
    check("hostel")
      .notEmpty()
      .withMessage("Hostel is required."),
  ],
  getAllStudents
);

// ======================================
// UPDATE STUDENT
// POST /api/student/update-student
// ======================================

router.post(
  "/update-student",
  [
    check("cms_id").notEmpty().withMessage("CMS ID is required."),
    check("room_no").notEmpty().withMessage("Room number is required."),
    check("batch").notEmpty().withMessage("Batch is required."),
    check("dept").notEmpty().withMessage("Department is required."),
    check("course").notEmpty().withMessage("Course is required."),
    check("email").isEmail().withMessage("Valid email is required."),
    check("father_name").notEmpty().withMessage("Father name is required."),
    check("contact").notEmpty().withMessage("Contact is required."),
    check("address").notEmpty().withMessage("Address is required."),
    check("dob").notEmpty().withMessage("Date of birth is required."),
    check("cnic").notEmpty().withMessage("CNIC is required."),
    check("user").notEmpty().withMessage("User is required."),
    check("hostel").notEmpty().withMessage("Hostel is required."),
  ],
  updateStudent
);

// ======================================
// DELETE STUDENT
// DELETE /api/student/delete-student
// ======================================

router.delete(
  "/delete-student",
  [
    check("id")
      .notEmpty()
      .withMessage("Student ID is required."),
  ],
  deleteStudent
);

// ======================================
// EXPORT STUDENTS CSV
// POST /api/student/csv
// ======================================

router.post(
  "/csv",
  [
    check("hostel")
      .notEmpty()
      .withMessage("Hostel is required."),
  ],
  csvStudent
);

module.exports = router;
