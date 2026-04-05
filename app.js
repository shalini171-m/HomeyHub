
if(process.env.NODE_ENV != "production") {
    require('dotenv').config();
}
const express=require('express');
const app=express();
const mongoose=require('mongoose');
// const MONGO_URL='mongodb://127.0.0.1:27017/wanderlust';
const dbURL=process.env.ATLASDB_URL;

const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const ExpressError=require('./utils/ExpressError.js');
const session = require('express-session');
const MongoStore = require('connect-mongo')(session);


const flash=require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('./models/user.js');

const listingRouter=require('./routes/listing.js');
const reviewRouter=require('./routes/review.js');
const userRouter=require('./routes/user.js');

main().then(()=>{
    console.log('connected to mongo');
}).catch(err=>{
    console.log(err)
});
async function main() {
    await mongoose.connect(dbURL);
}
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));




const store = new MongoStore({
  mongooseConnection: mongoose.connection,  // reuse the existing mongoose connection
  ttl: 24 * 60 * 60 * 7,                    // 7 days in seconds (optional)
});

store.on("error", (err) => {
  console.log("error in mongo session store", err);
});

const sessionOptions = {
  store,
  secret: "mysupersecretcode",
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
    maxAge: 1000 * 60 * 60 * 24 * 7,
    httpOnly: true,
  },
};





// app.get('/',(req,res)=>{
//     res.send('hi i am root');
// });




app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

// ✅ REAL STRATEGY (no fake, no extra passport.use)
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
     res.locals.currUser = req.user;     
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    console.log(res.locals.success);
    next();
});


// app.get("/demouser", async (req, res) => {
//   let fakeUser = new User({
//     email: "student@gmail.com",
//     username: "delta-student",
//   });
//   let registeredUser = await User.register(fakeUser, "helloworld");
//   res.send(registeredUser);
// });


app.use("/listings",listingRouter);
app.use("/listings/:id/reviews",reviewRouter);
app.use("/",userRouter);



  


// app.get("/testListing",async(req,res)=>{
//     let sampleListing=new Listing({
//         title:"My new villa",
//         description:"By the beach",
//         price:1200,
//         location:"calangunte, goa",
//         country:"India",
//     });
//     await sampleListing.save();
//     console.log("saved successfully");
//     res.send("successfull testing");
// });



app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});

app.use((err, req, res, next) => {
  console.error("ERROR HANDLER HIT:", err);

  if (res.headersSent) {
    // If headers are already sent, delegate to default Express error handler
    return next(err);
  }

  const { statusCode = 500 } = err;
  if (!err.message) err.message = "Something went wrong";
  res.status(statusCode).render("error", { err });
});



app.listen(8080,()=>{
    console.log('server is running on port 8080');
});


