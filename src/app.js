import dotenv from "dotenv"
import express from "express";
import cookie from "cookie-parser"
import connectDB from "./db/dbConnect.js";
import errorHandler from "./middleware/errorMiddleware.js";
import authRoute from "./routes/authRoute.js";
import cors from "cors"
import passport from "passport";
import session from "express-session";
import "./config/passportConfig.js"
dotenv.config({
    path:'./.env'
})
const app = express();

app.get("/", (req, res) => {
  res.send("Hello World");
});

const corsOptions = {
origin: ["http://localhost:6000"],
credentials: true,
}

app.use(cors(corsOptions))
app.use(errorHandler)
app.use(express.json({limit:"100mb"}));
app.use(express.urlencoded({limit: "100mb", extended: true}));
app.use(session({
  secret:process.env.SESSION_SECRET || "secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 60000 * 60 // 1 hour
  }
}))
app.use(cookie())
app.use(passport.initialize())
app.use(passport.session())

// Routes
app.use('/api/v1/auth', authRoute)


const port = process.env.PORT || 6000;

const start = async () => {
  await connectDB();
  app.listen(port, () => console.log(`Running on server ${port}`));
};

start();


