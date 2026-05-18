const express = require('express');
const { Pool } =require('pg');
const app = express();
app.use(express.json());
const cors = require('cors');
const Cryptojs=require('crypto-js');
app.use(cors());
const jwt = require('jsonwebtoken');
require('dotenv').config();
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'Deebs$1234',
    port: 5432
});
const Port = 3000;

app.post('/save', async (req, res) => {
    try {
        const insertdata = [];
        const taskData = req.body;
        console.log(taskData);
        for (const tasks of taskData) {
            const data = await pool.query(
                `Insert into todolist(date,"taskName","desc","dueDate",time,status) values
($1,$2,$3,$4,$5,$6) returning *`, [tasks.date, tasks.taskName, tasks.desc,
            tasks.dueDate, tasks.time, tasks.status]);
            insertdata.push(data.rows[0]);
        }
        res.json({
            message: "Task Added Succesfully",
            data: insertdata
        });
    }
    catch (err) {
        console.log(err.message);
        res.status(500).json({
            error: err.message
        });
    }
});

app.get('/', async (req, res) => {
    try {
        const data = await pool.query(`Select * from todolist`);
        res.json({
            message: "Task Get Succesfully",
            data: data.rows
        });
    }
    catch (err) {
        console.log(err.message);
        res.status(500).json({
            error: err.message
        });
    }
});

app.put('/updatestatus/:id',async(req,res)=>{
    const {status}=req.body;
    const {id}=req.params;
    try{
        const data=await pool.query(`Update todolist set status=$1 where id=$2 returning *`,[status,id]);
        res.json({
            message:"Task UpdateSuccesfully",
            data:data.rows
        });
    }
    catch(err){
        console.log(err.message);
        res.status(500).json({
            error:err.message
        });
    }
});

app.delete('/delete/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const data = await pool.query(`Delete from todolist where id=$1`, [id]);
        res.json({
            message: "Deleted Successfully"
        });
    }
    catch (err) {
        console.log(err.message);
        res.status(500).json({
            error: err.message
        });
    }
});

app.post('/signup',async(req,res)=>{
    try{
        const {userName,email,phoneNo,password}=req.body;
        const hashedpass=Cryptojs.AES.encrypt(password,process.env.SECRET_KEY).toString();
        const data=await pool.query(`Insert into "userMaster" ("userName",email,"phoneNo",password) values ($1,$2,$3,$4) Returning *`,[
            userName,email||null,phoneNo||null,hashedpass]);
            res.json({
                message:"User Added",
                data:data
            });
    }
    catch(err){
        console.log(err.message);
          if (err.constraint === 'phoneNo_unique') {

    return res.status(400).json({
      message: 'Phone number already exists'
    });

  }

  if (err.constraint === 'email_unique') {

    return res.status(400).json({
      message: 'Email already exists'
    });

  }

  if (err.constraint === 'userName_unique') {

    return res.status(400).json({
      message: 'Username already exists'
    });

  }

    }
});

app.get('/login',async(req,res)=>{
    try{
        const{userName,password}=req.query;
        const data=await pool.query(`Select * from "userMaster" where "userName"=$1`,[userName]);
       if(data.rows.length <= 0){
            return res.status(400).json({
                message:"User Not Found"
            });
        }
       const user=data.rows[0];
const encryptpass=Cryptojs.AES.decrypt(user.password,process.env.SECRET_KEY);
const passwordencrypt=encryptpass.toString(Cryptojs.enc.Utf8);
//console.log(passwordencrypt);
//console.log(password);
if(passwordencrypt!==password){
    return res.status(400).json({
        message:"Password Incorrect"
    });
}
const token = jwt.sign(
            {
                userId: user.uid,
                userName: user.userName
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );
    return res.status(200).json({
        message:"Login Successful",
        token:token
    });

    }
    catch(err){
        console.log(err.message);
    }
});

app.put("/updateassign/:id", async (req, res) => {

  const { id } = req.params;

  const { assignedto } = req.body;

  try {

    await pool.query(
      `
      UPDATE todolist
      SET assignedto = $1
      WHERE id = $2
      `,
      [assignedto, id]
    );

    res.json({
      message: "Assigned User Updated"
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      error: err.message
    });

  }

});

app.listen(Port, () => {
    console.log(`Server Running at ${Port}`);
});