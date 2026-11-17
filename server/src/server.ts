import app from "./app.js";

const port = Number(process.env.APP_PORT) || Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`Server running: http://localhost:${port}`);
});
