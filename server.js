const express = require('express');
const { Pool } = require('pg');
const app = express();
app.use(express.json());
const cors = require('cors');
const Cryptojs = require('crypto-js');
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

app.put('/updatestatus/:id', async (req, res) => {
    const { status } = req.body;
    const { id } = req.params;
    try {
        const data = await pool.query(`Update todolist set status=$1 where id=$2 returning *`, [status, id]);
        res.json({
            message: "Task UpdateSuccesfully",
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

app.post('/signup', async (req, res) => {
    try {
        const { userName, email, phoneNo, password } = req.body;
        const hashedpass = Cryptojs.AES.encrypt(password, process.env.SECRET_KEY).toString();
        const data = await pool.query(`Insert into "userMaster" ("userName",email,"phoneNo",password) values ($1,$2,$3,$4) Returning *`, [
            userName, email || null, phoneNo || null, hashedpass]);
        res.json({
            message: "User Added",
            data: data
        });
    }
    catch (err) {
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

app.get('/login', async (req, res) => {
    try {
        const { userName, password } = req.query;
        const data = await pool.query(`Select * from "userMaster" where "userName"=$1`, [userName]);
        if (data.rows.length <= 0) {
            return res.status(400).json({
                message: "User Not Found"
            });
        }
        const user = data.rows[0];
        const encryptpass = Cryptojs.AES.decrypt(user.password, process.env.SECRET_KEY);
        const passwordencrypt = encryptpass.toString(Cryptojs.enc.Utf8);
        //console.log(passwordencrypt);
        //console.log(password);
        // console.log(Cryptojs.AES.encrypt('Test$12345', 'Deebs$1234').toString())
        if (passwordencrypt !== password) {
            return res.status(400).json({
                message: "Password Incorrect"
            });
        }
        if(user.status===3){
            return res.status(400).json({
                message:"This User Id is Blocked"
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
            message: "Login Successful",
            token: token
        });

    }
    catch (err) {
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
app.get('/user', async (req, res) => {
    try {
        const data = await pool.query(
            `
            SELECT 
                "uid",
                "userName",
                "email",
                "phoneNo",
                "status",
                "created_date",
                "updated_date"
            FROM "userMaster"
            ORDER BY "uid"
            `
        );
        res.json({
            message: "Users fetched successfully",
            data: data.rows
        });
    } catch (err) {
        console.log(err.message);
        res.status(500).json({
            error: err.message
        });
    }
});

app.put("/update/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const {
            userName,
            phoneNo,
            email,
            status
        } = req.body;
        const data = await pool.query(
            `
            UPDATE "userMaster"
            SET
                "userName" = $1,
                "phoneNo" = $2,
                "email" = $3,
                "status" = $4,
                "updated_date" = CURRENT_TIMESTAMP
            WHERE "uid" = $5
            RETURNING *
            `,
            [
                userName,
                phoneNo,
                email,
                status,
                id
            ]
        );
        res.json({
            message: "User Updated Successfully",
            data: data.rows
        });
    } catch (err) {
        console.log(err.message);
        res.status(500).json({
            error: err.message
        });
    }
});

app.put('/changepassword/:id', async (req, res) => {

    const { id } = req.params;

    const {
        oldPassword,
        newPassword
    } = req.body;

    try {

        const data = await pool.query(
            `
            SELECT *
            FROM "userMaster"
            WHERE "uid" = $1
            `,
            [id]
        );

        const user = data.rows[0];

        const decryptpass = Cryptojs.AES.decrypt(
            user.password,
            process.env.SECRET_KEY
        );

        const originalPassword =
            decryptpass.toString(Cryptojs.enc.Utf8);

        if (originalPassword !== oldPassword) {

            return res.status(400).json({
                message: 'Old Password Incorrect'
            });

        }
        if(user.status===3){
            return res.status(400).json({
                message:'Blocked User'
            });
        }

        const encryptNewPassword =
            Cryptojs.AES.encrypt(
                newPassword,
                process.env.SECRET_KEY
            ).toString();

        await pool.query(
            `
            UPDATE "userMaster"
            SET
                "password" = $1,
                "updated_date" = CURRENT_TIMESTAMP
            WHERE "uid" = $2
            `,
            [
                encryptNewPassword,
                id
            ]
        );

        res.json({
            message: 'Password Updated Successfully'
        });

    } catch (err) {

        console.log(err.message);

        res.status(500).json({
            error: err.message
        });

    }

});

app.put('/forgotpassword', async (req, res) => {

    try {

        const {
            type,
            value,
            password
        } = req.body;

        let data;

        if (type === 'email') {

            data = await pool.query(
                `
                SELECT *
                FROM "userMaster"
                WHERE email = $1
                `,
                [value]
            );

        } else {

            data = await pool.query(
                `
                SELECT *
                FROM "userMaster"
                WHERE "phoneNo" = $1
                `,
                [value]
            );

        }

        if (data.rows.length <= 0) {

            return res.status(400).json({
                message: 'User Not Found'
            });

        }
        if(data.rows[0].status===3){
            return res.status(400).json({
                message: 'User Blocked'
            });
        }

        const encryptedPassword =
            Cryptojs.AES.encrypt(
                password,
                process.env.SECRET_KEY
            ).toString();

        await pool.query(
            `
            UPDATE "userMaster"
            SET
                password = $1,
                updated_date = CURRENT_TIMESTAMP
            WHERE uid = $2
            `,
            [
                encryptedPassword,
                data.rows[0].uid
            ]
        );

        res.json({
            message: 'Password Changed Successfully'
        });

    } catch (err) {

        console.log(err.message);

        res.status(500).json({
            error: err.message
        });

    }

});

app.listen(Port, () => {
    console.log(`Server Running at ${Port}`);
});