import FeedbackRow from "./FeedbackRow";

const FeedbackTable = ({
  feedbacks,
  deleteFeedback,
  setEditingIndex,
  role,
}) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
      <div className="px-6 py-5 border-b">
  <div>
    <h2 className="text-xl font-bold text-gray-800">
      Feedback Records
    </h2>

    <p className="text-sm text-gray-500 mt-1">
      View mentor feedback and ratings
    </p>
  </div>
</div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              {role === "Mentor" && (
                <th className="px-4 py-3 text-left text-sm font-semibold">
                  Intern
                </th>
              )}

              <th className="px-4 py-3 text-left text-sm font-semibold">
                Title
              </th>

              <th className="px-4 py-3 text-left text-sm font-semibold">
                Rating
              </th>

              <th className="px-4 py-3 text-left text-sm font-semibold">
                Date
              </th>

              {role === "Mentor" && (
                <th className="px-4 py-3 text-center text-sm font-semibold">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody>
            {feedbacks.length === 0 ? (
              <tr>
                <td
                  colSpan={role === "Mentor" ? 5 : 3}
                  className="text-center py-10 text-gray-500"
                >
                 <div className="flex flex-col items-center justify-center py-8">
  <div className="text-5xl mb-2">💬</div>

  <p className="font-medium text-gray-600">
    No Feedback Available
  </p>

  <p className="text-sm text-gray-400">
    Mentor feedback will appear here
  </p>
</div>
                </td>
              </tr>
            ) : (
              feedbacks.map((feedback, index) => (
                <FeedbackRow
                  key={feedback.id}
                  feedback={feedback}
                  index={index}
                  deleteFeedback={deleteFeedback}
                  setEditingIndex={setEditingIndex}
                  role={role}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FeedbackTable;