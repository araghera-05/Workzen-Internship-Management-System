const pool = require("../config/db");

// Get Feedback
const getFeedbacks = async (req, res) => {
  try {

    let result;

    if (req.user.role === "Mentor") {

      result = await pool.query(`
        SELECT
          f.*,
          u.full_name AS intern_name
        FROM feedbacks f
        JOIN users u
          ON f.intern_id = u.id
        WHERE mentor_id = $1
        ORDER BY created_at DESC
      `, [req.user.id]);

    } else {

      result = await pool.query(`
        SELECT
          f.*,
          m.full_name AS mentor_name
        FROM feedbacks f
        JOIN users m
          ON f.mentor_id = m.id
        WHERE intern_id = $1
        ORDER BY created_at DESC
      `, [req.user.id]);

    }

    res.json(result.rows);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error"
    });

  }
};

// Add Feedback
const addFeedback = async (req, res) => {
  try {

    const mentorId = req.user.id;

    const {
      intern_id,
      title,
      message,
      rating,
    } = req.body;

    const result = await pool.query(
      `
      INSERT INTO feedbacks
      (
        mentor_id,
        intern_id,
        title,
        message,
        rating
      )
      VALUES ($1,$2,$3,$4,$5)
      RETURNING *
      `,
      [
        mentorId,
        intern_id,
        title,
        message,
        rating
      ]
    );

    res.status(201).json(
      result.rows[0]
    );

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error"
    });

  }
};

// Update Feedback
const updateFeedback = async (req, res) => {
  try {

    const { id } = req.params;

    const {
      title,
      message,
      rating,
    } = req.body;

    const result = await pool.query(
      `
      UPDATE feedbacks
      SET
      title=$1,
      message=$2,
      rating=$3
      WHERE id=$4
      RETURNING *
      `,
      [
        title,
        message,
        rating,
        id
      ]
    );

    res.json(result.rows[0]);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error"
    });

  }
};

// Delete Feedback
const deleteFeedback = async (req, res) => {
  try {

    const { id } = req.params;

    await pool.query(
      "DELETE FROM feedbacks WHERE id=$1",
      [id]
    );

    res.json({
      message:
        "Feedback Deleted"
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server Error"
    });

  }
};

module.exports = {
  getFeedbacks,
  addFeedback,
  updateFeedback,
  deleteFeedback,
};