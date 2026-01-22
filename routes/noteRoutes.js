const express = require("express");
const Note = require("../model/Note"); 
const authMiddleware = require("../middleware/auth");

const router = express.Router();

/**
 * POST /api/notes
 * Create a new note that belongs to the logged-in user
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, content } = req.body;

    // Validate input (basic)
    if (!title || !content) {
      return res.status(400).json({ message: "title and content are required" });
    }

    // Create note and attach owner
    const newNote = await Note.create({
      title,
      content,
      user: req.user._id, // <-- ownership
    });

    return res.status(201).json(newNote);
  } catch (error) {
    console.error("CREATE NOTE ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * GET /api/notes
 * Return only notes owned by the logged-in user
 */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json(notes);
  } catch (error) {
    console.error("GET NOTES ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * PUT /api/notes/:id
 * Update a note only if the logged-in user owns it
 */
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    const { title, content } = req.body;

    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    // Ownership check
    if (note.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "User is not authorized to update this note" });
    }

    // Apply updates (only if provided)
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    const updatedNote = await note.save();
    return res.json(updatedNote);
  } catch (error) {
    console.error("UPDATE NOTE ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE /api/notes/:id
 * Delete a note only if the logged-in user owns it
 */
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ message: "Note not found" });
    }

    // Ownership check
    if (note.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "User is not authorized to delete this note" });
    }

    await note.deleteOne();
    return res.json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error("DELETE NOTE ERROR:", error);
    return res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;
