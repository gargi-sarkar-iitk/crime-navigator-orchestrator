const express = require("express");
const cors = require("cors");
const userRoutes = require("./routes/user.routes");
const authRoutes = require("./routes/auth.routes");
const rolesRoutes = require("./routes/roles.routes");
// const adminRoutes = require("./routes/admin.routes");
const app = express();
const db = require("./model/index");
const handlesListData = require("./model/handles.list");
const HandlesList = db.HandlesList;
const Role = db.role;

global.envConfig = {
    path: process.env.NODE_ENV === "production" ? ".env.production" : ".env.development",
};
require("dotenv").config(global.envConfig);

console.log("DB_HOST", process.env.DB_HOST);

db.mongoose
    .connect(`mongodb://${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    })
    .then(() => {
        console.log("Successfully connect to MongoDB.");
        initial();
        rolesInitials();
    })
    .catch((err) => {
        console.error("Connection error", err);
        process.exit();
    });

function initial() {
    HandlesList.estimatedDocumentCount((err, count) => {
        if (!err && count === 0) {
            handlesListData.forEach((handle) => {
                new HandlesList({
                    handleType: handle.name,
                    handleDesc: handle.desc,
                    handleTitle: handle.title,
                }).save((err) => {
                    if (err) {
                        console.log("error", err);
                    }

                    console.log("Added Handles in a Collection!");
                });
            });
        }
    });
}

function rolesInitials() {
    Role.estimatedDocumentCount((err, count) => {
        if (!err && count === 0) {
            new Role({
                name: "user",
            }).save((err) => {
                if (err) {
                    console.log("error", err);
                }

                console.log("added 'user' to roles collection");
            });

            new Role({
                name: "moderator",
            }).save((err) => {
                if (err) {
                    console.log("error", err);
                }

                console.log("added 'moderator' to roles collection");
            });

            new Role({
                name: "admin",
            }).save((err) => {
                if (err) {
                    console.log("error", err);
                }

                console.log("added 'admin' to roles collection");
            });
        }
    });
}

var corsOptions = {
    origin: "*",
};

app.use(cors(corsOptions));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use(userRoutes);
app.use(authRoutes);
app.use(rolesRoutes);

const PORT = process.env.PORT || 8082;

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception:", err);
    // Do not exit the process
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
    console.error("Unhandled Rejection at:", promise, "reason:", reason);
    // Do not exit the process
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`);
});
