import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import User from "../models/userModel.js";

passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await User.findOne({ username });
      if (!user) return done(null, false, { message: "User not found" });

      const isMatch = await user.isPasswordCorrect(password);

      if (isMatch) return done(null, user);
      else return done(null, false, { message: "Incorrect password" });
    } catch (error) {
      return done(error);
    }
  })
);

passport.serializeUser((user, done) => {
  console.log("We are in serialize user");
  done(null, user._id);
});

passport.deserializeUser(async (_id, done) => {
try {
      console.log("We are in deserialize user");
      const user = await User.findById(_id)
      done(null, user)
} catch (error) {
    done(error)
}
});
