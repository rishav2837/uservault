const { faker } = require("@faker-js/faker");
const mysql= require("mysql2");
const express=require("express");
const app=express();
const path=require("path");
const methodoverride=require("method-override");

app.use(methodoverride("_method")); 
app.use(express.urlencoded({extended: true}));
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"/views"));
app.use(express.static(path.join(__dirname, "public")));

// ✅ Use Railway-provided environment variables
const connection = mysql.createConnection({
  host: process.env.MYSQLHOST || "localhost",
  user: process.env.MYSQLUSER || "root",
  database: process.env.MYSQLDATABASE || "delta_app",
  password: process.env.MYSQLPASSWORD || "Ris@1234",
  port: process.env.MYSQLPORT || 3306,
});
let getRandomUser = ()=> {
  return [
    faker.string.uuid(),
    faker.internet.username(),
    faker.internet.email(),
    faker.internet.password(),
  ];
};

app.get("/",(req,res)=>{
  let q="select count(*) from user"
  try {
    connection.query(q, (err,result)=>{
    if(err) throw err;
    let count=result[0]["count(*)"];
    res.render("home.ejs",{count});
    })
  }  catch(err) {
    console.log(err);
    res.send("error");
  }
});

app.get("/user",(req,res)=>{
  let q="select * from user"
  try {
    connection.query(q, (err,result)=>{
    if(err) throw err;
    res.render("showuser.ejs",{result});
    })
  }  catch(err) {
    console.log(err);
    res.send("error");
  }
});

app.get("/user/:id/edit",(req,res)=> {
  let {id}=req.params;
  let q=`select * from user where id='${id}'`;

  try {
    connection.query(q, (err,result)=>{
    if(err) throw err;
    let user=result[0];
    res.render("edit.ejs",{user});
    })
  }  catch(err) {
    console.log(err);
    res.send("error");
  }
});

app.get("/user/add",(req,res)=>{
  res.render("new.ejs");
});

app.post("/user", (req,res)=>{
  let { username, email, password, password1 } = req.body;
  if(password!=password1) {
    return res.send("wrong password");
  }
  let id = faker.string.uuid();
  let q = `insert into user (id, username, email, password) values (?, ?, ?, ?)`;
  
  connection.query(q, [id, username, email, password], (err,result)=>{
    if(err) throw err;
    res.redirect("/user");
  });
});

app.delete("/user/:id",(req,res)=>{
  let {id}=req.params;
  let q=`delete from user where id='${id}'`;

  try {
    connection.query(q, (err,result)=>{
    if(err) throw err;
    res.redirect("/user");
    })
  }  catch(err) {
    console.log(err);
    res.send("error");
  }  
});

app.patch("/user/:id",(req,res)=>{
  let {id}=req.params;
  let {password: formpass,username: newusername}=req.body;
  let q=`select * from user where id='${id}'`;

  try {
    connection.query(q, (err,result)=>{
    if(err) throw err;
    let user=result[0];
    if(formpass!=user.password) {
      res.send("wrong password");
    }
    else {
      let q2=`update user set username='${newusername}' where id='${id}'`;
      connection.query(q2,(err,result)=>{
        if(err) throw err;
        res.redirect("/user");
      })
    }
    })
  }  catch(err) {
    console.log(err);
    res.send("error");
  }
});


// ✅ Railway provides PORT as env var
const PORT = process.env.PORT || 8080;
app.listen(PORT,()=>{
  console.log("listening to port 8080");
});

