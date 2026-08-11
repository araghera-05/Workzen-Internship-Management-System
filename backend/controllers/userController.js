const pool = require("../config/db");

const getInterns = async (
  req,
  res
) => {
  try {

    const result =
      await pool.query(
        `
        SELECT
        id,
        full_name
        FROM users
        WHERE role='Intern'
        ORDER BY full_name
        `
      );

    res.json(
      result.rows
    );

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message:
        "Server Error"
    });

  }
};

module.exports = {
  getInterns
};