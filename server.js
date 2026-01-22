require("dotenv").config();

const express = require("express");

require("./config/connection");

const userRoutes = require("./routes/userRoutes");
const noteRoutes = require("./routes/noteRoutes");


const PORT = process.env.PORT || 3001;

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server is running and MongoDB is connected");
});

app.use("/api/users", userRoutes);
app.use("/api/notes", noteRoutes);


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
