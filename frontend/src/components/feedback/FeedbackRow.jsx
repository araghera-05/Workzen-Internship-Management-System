function FeedbackRow({
  feedback,
  index,
  deleteFeedback,
  setEditingIndex,
  role,
}) {
  const handleDelete = () => {
    const confirmDelete =
      window.confirm(
        `Delete "${feedback.title}"?`
      );

    if (!confirmDelete) return;

    deleteFeedback(feedback.id);
  };

  return (
    <tr className="border-b hover:bg-blue-50 hover:shadow-sm transition-all duration-300">

      {role === "Mentor" && (
        <td className="px-6 py-4">
          {feedback.intern_name}
        </td>
      )}

      <td className="px-6 py-4">
        {feedback.title}
      </td>

      <td className="px-6 py-4">
        <span className="text-yellow-500 text-lg">
          {"⭐".repeat(
            Number(feedback.rating)
          )}
        </span>
      </td>

      <td className="px-6 py-4">
        {feedback.created_at
          ? new Date(
              feedback.created_at
            ).toLocaleDateString()
          : "-"}
      </td>

      {role === "Mentor" && (
        <td className="px-6 py-4">

          <div className="flex gap-2">

            <button
              onClick={() =>
                setEditingIndex(index)
              }
             className="
px-4 py-2
bg-blue-600
hover:bg-blue-700
text-white
rounded-lg
font-medium
shadow-sm
hover:shadow-md
transition-all
duration-300
"
            >
              Edit
            </button>

            <button
              onClick={handleDelete}
              className="
px-4 py-2
bg-red-600
hover:bg-red-700
text-white
rounded-lg
font-medium
shadow-sm
hover:shadow-md
transition-all
duration-300
"
            >
              Delete
            </button>

          </div>

        </td>
      )}

    </tr>
  );
}

export default FeedbackRow;