import { useState, useEffect } from "react";
import { getInterns } from "../../services/authService";

function FeedbackForm({
  addFeedback,
  updateFeedback,
  feedbacks,
  editingIndex,
  setEditingIndex,
}) {
  const [interns, setInterns] = useState([]);

  const [feedback, setFeedback] = useState({
    intern_id: "",
    title: "",
    message: "",
    rating: "",
  });

  useEffect(() => {
    fetchInterns();
  }, []);

  const fetchInterns = async () => {
    try {
      const data = await getInterns();
      setInterns(data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (
      editingIndex !== null &&
      feedbacks[editingIndex]
    ) {
      setFeedback(
        feedbacks[editingIndex]
      );
    }
  }, [editingIndex, feedbacks]);

  const handleChange = (e) => {
    setFeedback({
      ...feedback,
      [e.target.name]:
        e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (
        editingIndex !== null
      ) {
        await updateFeedback(
          feedback.id,
          feedback
        );
      } else {
        await addFeedback(
          feedback
        );
      }

      setFeedback({
        intern_id: "",
        title: "",
        message: "",
        rating: "",
      });

      setEditingIndex(null);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">

      <h2 className="text-xl font-semibold mb-4">
        {editingIndex !== null
          ? "Edit Feedback"
          : "Mentor Feedback"}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4"
      >

        <select
          name="intern_id"
          value={
            feedback.intern_id
          }
          onChange={
            handleChange
          }
          className="border p-3 rounded-xl"
          required
        >
          <option value="">
            Select Intern
          </option>

          {interns.map(
            (intern) => (
              <option
                key={intern.id}
                value={intern.id}
              >
                {intern.full_name}
              </option>
            )
          )}
        </select>

        <input
          type="text"
          name="title"
          placeholder="Feedback Title"
          value={feedback.title}
          onChange={
            handleChange
          }
          className="border p-3 rounded-xl"
          required
        />

        <textarea
          name="message"
          placeholder="Feedback Message"
          value={feedback.message}
          onChange={
            handleChange
          }
          className="border p-3 rounded-xl"
          rows="4"
          required
        />

        <select
          name="rating"
          value={feedback.rating}
          onChange={
            handleChange
          }
          className="border p-3 rounded-xl"
          required
        >
          <option value="">
            Select Rating
          </option>

          <option value="1">
            ⭐ 1
          </option>

          <option value="2">
            ⭐⭐ 2
          </option>

          <option value="3">
            ⭐⭐⭐ 3
          </option>

          <option value="4">
            ⭐⭐⭐⭐ 4
          </option>

          <option value="5">
            ⭐⭐⭐⭐⭐ 5
          </option>

        </select>

        <button
          type="submit"
          className="
w-full
bg-gradient-to-r
from-blue-600
to-indigo-600
hover:from-blue-700
hover:to-indigo-700
text-white
py-4
rounded-xl
font-semibold
text-lg
shadow-md
hover:shadow-xl
transition-all
duration-300
"
        >
          {editingIndex !== null
            ? "Update Feedback"
            : "Submit Feedback"}
        </button>

      </form>

    </div>
  );
}

export default FeedbackForm;