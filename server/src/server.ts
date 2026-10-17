import express from "express";

const app = express();

app.get("/", (_req, res) => {
  res.send("Test Express!");
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
