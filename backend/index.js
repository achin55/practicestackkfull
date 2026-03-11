require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

/* =========================
   Employee Schema
========================= */

const employeeSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  phone: {
    type: String,
    required: true
  },

  department: {
    type: String,
    required: true
  },

  designation: {
    type: String,
    required: true
  },

  salary: {
    type: Number,
    required: true,
    min: 0
  },

  dateOfJoining: {
    type: Date,
    required: true
  },

  employmentType: {
    type: String,
    enum: ["Full-time", "Part-time", "Contract"]
  },

  status: {
    type: String,
    enum: ["Active", "Inactive"],
    default: "Active"
  }
});

const Employee = mongoose.model("Employee", employeeSchema);

/* =========================
   CREATE EMPLOYEE
========================= */

app.post("/employees", async (req, res) => {
  try {
    const employee = new Employee(req.body);
    await employee.save();
    res.status(201).json(employee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/* =========================
   GET ALL EMPLOYEES
========================= */

app.get("/employees", async (req, res) => {
  try {
    const employees = await Employee.find();
    res.status(200).json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   GET EMPLOYEE BY ID
========================= */

app.get("/employees/:id", async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json(employee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   UPDATE EMPLOYEE
========================= */

app.put("/employees/:id", async (req, res) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json(employee);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/* =========================
   DELETE EMPLOYEE
========================= */

app.delete("/employees/:id", async (req, res) => {
  try {
    const employee = await Employee.findByIdAndDelete(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.status(200).json({ message: "Employee deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   SEARCH EMPLOYEE
========================= */

app.get("/employees/search", async (req, res) => {
  try {
    const { name, department } = req.query;

    const query = {};

    if (name) {
      query.fullName = { $regex: name, $options: "i" };
    }

    if (department) {
      query.department = { $regex: department, $options: "i" };
    }

    const employees = await Employee.find(query);

    res.status(200).json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =========================
   MongoDB + Server Start
========================= */

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("✅ MongoDB Connected");

    app.listen(process.env.PORT, () => {
      console.log(`🚀 Server running on port ${process.env.PORT}`);
    });

  } catch (error) {
    console.log("MongoDB Connection Error:", error);
  }
};

startServer();