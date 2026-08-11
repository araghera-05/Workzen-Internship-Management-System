import { useState, useEffect } from "react";
import DashboardLayout from "../layouts/DashboardLayout";
import FeedbackForm from "../components/feedback/FeedbackForm";
import FeedbackTable from "../components/feedback/FeedbackTable";

import {
  getFeedbacks,
  addFeedback,
  updateFeedback,
  deleteFeedback,
} from "../services/authService";

function Feedback() {
  const role =
    localStorage.getItem("role");

  const [feedbacks, setFeedbacks] =
    useState([]);

  const [editingIndex, setEditingIndex] =
    useState(null);

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const fetchFeedbacks = async () => {
    try {
      const data =
        await getFeedbacks();

      setFeedbacks(data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleAddFeedback =
    async (feedbackData) => {
      try {
        await addFeedback(
          feedbackData
        );

        fetchFeedbacks();
      } catch (error) {
        console.log(error);
      }
    };

  const handleDeleteFeedback =
    async (id) => {
      try {
        await deleteFeedback(id);

        fetchFeedbacks();
      } catch (error) {
        console.log(error);
      }
    };

  const handleUpdateFeedback =
    async (id, feedbackData) => {
      try {
        await updateFeedback(
          id,
          feedbackData
        );

        setEditingIndex(null);

        fetchFeedbacks();
      } catch (error) {
        console.log(error);
      }
    };

  return (
    <DashboardLayout>
      <h1 className="text-3xl font-bold mb-6">
        Feedback Management
      </h1>

      {role === "Mentor" && (
        <FeedbackForm
          addFeedback={
            handleAddFeedback
          }
          updateFeedback={
            handleUpdateFeedback
          }
          feedbacks={feedbacks}
          editingIndex={
            editingIndex
          }
          setEditingIndex={
            setEditingIndex
          }
        />
      )}

      <FeedbackTable
        feedbacks={feedbacks}
        deleteFeedback={
          handleDeleteFeedback
        }
        setEditingIndex={
          setEditingIndex
        }
        role={role}
      />
    </DashboardLayout>
  );
}

export default Feedback;