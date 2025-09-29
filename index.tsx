import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";

interface AIFeedback {
  innovationScore: number;
  feasibilityScore: number;
  marketPotentialKeywords: string[];
  summary: string;
}

const App = () => {
  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaDescription, setIdeaDescription] = useState('');
  const [aiFeedback, setAiFeedback] = useState<AIFeedback | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleValidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaTitle || !ideaDescription) {
      setError("Please fill in both the idea title and description.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setAiFeedback(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Analyze the following startup idea and provide feedback.
        Title: ${ideaTitle}
        Description: ${ideaDescription}`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          innovationScore: {
            type: Type.NUMBER,
            description: "A score from 1 to 10 on how innovative the idea is."
          },
          feasibilityScore: {
            type: Type.NUMBER,
            description: "A score from 1 to 10 on how feasible the idea is technically and financially."
          },
          marketPotentialKeywords: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "An array of 3-5 keywords representing the target market or industry."
          },
          summary: {
            type: Type.STRING,
            description: "A concise, one-paragraph summary of the idea's strengths and potential weaknesses."
          }
        },
        required: ["innovationScore", "feasibilityScore", "marketPotentialKeywords", "summary"]
      };

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
        },
      });

      const feedbackText = response.text.trim();
      const feedbackData = JSON.parse(feedbackText);
      setAiFeedback(feedbackData);

    } catch (err) {
      console.error(err);
      setError("Failed to get feedback from AI. Please check your API key and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Young Entrepreneur Hub</h1>
        <p className="tagline">Express • Share • Build</p>
      </header>

      <main>
        <div className="validator-card">
          <h2>AI Idea Validator</h2>
          <p>Get instant feedback on your startup idea from our AI mentor.</p>
          <form onSubmit={handleValidate}>
            <div className="form-group">
              <label htmlFor="idea-title">Idea Title</label>
              <input
                id="idea-title"
                type="text"
                value={ideaTitle}
                onChange={(e) => setIdeaTitle(e.target.value)}
                placeholder="e.g., AI-Powered Personal Chef"
                aria-required="true"
              />
            </div>
            <div className="form-group">
              <label htmlFor="idea-description">Idea Description</label>
              <textarea
                id="idea-description"
                value={ideaDescription}
                onChange={(e) => setIdeaDescription(e.target.value)}
                placeholder="Describe your idea in a few sentences. What problem does it solve and for whom?"
                rows={5}
                aria-required="true"
              ></textarea>
            </div>
            <button type="submit" disabled={isLoading}>
              {isLoading ? 'Analyzing...' : 'Validate Idea'}
            </button>
          </form>
        </div>

        {isLoading && <div className="spinner" role="status" aria-label="Loading AI feedback"></div>}
        
        {error && <div className="error-message" role="alert">{error}</div>}

        {aiFeedback && <AIFeedbackDisplay feedback={aiFeedback} />}
      </main>
      <footer>
        <p>Powered by Gemini</p>
      </footer>
    </div>
  );
};

const ScoreCircle = ({ score, label }: { score: number, label: string }) => {
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (score / 10) * circumference;
    return (
        <div className="score-container">
            <svg className="score-circle" width="100" height="100" viewBox="0 0 100 100">
                <circle className="score-bg" cx="50" cy="50" r="45"></circle>
                <circle
                    className="score-fg"
                    cx="50"
                    cy="50"
                    r="45"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                ></circle>
            </svg>
            <div className="score-text">{score}/10</div>
            <div className="score-label">{label}</div>
        </div>
    );
};

const AIFeedbackDisplay = ({ feedback }: { feedback: AIFeedback }) => (
  <div className="feedback-card" aria-live="polite">
    <h3>AI Feedback</h3>
    <div className="scores-wrapper">
        <ScoreCircle score={feedback.innovationScore} label="Innovation" />
        <ScoreCircle score={feedback.feasibilityScore} label="Feasibility" />
    </div>
    <div className="feedback-section">
      <h4>Market Potential</h4>
      <div className="tags">
        {feedback.marketPotentialKeywords.map((keyword, index) => (
          <span key={index} className="tag">{keyword}</span>
        ))}
      </div>
    </div>
    <div className="feedback-section">
      <h4>AI Summary</h4>
      <p>{feedback.summary}</p>
    </div>
  </div>
);

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
