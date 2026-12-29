const router = require("express").Router();
const Task = require("./Task");
const User = require("./User");
const Notification = require("./Notification");

router.use(require("./middleware"));

async function notify(req, task, message) {
  const io = req.app.get("io");
  io.emit("tasks:changed");
  const ids = new Set([task.createdBy, task.assignedTo].filter(Boolean).map(String));
  ids.delete(req.user.id);
  for (const user of ids) {
    await Notification.create({ user, message });
    io.to(user).emit("notify", { message });
  }
}

const isAdmin = (req) => req.user.role === "admin";

router.get("/users", async (req, res) => {
  res.json(await User.find().select("name email"));
});

router.get("/notifications", async (req, res) => {
  res.json(await Notification.find({ user: req.user.id }).sort("-createdAt").limit(5));
});

router.get("/", async (req, res) => {
  const filter = isAdmin(req) ? {} : { $or: [{ createdBy: req.user.id }, { assignedTo: req.user.id }] };
  res.json(await Task.find(filter).populate("assignedTo createdBy", "name email"));
});

router.post("/", async (req, res) => {
  const { title, description, dueDate, assignedTo } = req.body;
  if (!title) return res.status(400).json({ message: "Title zaroori hai" });
  const task = await Task.create({ title, description, dueDate, assignedTo, createdBy: req.user.id });
  await notify(req, task, "Naya task mila: " + task.title);
  res.status(201).json(task);
});

router.put("/:id", async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task nahi mila" });
  const isOwner = isAdmin(req) || String(task.createdBy) === req.user.id;
  if (!isOwner && String(task.assignedTo) !== req.user.id)
    return res.status(403).json({ message: "Permission nahi hai" });
  const fields = isOwner ? ["title", "description", "status", "dueDate", "assignedTo"] : ["status"];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) task[f] = req.body[f];
  });
  await task.save();
  await notify(req, task, "Task update hua: " + task.title);
  res.json(task);
});

router.delete("/:id", async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task nahi mila" });
  if (!isAdmin(req) && String(task.createdBy) !== req.user.id)
    return res.status(403).json({ message: "Permission nahi hai" });
  await task.deleteOne();
  await notify(req, task, "Task delete hua: " + task.title);
  res.json({ message: "Task delete ho gaya" });
});

module.exports = router;