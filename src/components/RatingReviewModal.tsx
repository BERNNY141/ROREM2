import React, { useState } from 'react';
import { X, Star, Send } from 'lucide-react';
import { ServiceRequest } from '../App';

interface RatingReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceRequest: ServiceRequest;
  onRatingComplete: (rating: number, review: string) => void;
}

const RatingReviewModal: React.FC<RatingReviewModalProps> = ({
  isOpen,
  onClose,
  serviceRequest,
  onRatingComplete,
}) => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [review, setReview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (rating === 0) {
      alert('Please select a rating');
      return;
    }

    setSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      onRatingComplete(rating, review);
      setSubmitting(false);
      
      // Reset form
      setRating(0);
      setHoveredRating(0);
      setReview('');
    }, 1500);
  };

  const handleStarClick = (starRating: number) => {
    setRating(starRating);
  };

  const handleStarHover = (starRating: number) => {
    setHoveredRating(starRating);
  };

  const handleStarLeave = () => {
    setHoveredRating(0);
  };

  const getRatingText = (rating: number) => {
    switch (rating) {
      case 1: return 'Poor';
      case 2: return 'Fair';
      case 3: return 'Good';
      case 4: return 'Very Good';
      case 5: return 'Excellent';
      default: return 'Select Rating';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-green-800">Rate Your Service</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          {/* Service Summary */}
          <div className="bg-green-50 rounded-xl p-4 mb-6">
            <h3 className="font-bold text-green-800 mb-2">Service Completed</h3>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Service:</span>
                <span className="font-medium">{serviceRequest.serviceCategory.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Provider:</span>
                <span className="font-medium">{serviceRequest.provider.business_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Date:</span>
                <span className="font-medium">{serviceRequest.createdAt.toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Rating Section */}
          <div className="mb-6">
            <h3 className="font-bold text-gray-800 mb-4">How was your experience?</h3>
            
            {/* Star Rating */}
            <div className="text-center mb-4">
              <div className="flex justify-center space-x-2 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => handleStarClick(star)}
                    onMouseEnter={() => handleStarHover(star)}
                    onMouseLeave={handleStarLeave}
                    className="transition-colors"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= (hoveredRating || rating)
                          ? 'text-yellow-500 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-lg font-medium text-gray-700">
                {getRatingText(hoveredRating || rating)}
              </p>
            </div>
          </div>

          {/* Review Section */}
          <div className="mb-6">
            <h3 className="font-bold text-gray-800 mb-2">Write a Review (Optional)</h3>
            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Share your experience with other customers..."
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-green-500 resize-none"
            />
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={submitting || rating === 0}
            className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-4 rounded-xl font-bold text-lg transition-colors flex items-center justify-center space-x-2"
          >
            {submitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                <span>Submit Review</span>
              </>
            )}
          </button>

          <p className="text-xs text-gray-500 text-center mt-4">
            Your feedback helps us improve our service quality
          </p>
        </div>
      </div>
    </div>
  );
};

export default RatingReviewModal;