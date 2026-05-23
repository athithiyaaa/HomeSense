import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./SnapTask.css";

const SnapTask = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // 1. STATE MANAGEMENT
  // Image handling
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // UI Flow & Loading
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [currentStep, setCurrentStep] = useState(1); // 1: Upload, 2: Review

  // AI Output & User Edits
  const [aiOutput, setAiOutput] = useState(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [editedPriority, setEditedPriority] = useState("auto");

  // 2. HANDLERS

  // Step 1: Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      // Automatically "upload" and analyze after selection for a smooth mobile experience
      handleUploadAndAnalyze(file);
    }
  };

  // Step 2: Simulate POST /api/ai/snap-task
  const handleUploadAndAnalyze = async (fileToUpload) => {
    setIsAnalyzing(true);
    setAiOutput(null);
    setCurrentStep(1); // Stay on step 1 view during loading

    console.log("Sending image to /api/ai/snap-task for analysis...");

    setTimeout(() => {
      // MOCK AI RESPONSE (This structure is critical)
      const mockAiResponse = {
        extractedTitle: "Fix leaking sink pipe",
        suggestedDescription:
          "Keywords detected: leak, sink, water. Location guess: Bathroom/Kitchen.",
        suggestedPriority: "high", // Based on "leak" and potential water damage
        assignedTo: "John Smith", // Random household admin
        confidence: "92%",
      };

      setAiOutput(mockAiResponse);
      setEditedTitle(mockAiResponse.extractedTitle); // Populate form with AI guess
      setEditedPriority(mockAiResponse.suggestedPriority);
      setIsAnalyzing(false);
      setCurrentStep(2); // Move to Review state
    }, 2200); // Simulate AI vision processing time
  };

  // Step 3: Handle Final Confirmation (Creates the real task)
  const handleConfirmTask = async () => {
    if (!editedTitle) return;

    setIsConfirming(true);
    console.log("Creating final task:", {
      title: editedTitle,
      priority: editedPriority,
    });

    // Simulating final task creation
    setTimeout(() => {
      setIsConfirming(false);
      alert("Task successfully created and added to the list!");
      navigate("/tasks"); // Take them to the main task page to see it
    }, 1000);
  };

  // UI Helpers
  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setAiOutput(null);
    setCurrentStep(1);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="snaptask-page">
      {/* Top Navigation */}
      <nav className="top-nav">
        <Link
          to="/dashboard"
          className="logo"
          style={{ textDecoration: "none" }}
        >
          HomeSense
        </Link>
        <div className="nav-buttons">
          <Link
            to="/dashboard"
            className="btn-secondary"
            style={{ marginRight: "10px" }}
          >
            Dashboard
          </Link>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
      </nav>

      <main className="snaptask-container">
        <header className="snaptask-header">
          <h2>📸 Snap & Task</h2>
          <p>
            AI will analyze your photo to generate and assign household tasks.
          </p>
        </header>

        {/* --- STEP 1: THE "BEFORE" (Upload & Preview) --- */}
        <section
          className={`step-section ${currentStep === 2 ? "compact" : ""}`}
        >
          <div className="snaptask-card">
            <div className="card-header-row">
              <h3>Step 1: Upload Photo</h3>
              {currentStep === 2 && (
                <button className="btn-text-only" onClick={handleReset}>
                  Change Photo
                </button>
              )}
            </div>

            {!imagePreview ? (
              <div
                className="upload-dropzone"
                onClick={() => fileInputRef.current.click()}
              >
                {isAnalyzing ? (
                  <div className="analyzing-loader">
                    <div className="spinner"></div>
                    <p>🤖 AI is analyzing...</p>
                  </div>
                ) : (
                  <>
                    <div className="upload-icon">📷</div>
                    <h4>Tap to Take/Upload Photo</h4>
                    <p>Supports JPG, PNG, HEIC</p>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                  capture="environment"
                />
              </div>
            ) : (
              <div className="preview-container">
                <img
                  src={imagePreview}
                  alt="Task target"
                  className="image-preview"
                />
                {isAnalyzing && (
                  <div className="analyzing-overlay">
                    <div className="spinner"></div>
                    <p>🤖 AI is analyzing...</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* --- STEP 2: THE "AFTER" (AI Output & Edit) --- */}
        {currentStep === 2 && aiOutput && (
          <section className="step-section animation-slide-up">
            <div className="snaptask-card ai-results-card">
              <div className="card-header-row">
                <div className="ai-status">
                  <span className="ai-icon">✨</span>
                  <h3>Step 2: Review AI Analysis</h3>
                </div>
                <span className="confidence-tag">
                  AI Confidence: {aiOutput.confidence}
                </span>
              </div>

              <div className="review-form">
                {/* Title (Extracted and Editable) */}
                <div className="form-group">
                  <label>Extracted Task Title</label>
                  <input
                    type="text"
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    placeholder="E.g. Fix leaking pipe"
                  />
                </div>

                {/* Description (Suggested, can be edited) */}
                <div className="form-group">
                  <label>Suggested Description</label>
                  <textarea
                    value={aiOutput.suggestedDescription}
                    readOnly
                    rows="3"
                  />
                </div>

                <div className="form-row">
                  {/* Priority (Suggested and Editable) */}
                  <div className="form-group flex-1">
                    <label>Suggested Priority</label>
                    <select
                      value={editedPriority}
                      onChange={(e) => setEditedPriority(e.target.value)}
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>
                  {/* Assignment (AI Guess, not editable in this view) */}
                  <div className="form-group flex-1">
                    <label>Assign to (AI Guess)</label>
                    <input
                      type="text"
                      value={aiOutput.assignedTo}
                      readOnly
                      disabled
                    />
                  </div>
                </div>
              </div>

              {/* FINAL ACTIONS */}
              <div className="snaptask-final-actions">
                <button
                  className="btn-primary confirm-btn"
                  onClick={handleConfirmTask}
                  disabled={isConfirming || !editedTitle}
                >
                  {isConfirming ? "Creating Task..." : "Confirm & Create Task"}
                </button>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default SnapTask;
