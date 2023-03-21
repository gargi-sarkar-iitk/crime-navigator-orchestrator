const express = require("express");
const cors = require("cors");
const userRoutes = require("./routes/user.routes");
// const adminRoutes = require("./routes/admin.routes");
const app = express();
require("dotenv").config();
const db = require("./model/index");

db.mongoose
  .connect(
    `mongodb://${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
    {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  )
  .then(() => {
    console.log("Successfully connect to MongoDB.");
    // initial();
  })
  .catch((err) => {
    console.error("Connection error", err);
    process.exit();
  });

// function initial() {
//   Layer.estimatedDocumentCount((err, count) => {
//     if (!err && count === 0) {
//       new Layer({
//         name: "user",
//       }).save((err) => {
//         if (err) {
//           console.log("error", err);
//         }

//         console.log("added 'Layer' to Layers collection");
//       });
//     }
//   });
// }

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
