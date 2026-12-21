const express=require("express");
const app =express();
const path=require("path");
const mongoose = require('mongoose');
const Chat=require("./models/chat.js");
const methodOverride = require("method-override");
const ExpressError=require("./ExpressError.js");


app.set("views",path.join(__dirname,"views"));
app.set("view engine","ejs");

app.use(express.static(path.join(__dirname,"public")));

app.use(express.urlencoded({extended:true}));
 
app.use(methodOverride("_method"));

main()
.then(()=>{
    console.log("connection successful");
})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/fakewhatsapp');

}

// let chat1= new Chat({
//     from:"adam",
//     to:"riya",
//     msg:"Send me yor notes",
//     created_at:new Date()
// })
// chat1.save()
// .then((res)=>{
//     console.log(res);
// }).catch((err)=>{
//     console.log(err);
// }); 



//index route
app.get("/chats" , async(req,res)=>{
    let chats = await Chat.find();
    console.log(chats);
    res.render("index.ejs",{chats});
})


//new route
app.get("/chats/new",(req,res)=>{
    throw new ExpressError(404,"page not found");
  res.render("new.ejs");  
})

//create route

app.post("/chats",async(req,res)=>{
    try{
    let {from,to,msg}=req.body;
    let newChat = new Chat({
        from: from,
        to: to,
        msg:msg,
        created_at:new Date(),
    });
     await newChat.save();
   
        console.log("chat was saved");
        res.redirect("/chats");
    }
    catch(err){
        console.log(err)
    }
});


//New show route
app.get("/chats/:id",async(req,res,next)=>{
    let {id}=req.params;
    let chat=await Chat.findById(id);
    if(!chat){
        next( new ExpressError(404,"chat not found"));
    }
    res.render("edit.ejs",{chat});
})


//edit route
app.get("/chats/:id/edit",async(req,res)=>{
    let {id}=req.params;
    let chat = await Chat.findById(id);

    res.render("edit.ejs",{chat});
})

//update route
app.put("/chats/:id",async(req,res)=>{
    let {id}=req.params;
    let {msg:newMsg}=req.body;
    let updatedChat = await Chat.findByIdAndUpdate(
        id,
        {msg:newMsg},
        {runValidators:true,new:true}
    );
   console.log(updatedChat);
   res.redirect("/chats");
})

//delete route
app.delete("/chats/:id",async(req,res)=>{
    let{id}=req.params;
    let deleted = await Chat.findByIdAndDelete(id);
    console.log(deleted);
    res.redirect("/chats");
})



// error handling middleware
app.use((err,req,res,next)=>{
    let{status=500,message="SOME ERROR OCCURRED"}=err;
    res.status(status).send(message);
})


app.get("/",(req,res)=>{
    res.send("working ");
})



app.listen(8080,()=>{
    console.log("Server is listening on port 8080");
})