const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

exports.register = async (req, res) => {
  try {
    const {
      fullName,
      email,
      password,
      role,
    } = req.body;

    const userExists = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (userExists.rows.length > 0) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const newUser = await pool.query(
      `INSERT INTO users
      (full_name,email,password,role)
      VALUES($1,$2,$3,$4)
      RETURNING *`,
      [
        fullName,
        email,
        hashedPassword,
        role,
      ]
    );

   const user = newUser.rows[0];

delete user.password;

res.status(201).json({
  message: "User Registered",
  user,
});
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } =
      req.body;

    const result = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({
        message: "Invalid Email",
      });
    }

    const user = result.rows[0];

const userData = {
  id: user.id,
  full_name: user.full_name,
  email: user.email,
  role: user.role,
  created_at: user.created_at
};
    const isMatch =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid Password",
      });
    }

    const token = jwt.sign(
{
 id: user.id,
 email: user.email,
 role: user.role,
},
process.env.JWT_SECRET,
{
 expiresIn:"1d"
}
);

    res.json({
      token,
      user: userData,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
};