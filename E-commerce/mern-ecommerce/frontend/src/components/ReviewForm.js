import React, { useState } from 'react';
import StarRating from './StarRating';

function ReviewForm({ onSubmit }) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ rating, title, comment });
    setTitle('');
    setComment('');
    setRating(5);
  };

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <h4>Write a Review</h4>
      <StarRating value={rating} onChange={setRating} size={22} />
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Review title" required />
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Write your experience"
        rows={4}
        required
      />
      <button className="btn" type="submit">
        Submit Review
      </button>
    </form>
  );
}

export default ReviewForm;
