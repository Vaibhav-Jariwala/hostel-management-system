const { verifyToken } = require("../utils/auth");
const { validationResult } = require("express-validator");
const { Student, Hostel, User } = require("../models");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const Parser = require("json2csv").Parser;

const mongoUnavailable = () => mongoose.connection.readyState !== 1;

const findHostel = async (hostel) => {
  if (!hostel) return null;
  const value = typeof hostel === "string" ? hostel.trim() : hostel;

  if (mongoose.Types.ObjectId.isValid(value)) {
    const byId = await Hostel.findById(value);
    if (byId) return byId;
  }

  if (typeof value === "string") {
    return Hostel.findOne({ name: value });
  }

  return null;
};

const registerStudent = async (req, res) => {
  try {
    if (mongoUnavailable()) {
      return res.status(503).json({
        success: false,
        message: "MongoDB is disconnected. Student was not saved.",
      });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array(),
      });
    }

    const {
      name,
      cms_id,
      room_no,
      batch,
      dept,
      course,
      email,
      father_name,
      contact,
      address,
      dob,
      cnic,
      hostel,
      password,
    } = req.body;

    if (
      !name ||
      !cms_id ||
      !room_no ||
      !batch ||
      !dept ||
      !course ||
      !email ||
      !father_name ||
      !contact ||
      !address ||
      !dob ||
      !cnic ||
      !hostel ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "All student fields are required.",
      });
    }

    const shostel = await findHostel(hostel);
    if (!shostel) {
      return res.status(404).json({
        success: false,
        message: "Selected hostel not found in database.",
      });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanCnic = String(cnic).replace(/\D/g, "");
    const cleanContact = String(contact).replace(/\D/g, "");
    const cmsIdNumber = Number(cms_id);
    const roomNumber = Number(room_no);
    const batchNumber = Number(batch);

    const existingStudent = await Student.findOne({
      $or: [{ cms_id: cmsIdNumber }, { email: cleanEmail }, { cnic: cleanCnic }],
    });

    if (existingStudent) {
      let message = "Student CMS ID, email or CNIC already exists.";
      if (Number(existingStudent.cms_id) === cmsIdNumber) {
        message = "A student with this CMS ID already exists.";
      } else if (existingStudent.email === cleanEmail) {
        message = "A student with this email already exists.";
      } else if (existingStudent.cnic === cleanCnic) {
        message = "A student with this CNIC already exists.";
      }
      return res.status(400).json({ success: false, message });
    }

    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This email already has an account.",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      email: cleanEmail,
      password: hashedPassword,
      isAdmin: false,
    });

    try {
      const student = await Student.create({
        name: String(name).trim(),
        cms_id: cmsIdNumber,
        room_no: roomNumber,
        batch: batchNumber,
        dept: String(dept).trim(),
        course: String(course).trim(),
        email: cleanEmail,
        father_name: String(father_name).trim(),
        contact: cleanContact,
        address: String(address).trim(),
        dob,
        cnic: cleanCnic,
        user: user._id,
        hostel: shostel._id,
      });

      return res.status(201).json({
        success: true,
        message: "Student registered successfully.",
        student,
      });
    } catch (studentError) {
      await User.findByIdAndDelete(user._id);
      throw studentError;
    }
  } catch (error) {
    console.error("REGISTER STUDENT ERROR:", error);

    if (error && error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A student with this CMS ID, email or CNIC already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Student registration failed.",
    });
  }
};

const getStudent = async (req, res) => {
  try {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success, errors: errors.array() });
    }

    const { isAdmin } = req.body;

    if (isAdmin) {
      return res.status(400).json({ success, errors: "Admin cannot access this route" });
    }

    const { token } = req.body;
    const decoded = verifyToken(token);
    const student = await Student.findOne({ user: decoded.userId }).select("-password");

    if (!student) {
      return res.status(400).json({ success, errors: "Student does not exist" });
    }

    success = true;
    res.json({ success, student });
  } catch (err) {
    res.status(500).json({ success: false, errors: "Server error" });
  }
};

const getAllStudents = async (req, res) => {
  let success = false;
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success, errors: errors.array() });
  }

  let { hostel } = req.body;

  try {
    const shostel = await Hostel.findById(hostel);
    const students = await Student.find({ hostel: shostel.id }).select("-password");
    success = true;
    res.json({ success, students });
  } catch (err) {
    res.status(500).json({ success, errors: [{ msg: "Server error" }] });
  }
};

const updateStudent = async (req, res) => {
  let success = false;
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success, errors: errors.array() });
    }

    const {
      name,
      cms_id,
      room_no,
      batch,
      dept,
      course,
      email,
      father_name,
      contact,
      address,
      dob,
      cnic,
      hostel,
    } = req.body;

    const student = await Student.findOne({ cms_id });
    if (!student) {
      return res.status(400).json({ success, errors: [{ msg: "Student does not exist" }] });
    }

    student.name = name;
    student.cms_id = cms_id;
    student.room_no = room_no;
    student.batch = batch;
    student.dept = dept;
    student.course = course;
    student.email = email;
    student.father_name = father_name;
    student.contact = contact;
    student.address = address;
    student.dob = dob;
    student.cnic = cnic;
    student.hostel = hostel;

    await student.save();

    success = true;
    res.json({ success, student });
  } catch (err) {
    res.status(500).json({ success, errors: [{ msg: "Server error" }] });
  }
};

const deleteStudent = async (req, res) => {
  try {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success, errors: errors.array() });
    }

    const { id } = req.body;
    const student = await Student.findById(id).select("-password");

    if (!student) {
      return res.status(400).json({ success, errors: [{ msg: "Student does not exist" }] });
    }

    await User.findByIdAndDelete(student.user);
    await Student.deleteOne({ _id: student._id });

    success = true;
    res.json({ success, msg: "Student deleted successfully" });
  } catch (err) {
    res.status(500).json({ success, errors: [{ msg: "Server error" }] });
  }
};

const csvStudent = async (req, res) => {
  let success = false;
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success, errors: errors.array() });
    }

    const { hostel } = req.body;
    const shostel = await Hostel.findById(hostel);
    const students = await Student.find({ hostel: shostel.id }).select("-password");

    students.forEach((student) => {
      student.hostel_name = shostel.name;
      student.d_o_b = new Date(student.dob).toDateString().slice(4);
      student.cnic_no =
        student.cnic.slice(0, 5) + "-" + student.cnic.slice(5, 12) + "-" + student.cnic.slice(12);
      student.contact_no = "+92 " + student.contact.slice(1);
    });

    const fields = [
      "name",
      "cms_id",
      "room_no",
      "batch",
      "dept",
      "course",
      "email",
      "father_name",
      "contact_no",
      "address",
      "d_o_b",
      "cnic_no",
      "hostel_name",
    ];

    const parser = new Parser({ fields });
    const csv = parser.parse(students);

    success = true;
    res.json({ success, csv });
  } catch (err) {
    res.status(500).json({ success, errors: [{ msg: "Server error" }] });
  }
};

module.exports = {
  registerStudent,
  getStudent,
  updateStudent,
  deleteStudent,
  getAllStudents,
  csvStudent,
};
