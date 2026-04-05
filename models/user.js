// models/user.js
const mongoose = require("mongoose");
let passportLocalMongoose = require("passport-local-mongoose");

const Schema = mongoose.Schema;

// Handle CJS/ESM interop – some builds export { default: fn }
if (
  passportLocalMongoose &&
  typeof passportLocalMongoose === "object" &&
  passportLocalMongoose.default
) {
  passportLocalMongoose = passportLocalMongoose.default;
}

if (typeof passportLocalMongoose !== "function") {
  throw new Error(
    "passport-local-mongoose is not a function. Got type: " +
      typeof passportLocalMongoose
  );
}

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  // username & password fields are added by passport-local-mongoose
});

userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User", userSchema);
