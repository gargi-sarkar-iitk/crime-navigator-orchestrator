const express = require("express");
const cors = require("cors");
const userRoutes = require("./routes/user.routes");
// const adminRoutes = require("./routes/admin.routes");
const app = express();
require("dotenv").config();
// const db = require("./models");
// const dbConfig = require("./config/db.config");

// db.mongoose
//   .connect(`mongodb://${dbConfig.HOST}:${dbConfig.PORT}/${dbConfig.DB}`, {
//     useNewUrlParser: true,
//     useUnifiedTopology: true,
//   })
//   .then(() => {
//     console.log("Successfully connect to MongoDB.");
//     // initial();
//   })
//   .catch((err) => {
//     console.error("Connection error", err);
//     process.exit();
//   });

var corsOptions = {
  origin: "*",
};

app.use(cors(corsOptions));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(userRoutes);

const PORT = process.env.PORT || 8082;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}.`);
});
