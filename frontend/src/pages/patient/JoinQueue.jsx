import React, { useState, useEffect } from 'react';  // Added useEffect
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import API from '../../services/api';  // Using the API instance, not axios directly

const JoinQueue = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [triageResult, setTriageResult] = useState(null);
  const [verificationQuestions, setVerificationQuestions] = useState([]);  // New state for questions
  
  const [formData, setFormData] = useState({
    // Step 1: Basic Info
    symptoms: [],
    symptomInput: '',
    painLevel: 1,
    
    // Step 2: Vitals (optional)
    vitals: {
      temperature: '',
      heartRate: '',
      oxygenSaturation: ''
    },
    
    // Step 3: Verification answers
    answers: [],
    
    // Step 4: Assignment preference
    assignmentMode: 'auto',
    preferredDoctor: ''
  });

  const [availableDoctors, setAvailableDoctors] = useState([]);

  const symptomsList = [
    'Chest Pain', 'Shortness of Breath', 'Severe Headache', 
    'Abdominal Pain', 'Fever', 'Cough', 'Dizziness', 
    'Nausea/Vomiting', 'Weakness', 'Joint Pain', 'Rash',
    'Sore Throat', 'Ear Pain', 'Back Pain'
  ];

  // Check if user is logged in
  useEffect(() => {
    const user = localStorage.getItem('user');
    if (!user) {
      toast.error('Please login first');
      navigate('/login');
    }
  }, [navigate]);

  const handleAddSymptom = () => {
    if (formData.symptomInput && !formData.symptoms.includes(formData.symptomInput)) {
      setFormData({
        ...formData,
        symptoms: [...formData.symptoms, formData.symptomInput],
        symptomInput: ''
      });
    }
  };

  const handleRemoveSymptom = (symptom) => {
    setFormData({
      ...formData,
      symptoms: formData.symptoms.filter(s => s !== symptom)
    });
  };

  const handleVitalsChange = (field, value) => {
    setFormData({
      ...formData,
      vitals: {
        ...formData.vitals,
        [field]: value
      }
    });
  };

  const handleSubmitStep1 = async () => {
    if (formData.symptoms.length === 0) {
      toast.error('Please select at least one symptom');
      return;
    }

    setLoading(true);
    try {
      // Use API instance instead of axios directly
      const response = await API.post('/triage/questions', {
        symptoms: formData.symptoms,
        painLevel: formData.painLevel
      });
      
      // Store questions in state
      setVerificationQuestions(response.data.questions || []);
      
      // Store initial assessment
      setTriageResult({
        initialAssessment: response.data.initialAssessment
      });
      
      setStep(2);
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.message || 'Error processing symptoms');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitStep2 = async () => {
    // Validate that all questions are answered
    if (formData.answers.length !== verificationQuestions.length) {
      toast.error('Please answer all verification questions');
      return;
    }

    setLoading(true);
    try {
      // Calculate severity with vitals and answers
      const response = await API.post('/triage/calculate', {
        symptoms: formData.symptoms,
        painLevel: formData.painLevel,
        vitals: formData.vitals,
        answers: formData.answers
      });
      
      setTriageResult(response.data);
      
      // Get available doctors based on recommended specialist
      if (response.data.recommendedSpecialist) {
        try {
          const doctorsResponse = await API.get(`/doctors/by-specialization/${encodeURIComponent(response.data.recommendedSpecialist)}`);
          setAvailableDoctors(doctorsResponse.data || []);
        } catch (docError) {
          console.error('Error fetching doctors:', docError);
          setAvailableDoctors([]);
        }
      }
      
      setStep(3);
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.message || 'Error calculating severity');
    } finally {
      setLoading(false);
    }
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    try {
      const response = await API.post('/queue/join', {
        symptoms: formData.symptoms,
        painLevel: formData.painLevel,
        vitals: formData.vitals,
        triageResult,
        assignmentMode: formData.assignmentMode,
        preferredDoctor: formData.preferredDoctor
      });
      
      toast.success('Successfully joined queue!');
      navigate('/patient/dashboard');
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.message || 'Error joining queue');
    } finally {
      setLoading(false);
    }
  };

  // Handle answer selection
  const handleAnswerChange = (index, value) => {
    const newAnswers = [...formData.answers];
    newAnswers[index] = {
      question: verificationQuestions[index]?.question,
      answer: value,
      category: verificationQuestions[index]?.category
    };
    setFormData({...formData, answers: newAnswers});
  };

  // Check for emergency warning
  const showEmergencyWarning = triageResult?.isEmergency || formData.painLevel >= 8;

  return (
    <div className="container" style={{ maxWidth: '800px', margin: '40px auto' }}>
      <div className="card">
        <h2 style={{ marginBottom: '20px' }}>Join Medical Queue</h2>
        
        {/* Progress Steps */}
        <div style={{ display: 'flex', marginBottom: '30px' }}>
          {[1, 2, 3, 4].map(s => (
            <div key={s} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: step >= s ? '#4ECDC4' : '#ccc',
                color: 'white',
                margin: '0 auto 10px',
                lineHeight: '30px'
              }}>
                {s}
              </div>
              <div style={{ fontSize: '12px' }}>
                {s === 1 && 'Symptoms'}
                {s === 2 && 'Verification'}
                {s === 3 && 'Assignment'}
                {s === 4 && 'Confirm'}
              </div>
            </div>
          ))}
        </div>

        {/* Emergency Warning */}
        {showEmergencyWarning && (
          <div className="alert alert-danger" style={{ marginBottom: '20px' }}>
            <strong>⚠️ EMERGENCY WARNING</strong>
            <p>Your symptoms indicate a potential emergency. You will be prioritized.</p>
            <p style={{ fontSize: '12px' }}>False alarms will affect your future priority.</p>
          </div>
        )}

        {/* Step 1: Symptom Selection */}
        {step === 1 && (
          <div>
            <h3>Step 1: Describe Your Symptoms</h3>
            
            <div className="form-group">
              <label className="form-label">Select Symptoms</label>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                <select 
                  className="form-input"
                  value={formData.symptomInput}
                  onChange={(e) => setFormData({...formData, symptomInput: e.target.value})}
                  style={{ flex: 1 }}
                >
                  <option value="">Choose a symptom</option>
                  {symptomsList.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <button 
                  type="button" 
                  className="btn btn-primary"
                  onClick={handleAddSymptom}
                >
                  Add
                </button>
              </div>
              
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                {formData.symptoms.map(s => (
                  <span key={s} style={{
                    background: '#4ECDC4',
                    color: 'white',
                    padding: '5px 10px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}>
                    {s}
                    <button 
                      onClick={() => handleRemoveSymptom(s)}
                      style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Pain Level (1-10)</label>
              <input
                type="range"
                min="1"
                max="10"
                value={formData.painLevel}
                onChange={(e) => setFormData({...formData, painLevel: parseInt(e.target.value)})}
                style={{ width: '100%' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Mild</span>
                <span style={{ 
                  fontSize: '24px', 
                  fontWeight: 'bold',
                  color: formData.painLevel >= 8 ? 'red' : 'orange'
                }}>
                  {formData.painLevel}
                </span>
                <span>Severe</span>
              </div>
            </div>

            <button 
              className="btn btn-primary"
              onClick={handleSubmitStep1}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Continue →'}
            </button>
          </div>
        )}

        {/* Step 2: Vitals & Verification */}
        {step === 2 && (
          <div>
            <h3>Step 2: Additional Information</h3>
            
            <div className="alert alert-info">
              <p>Your vitals help us assess your condition accurately.</p>
            </div>

            <div className="form-group">
              <label className="form-label">Temperature (°F) - Optional</label>
              <input
                type="number"
                className="form-input"
                placeholder="98.6"
                value={formData.vitals.temperature}
                onChange={(e) => handleVitalsChange('temperature', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Heart Rate (bpm) - Optional</label>
              <input
                type="number"
                className="form-input"
                placeholder="72"
                value={formData.vitals.heartRate}
                onChange={(e) => handleVitalsChange('heartRate', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Oxygen Saturation (%) - Optional</label>
              <input
                type="number"
                className="form-input"
                placeholder="98"
                value={formData.vitals.oxygenSaturation}
                onChange={(e) => handleVitalsChange('oxygenSaturation', e.target.value)}
              />
            </div>

            <h4 style={{ marginTop: '20px', marginBottom: '15px' }}>Verification Questions</h4>
            
            {verificationQuestions.length > 0 ? (
              verificationQuestions.map((q, index) => (
                <div key={index} className="form-group">
                  <label className="form-label">{q.question}</label>
                  <div style={{ display: 'flex', gap: '20px' }}>
                    <label>
                      <input
                        type="radio"
                        name={`q${index}`}
                        value="yes"
                        checked={formData.answers[index]?.answer === 'yes'}
                        onChange={() => handleAnswerChange(index, 'yes')}
                      /> Yes
                    </label>
                    <label>
                      <input
                        type="radio"
                        name={`q${index}`}
                        value="no"
                        checked={formData.answers[index]?.answer === 'no'}
                        onChange={() => handleAnswerChange(index, 'no')}
                      /> No
                    </label>
                  </div>
                </div>
              ))
            ) : (
              <p>Loading verification questions...</p>
            )}

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button 
                className="btn btn-outline"
                onClick={() => setStep(1)}
              >
                ← Back
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleSubmitStep2}
                disabled={loading || verificationQuestions.length === 0}
              >
                {loading ? 'Calculating...' : 'Continue →'}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Display Results & Assignment */}
        {step === 3 && triageResult && (
          <div>
            <h3>Step 3: Assessment Results</h3>
            
            <div className="card" style={{ 
              background: triageResult.isEmergency ? '#ffebee' : '#f5f5f5',
              marginBottom: '20px',
              padding: '20px'
            }}>
              <h4>Your Severity Score: 
                <span style={{ 
                  fontSize: '36px', 
                  marginLeft: '10px',
                  color: triageResult.severityScore >= 7 ? 'red' : 
                         triageResult.severityScore >= 4 ? 'orange' : 'green'
                }}>
                  {triageResult.severityScore}/10
                </span>
              </h4>
              
              <p><strong>Likely Condition:</strong> {triageResult.likelyDisease || 'Under Review'}</p>
              <p><strong>Recommended Specialist:</strong> {triageResult.recommendedSpecialist || 'General Medicine'}</p>
              
              {triageResult.redFlags?.length > 0 && (
                <div style={{ marginTop: '10px' }}>
                  <strong>⚠️ Red Flags:</strong>
                  <ul>
                    {triageResult.redFlags.map((flag, i) => (
                      <li key={i}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Doctor Assignment Preference</label>
              <div style={{ display: 'flex', gap: '20px', marginBottom: '15px' }}>
                <label>
                  <input
                    type="radio"
                    name="assignment"
                    value="auto"
                    checked={formData.assignmentMode === 'auto'}
                    onChange={() => setFormData({...formData, assignmentMode: 'auto'})}
                  /> Auto-assign (Recommended)
                </label>
                <label>
                  <input
                    type="radio"
                    name="assignment"
                    value="custom"
                    checked={formData.assignmentMode === 'custom'}
                    onChange={() => setFormData({...formData, assignmentMode: 'custom'})}
                  /> Choose Doctor
                </label>
              </div>

              {formData.assignmentMode === 'custom' && (
                <select
                  className="form-input"
                  value={formData.preferredDoctor}
                  onChange={(e) => setFormData({...formData, preferredDoctor: e.target.value})}
                >
                  <option value="">Select a doctor</option>
                  {availableDoctors.length > 0 ? (
                    availableDoctors.map(doc => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} - {doc.specialization} ({doc.experience || 0} years)
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>No doctors available</option>
                  )}
                </select>
              )}
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button 
                className="btn btn-outline"
                onClick={() => setStep(2)}
              >
                ← Back
              </button>
              <button 
                className="btn btn-primary"
                onClick={handleFinalSubmit}
                disabled={loading}
              >
                {loading ? 'Joining...' : 'Join Queue'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default JoinQueue;