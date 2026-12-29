const mongoose = require("mongoose");
const userRef = { type: mongoose.Schema.Types.ObjectId, ref: "User" };

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    status: { type: String, enum: ["todo", "in-progress", "done"], default: "todo" },
    dueDate: Date,
    createdBy: { ...userRef, required: true },
    assignedTo: userRef,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema);