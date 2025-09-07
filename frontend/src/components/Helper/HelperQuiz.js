import React, { useState, useEffect } from 'react';
import apiService from '../../services/api';

const HelperQuiz = ({ userId, onComplete }) => {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showInstructions, setShowInstructions] = useState(true);

  useEffect(() => {
    loadQuiz();
  }, []);

  const loadQuiz = async () => {
    try {
      const quizData = await apiService.getHelperQuiz();
      setQuestions(quizData.questions);
      setAnswers(new Array(quizData.questions.length).fill(3)); // Default to middle value
    } catch (error) {
      setError('Failed to load quiz: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerChange = (questionIndex, value) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    if (answers.some(answer => answer < 1 || answer > 5)) {
      setError('Please answer all questions with values between 1 and 5');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const result = await apiService.submitHelperQuiz(userId, answers);
      onComplete(result);
    } catch (error) {
      setError('Quiz submission failed: ' + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRatingText = (value) => {
    const texts = {
      1: 'Not at all',
      2: 'Slightly',
      3: 'Moderately',
      4: 'Quite a bit',
      5: 'Very much'
    };
    return texts[value] || '';
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading helper verification quiz...</p>
        </div>
      </div>
    );
  }

  if (showInstructions) {
    return (
      <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-green-600 mb-2">Helper Verification Quiz</h2>
          <p className="text-gray-600">Become a verified helper to support fellow students</p>
        </div>

        <div className="bg-green-50 p-4 rounded-lg mb-6">
          <h3 className="font-bold text-green-800 mb-3">Instructions:</h3>
          <ul className="text-green-700 space-y-2">
            <li>• Rate each question from 1-5 (1 = Not at all, 5 = Very much)</li>
            <li>• You need a weighted score of 70% or higher to qualify</li>
            <li>• This ensures you can provide safe, effective support</li>
            <li>• Take your time and answer honestly</li>
            <li>• You can retake the quiz after 24 hours if needed</li>
          </ul>
        </div>

        <div className="bg-yellow-50 p-4 rounded-lg mb-6">
          <h3 className="font-bold text-yellow-800 mb-3">Helper Responsibilities:</h3>
          <ul className="text-yellow-700 space-y-1">
            <li>• Listen without judgment and maintain confidentiality</li>
            <li>• Provide emotional support, not professional therapy</li>
            <li>• Know when to escalate to counselors or crisis services</li>
            <li>• Take care of your own mental health while helping others</li>
          </ul>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <div className="flex justify-center space-x-4">
          <button
            onClick={() => setShowInstructions(false)}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700"
          >
            Start Quiz ({questions.length} questions)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-lg">
      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-green-600">Helper Verification Quiz</h2>
          <span className="text-sm text-gray-500">
            Question {currentQuestion + 1} of {questions.length}
          </span>
        </div>
        
        {/* Progress bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="mb-8">
        {questions.map((question, index) => (
          <div 
            key={index} 
            className={`${index === currentQuestion ? 'block' : 'hidden'}`}
          >
            <h3 className="text-lg font-medium mb-6">{question.question}</h3>
            
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((value) => (
                <label 
                  key={value} 
                  className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="radio"
                    name={`question-${index}`}
                    value={value}
                    checked={answers[index] === value}
                    onChange={() => handleAnswerChange(index, value)}
                    className="mr-3 h-4 w-4 text-green-600"
                  />
                  <span className="flex-1">
                    <span className="font-medium">{value}</span> - {getRatingText(value)}
                  </span>
                </label>
              ))}
            </div>

            {question.category && (
              <div className="mt-4 text-sm text-gray-500">
                Category: {question.category.replace('_', ' ')}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
          disabled={currentQuestion === 0}
          className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>

        <div className="flex space-x-2">
          {questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`w-3 h-3 rounded-full ${
                index === currentQuestion 
                  ? 'bg-green-600' 
                  : answers[index] !== 3 
                    ? 'bg-green-300' 
                    : 'bg-gray-300'
              }`}
            />
          ))}
        </div>

        {currentQuestion < questions.length - 1 ? (
          <button
            onClick={() => setCurrentQuestion(currentQuestion + 1)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        )}
      </div>

      <div className="mt-6 text-sm text-gray-600 text-center">
        Answer honestly - this helps ensure you can provide effective support to students in need.
      </div>
    </div>
  );
};

export default HelperQuiz;