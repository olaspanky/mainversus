import React, { useState } from 'react';
import { Star } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const FeedbackPopup = ({ onSubmit, onClose }) => {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isHovered, setIsHovered] = useState(0);
  const currentUser = Cookies.get("auth_token");

  
 

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ rating, feedback, currentUser });
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed bottom-4 right-4 w-96 bg-white rounded-lg shadow-lg p-6 border border-gray-200">
      <div className="absolute top-2 right-2">
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
        >
          ×
        </button>
      </div>

      <h3 className="text-lg font-semibold mb-4">How was your experience?</h3>

      <form onSubmit={handleSubmit}>
        {/* Star Rating */}
        <div className="flex gap-2 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              className="transition-transform hover:scale-110"
              onMouseEnter={() => setIsHovered(star)}
              onMouseLeave={() => setIsHovered(0)}
              onClick={() => setRating(star)}
            >
              <Star
                size={24}
                className={`${
                  star <= (isHovered || rating) 
                    ? 'fill-yellow-400 text-yellow-400' 
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>

        {/* Feedback Text Area */}
        <textarea
          className="w-full p-2 border rounded-md mb-4 min-h-24 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Tell us about your experience (optional)"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!rating}
          className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
        >
          Submit Feedback
        </button>
      </form>

      {/* Success Message */}
      {isSubmitted && (
        <Alert className="mt-4 bg-green-50 border-green-200">
          <AlertDescription>
            Thank you for your feedback!
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default FeedbackPopup;