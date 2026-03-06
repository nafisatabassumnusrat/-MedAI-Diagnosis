// Global variables
let currentStep = 1;
let patientData = {
    name: '',
    age: '',
    symptoms: [],
    medicalHistory: '',
    medications: ''
};
let aiAnalysis = null;
let doctorQuestions = [];
let patientAnswers = [];
let finalDiagnosis = null;
let currentQuestionIndex = 0;

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
});

function initializeApp() {
    // Hide loading screen after 2 seconds
    setTimeout(() => {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.classList.add('hidden');
        setTimeout(() => {
            loadingScreen.style.display = 'none';
        }, 500);
    }, 2000);

    // Set current date
    const currentDate = new Date().toLocaleDateString();
    const dateElement = document.getElementById('current-date');
    if (dateElement) {
        dateElement.textContent = currentDate;
    }

    // Set username
    const usernameElement = document.getElementById('username');
    if (usernameElement) {
        usernameElement.textContent = 'nafisatabassumnusrat';
    }
}

function setupEventListeners() {
    // Step 1: Patient form
    const patientForm = document.getElementById('patient-form');
    if (patientForm) {
        patientForm.addEventListener('submit', handlePatientFormSubmit);
    }

    // Symptom input
    const addSymptomBtn = document.getElementById('add-symptom');
    const symptomInput = document.getElementById('symptom-input');
    
    if (addSymptomBtn) {
        addSymptomBtn.addEventListener('click', addSymptom);
    }
    
    if (symptomInput) {
        symptomInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                addSymptom();
            }
        });
    }

    // Common symptom tags
    const symptomTags = document.querySelectorAll('.symptom-tag');
    symptomTags.forEach(tag => {
        tag.addEventListener('click', function() {
            const symptom = this.getAttribute('data-symptom');
            addSelectedSymptom(symptom);
        });
    });

    // Send prescription button
    const sendPrescriptionBtn = document.getElementById('send-prescription');
    if (sendPrescriptionBtn) {
        sendPrescriptionBtn.addEventListener('click', sendPrescription);
    }
}

function updateCurrentTime() {
    const now = new Date();
    const timeString = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    const timeElement = document.getElementById('current-time');
    if (timeElement) {
        timeElement.textContent = timeString;
    }
}

// Step navigation
function goToStep(step) {
    // Hide current step
    const currentStepElement = document.querySelector('.step-container.active');
    if (currentStepElement) {
        currentStepElement.classList.remove('active');
    }

    // Show new step
    const newStepElement = document.getElementById(`step${step}`);
    if (newStepElement) {
        newStepElement.classList.add('active');
    }

    // Update progress tracker
    updateProgressTracker(step);
    currentStep = step;

    // Handle step-specific logic
    switch(step) {
        case 2:
            startAiAnalysis();
            break;
        case 3:
            displayAiSummary();
            break;
        case 4:
            startDoctorReview();
            break;
        case 5:
            displayDoctorQuestions();
            break;
        case 6:
            initializeQuestionInterface();
            break;
        case 7:
            startFinalDiagnosis();
            break;
        case 8:
            generatePrescription();
            break;
    }
}

function updateProgressTracker(step) {
    const stepItems = document.querySelectorAll('.step-item');
    const progressLines = document.querySelectorAll('.progress-line');

    stepItems.forEach((item, index) => {
        const stepNumber = index + 1;
        item.classList.remove('active', 'completed');
        
        if (stepNumber === step) {
            item.classList.add('active');
        } else if (stepNumber < step) {
            item.classList.add('completed');
        }
    });

    progressLines.forEach((line, index) => {
        line.classList.remove('completed');
        if (index + 1 < step) {
            line.classList.add('completed');
        }
    });
}

// Step 1: Patient form handling
function handlePatientFormSubmit(e) {
    e.preventDefault();
    
    const name = document.getElementById('patient-name').value;
    const age = document.getElementById('patient-age').value;
    const medicalHistory = document.getElementById('medical-history').value;
    const medications = document.getElementById('current-medications').value;

    if (!name || !age || patientData.symptoms.length === 0) {
        alert('Please fill in all required fields and add at least one symptom.');
        return;
    }

    patientData = {
        name,
        age,
        symptoms: patientData.symptoms,
        medicalHistory,
        medications
    };

    goToStep(2);
}

function addSymptom() {
    const symptomInput = document.getElementById('symptom-input');
    const symptom = symptomInput.value.trim();
    
    if (symptom) {
        addSelectedSymptom(symptom);
        symptomInput.value = '';
    }
}

function addSelectedSymptom(symptom) {
    if (!patientData.symptoms.includes(symptom)) {
        patientData.symptoms.push(symptom);
        updateSelectedSymptomsDisplay();
    }
}

function removeSymptom(symptom) {
    patientData.symptoms = patientData.symptoms.filter(s => s !== symptom);
    updateSelectedSymptomsDisplay();
}

function updateSelectedSymptomsDisplay() {
    const container = document.getElementById('selected-symptoms');
    if (!container) return;

    if (patientData.symptoms.length === 0) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = `
        <p style="color: white; font-weight: 500; margin-bottom: 8px;">Selected symptoms:</p>
        <div style="display: flex; flex-wrap: wrap; gap: 8px;">
            ${patientData.symptoms.map(symptom => `
                <div class="selected-symptom">
                    <span>${symptom}</span>
                    <button type="button" onclick="removeSymptom('${symptom}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `).join('')}
        </div>
    `;
}

// Step 2: AI Analysis
function startAiAnalysis() {
    displayPatientSummary();
    runAnalysisSteps();
}

function displayPatientSummary() {
    const container = document.getElementById('patient-summary-content');
    if (!container) return;

    container.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; color: rgba(255, 255, 255, 0.9);">
            <p><span style="font-weight: 500;">Name:</span> ${patientData.name}</p>
            <p><span style="font-weight: 500;">Age:</span> ${patientData.age}</p>
            <div style="grid-column: 1 / -1;">
                <p style="font-weight: 500; margin-bottom: 8px;">Symptoms:</p>
                <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                    ${patientData.symptoms.map(symptom => `
                        <span style="background: #3B82F6; padding: 4px 12px; border-radius: 16px; font-size: 14px;">
                            ${symptom}
                        </span>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

function runAnalysisSteps() {
    const steps = [
        'Processing patient symptoms...',
        'Analyzing medical patterns...',
        'Cross-referencing medical database...',
        'Generating preliminary assessment...'
    ];

    const container = document.getElementById('analysis-steps');
    if (!container) return;

    container.innerHTML = steps.map((step, index) => `
        <div class="analysis-step" id="analysis-step-${index}">
            <div class="analysis-step-icon">
                <i class="fas fa-activity"></i>
            </div>
            <div class="analysis-step-text">${step}</div>
        </div>
    `).join('');

    let currentStepIndex = 0;
    const interval = setInterval(() => {
        // Mark current step as active
        const currentStepEl = document.getElementById(`analysis-step-${currentStepIndex}`);
        if (currentStepEl) {
            currentStepEl.classList.add('active');
            
            // Add progress bar
            const progressBar = document.createElement('div');
            progressBar.className = 'analysis-step-progress';
            currentStepEl.querySelector('.analysis-step-text').appendChild(progressBar);
        }

        setTimeout(() => {
            // Mark as completed
            if (currentStepEl) {
                currentStepEl.classList.remove('active');
                currentStepEl.classList.add('completed');
                currentStepEl.querySelector('.analysis-step-icon').innerHTML = '<i class="fas fa-check-circle"></i>';
            }

            currentStepIndex++;
            
            if (currentStepIndex >= steps.length) {
                clearInterval(interval);
                setTimeout(() => {
                    completeAiAnalysis();
                }, 1000);
            }
        }, 1500);
    }, 2000);
}

function completeAiAnalysis() {
    // Generate mock AI analysis
    aiAnalysis = {
        confidence: 85,
        possibleConditions: [
            { name: 'Viral Upper Respiratory Infection', probability: 75, severity: 'Mild' },
            { name: 'Allergic Rhinitis', probability: 60, severity: 'Mild' },
            { name: 'Sinusitis', probability: 45, severity: 'Moderate' }
        ],
        riskFactors: ['Seasonal allergies', 'Recent cold exposure'],
        recommendedTests: ['Complete Blood Count', 'Allergy Panel'],
        urgencyLevel: 'Low',
        summary: `Based on the reported symptoms of ${patientData.symptoms.join(', ')}, the AI analysis suggests a likely viral upper respiratory infection. The patient should be evaluated by a healthcare provider for confirmation and appropriate treatment.`
    };

    const completeElement = document.getElementById('analysis-complete');
    if (completeElement) {
        completeElement.classList.remove('hidden');
    }
}

// Step 3: AI Summary
function displayAiSummary() {
    if (!aiAnalysis) return;

    // Display possible conditions
    const conditionsContainer = document.getElementById('possible-conditions');
    if (conditionsContainer) {
        conditionsContainer.innerHTML = aiAnalysis.possibleConditions.map((condition, index) => `
            <div class="condition-item" style="animation-delay: ${index * 0.1}s;">
                <div class="condition-header">
                    <h4 class="condition-name">${condition.name}</h4>
                    <span class="severity-badge ${condition.severity.toLowerCase()}">${condition.severity}</span>
                </div>
                <div class="condition-probability">
                    <div class="probability-bar">
                        <div class="probability-fill ${condition.probability >= 70 ? 'high' : condition.probability >= 50 ? 'medium' : 'low'}" 
                             style="width: ${condition.probability}%; animation-delay: ${0.5 + index * 0.1}s;"></div>
                    </div>
                    <span class="probability-value">${condition.probability}%</span>
                </div>
            </div>
        `).join('');
    }

    // Display clinical summary
    const summaryContainer = document.getElementById('clinical-summary-text');
    if (summaryContainer) {
        summaryContainer.innerHTML = `
            <div style="background: rgba(255, 255, 255, 0.1); border-radius: 12px; padding: 16px;">
                <p style="color: rgba(255, 255, 255, 0.9); line-height: 1.6;">${aiAnalysis.summary}</p>
            </div>
        `;
    }

    // Display risk factors
    const riskFactorsContainer = document.getElementById('risk-factors-list');
    if (riskFactorsContainer) {
        riskFactorsContainer.innerHTML = aiAnalysis.riskFactors.map((factor, index) => `
            <div style="display: flex; align-items: center; background: rgba(255, 255, 255, 0.1); border-radius: 8px; padding: 12px; margin-bottom: 8px; animation: slideInLeft 0.3s ease-out ${index * 0.1}s both;">
                <div style="width: 8px; height: 8px; background: #F59E0B; border-radius: 50%; margin-right: 12px;"></div>
                <span style="color: rgba(255, 255, 255, 0.9);">${factor}</span>
            </div>
        `).join('');
    }

    // Display recommended tests
    const testsContainer = document.getElementById('recommended-tests-list');
    if (testsContainer) {
        testsContainer.innerHTML = aiAnalysis.recommendedTests.map((test, index) => `
            <div style="display: flex; align-items: center; background: rgba(255, 255, 255, 0.1); border-radius: 8px; padding: 12px; margin-bottom: 8px; animation: slideInLeft 0.3s ease-out ${index * 0.1}s both;">
                <i class="fas fa-vial" style="color: #06B6D4; margin-right: 12px;"></i>
                <span style="color: rgba(255, 255, 255, 0.9);">${test}</span>
            </div>
        `).join('');
    }
}

// Step 4: Doctor Review
function startDoctorReview() {
    runDoctorReviewSteps();
}

function runDoctorReviewSteps() {
    const steps = [
        'Reviewing patient information...',
        'Analyzing AI assessment...',
        'Cross-referencing medical guidelines...',
        'Formulating follow-up questions...'
    ];

    const container = document.getElementById('review-steps');
    if (!container) return;

    container.innerHTML = steps.map((step, index) => `
        <div class="review-step" id="review-step-${index}">
            <div class="review-step-icon">
                <i class="fas fa-clock"></i>
            </div>
            <div class="review-step-text">${step}</div>
        </div>
    `).join('');

    let currentStepIndex = 0;
    const interval = setInterval(() => {
        const currentStepEl = document.getElementById(`review-step-${currentStepIndex}`);
        if (currentStepEl) {
            currentStepEl.classList.add('active');
            
            const progressBar = document.createElement('div');
            progressBar.className = 'review-step-progress';
            currentStepEl.querySelector('.review-step-text').appendChild(progressBar);
        }

        setTimeout(() => {
            if (currentStepEl) {
                currentStepEl.classList.remove('active');
                currentStepEl.classList.add('completed');
                currentStepEl.querySelector('.review-step-icon').innerHTML = '<i class="fas fa-check-circle"></i>';
            }

            currentStepIndex++;
            
            if (currentStepIndex >= steps.length) {
                clearInterval(interval);
                setTimeout(() => {
                    completeDoctorReview();
                }, 1000);
            }
        }, 2000);
    }, 2500);
}

function completeDoctorReview() {
    const completeElement = document.getElementById('review-complete');
    if (completeElement) {
        completeElement.classList.remove('hidden');
    }
}

// Step 5: Doctor Questions
function displayDoctorQuestions() {
    doctorQuestions = [
        {
            id: 1,
            question: "When did your symptoms first begin? Please be as specific as possible about the timeline.",
            category: "Symptom Onset",
            timestamp: "2:34 PM"
        },
        {
            id: 2,
            question: "Have you had any fever? If so, what was the highest temperature you recorded?",
            category: "Vital Signs",
            timestamp: "2:35 PM"
        },
        {
            id: 3,
            question: "Are you experiencing any difficulty breathing or shortness of breath, especially during physical activity?",
            category: "Respiratory",
            timestamp: "2:36 PM"
        },
        {
            id: 4,
            question: "Have you been in contact with anyone who has been sick recently, or have you traveled anywhere in the past two weeks?",
            category: "Risk Factors",
            timestamp: "2:37 PM"
        },
        {
            id: 5,
            question: "On a scale of 1-10, how would you rate your overall discomfort or pain level?",
            category: "Symptom Severity",
            timestamp: "2:38 PM"
        }
    ];

    const messagesContainer = document.getElementById('chat-messages');
    if (!messagesContainer) return;

    // Add questions one by one with delay
    doctorQuestions.forEach((question, index) => {
        setTimeout(() => {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message doctor-message';
            messageDiv.innerHTML = `
                <div class="message-avatar">
                    <i class="fas fa-user-md"></i>
                </div>
                <div class="message-content">
                    <div style="display: flex; align-items: center; margin-bottom: 8px;">
                        <i class="fas fa-file-text" style="color: #06B6D4; margin-right: 8px; font-size: 12px;"></i>
                        <span style="color: #06B6D4; font-size: 12px; font-weight: 500;">${question.category}</span>
                    </div>
                    <p>${question.question}</p>
                    <span class="message-time">${question.timestamp}</span>
                </div>
            `;
            messagesContainer.appendChild(messageDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }, index * 500 + 500);
    });

    // Show typing indicator
    setTimeout(() => {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.classList.remove('hidden');
            setTimeout(() => {
                typingIndicator.classList.add('hidden');
            }, 3000);
        }
    }, 1000);
}

// Step 6: Question Interface
function initializeQuestionInterface() {
    patientAnswers = [];
    currentQuestionIndex = 0;
    displayCurrentQuestion();
    updateQuestionDots();
}

function displayCurrentQuestion() {
    if (currentQuestionIndex >= doctorQuestions.length) return;

    const question = doctorQuestions[currentQuestionIndex];
    const container = document.getElementById('question-container');
    if (!container) return;

    const iconClass = getQuestionIcon(question.category);
    const iconColor = getQuestionColor(question.category);

    container.innerHTML = `
        <div class="current-question" style="background: rgba(255, 255, 255, 0.2); border-radius: 16px; padding: 24px;">
            <div style="display: flex; align-items: flex-start; gap: 16px; margin-bottom: 24px;">
                <div style="width: 48px; height: 48px; background: ${iconColor}; border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                    <i class="${iconClass}" style="color: white; font-size: 20px;"></i>
                </div>
                <div style="flex: 1;">
                    <div style="background: rgba(255, 255, 255, 0.2); padding: 6px 12px; border-radius: 16px; display: inline-block; margin-bottom: 8px;">
                        <span style="color: rgba(255, 255, 255, 0.8); font-size: 12px; font-weight: 500;">${question.category}</span>
                    </div>
                    <h3 style="color: white; font-weight: 600; font-size: 18px; margin-bottom: 8px;">
                        Question ${currentQuestionIndex + 1}
                    </h3>
                    <p style="color: rgba(255, 255, 255, 0.9);">${question.question}</p>
                </div>
            </div>
            
            <div class="answer-input">
                ${generateAnswerInput(question)}
            </div>
        </div>
    `;

    updateQuestionProgress();
    updateNavigationButtons();
}

function generateAnswerInput(question) {
    if (question.category === 'Symptom Severity') {
        return `
            <label style="color: white; font-weight: 500; margin-bottom: 12px; display: block;">Pain Level (1-10)</label>
            <div style="display: flex; gap: 8px; margin-bottom: 16px;">
                ${Array.from({length: 10}, (_, i) => i + 1).map(num => `
                    <button type="button" class="pain-scale-btn" data-value="${num}" 
                            style="width: 40px; height: 40px; border-radius: 50%; border: 2px solid rgba(255, 255, 255, 0.4); 
                                   background: transparent; color: white; font-weight: 600; cursor: pointer; transition: all 0.3s ease;"
                            onclick="selectPainLevel(${num})">${num}</button>
                `).join('')}
            </div>
            <div style="display: flex; justify-content: space-between; color: rgba(255, 255, 255, 0.6); font-size: 14px;">
                <span>No pain</span>
                <span>Severe pain</span>
            </div>
        `;
    } else if (question.category === 'Vital Signs') {
        return `
            <label style="color: white; font-weight: 500; margin-bottom: 8px; display: block;">Temperature Reading</label>
            <div style="display: grid; grid-template-columns: 1fr auto; gap: 16px;">
                <input type="number" step="0.1" placeholder="e.g., 101.5" id="temp-input"
                       style="padding: 12px 16px; background: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.3); 
                              border-radius: 12px; color: white; font-size: 14px;"
                       oninput="updateTemperatureAnswer()">
                <select id="temp-unit" onchange="updateTemperatureAnswer()"
                        style="padding: 12px 16px; background: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.3); 
                               border-radius: 12px; color: white; font-size: 14px;">
                    <option value="°F">°F</option>
                    <option value="°C">°C</option>
                </select>
            </div>
        `;
    } else {
        return `
            <label style="color: white; font-weight: 500; margin-bottom: 8px; display: block;">Your Answer</label>
            <textarea id="text-answer" rows="4" placeholder="Please provide as much detail as possible..."
                      style="width: 100%; padding: 12px 16px; background: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.3); 
                             border-radius: 12px; color: white; font-size: 14px; resize: vertical;"
                      oninput="updateTextAnswer()"></textarea>
            <div style="text-align: right; margin-top: 8px;">
                <span id="char-count" style="color: rgba(255, 255, 255, 0.6); font-size: 12px;">0 characters</span>
            </div>
        `;
    }
}

function getQuestionIcon(category) {
    switch(category) {
        case 'Vital Signs': return 'fas fa-thermometer-half';
        case 'Respiratory': return 'fas fa-lungs';
        case 'Risk Factors': return 'fas fa-users';
        case 'Symptom Onset': return 'fas fa-clock';
        case 'Symptom Severity': return 'fas fa-exclamation-triangle';
        default: return 'fas fa-question-circle';
    }
}

function getQuestionColor(category) {
    switch(category) {
        case 'Vital Signs': return 'linear-gradient(135deg, #EF4444, #F97316)';
        case 'Respiratory': return 'linear-gradient(135deg, #3B82F6, #06B6D4)';
        case 'Risk Factors': return 'linear-gradient(135deg, #8B5CF6, #EC4899)';
        case 'Symptom Onset': return 'linear-gradient(135deg, #6B7280, #374151)';
        case 'Symptom Severity': return 'linear-gradient(135deg, #F59E0B, #EAB308)';
        default: return 'linear-gradient(135deg, #6B7280, #374151)';
    }
}

function selectPainLevel(level) {
    // Update answer
    patientAnswers[currentQuestionIndex] = level.toString();
    
    // Update button styles
    const buttons = document.querySelectorAll('.pain-scale-btn');
    buttons.forEach(btn => {
        btn.style.background = 'transparent';
        btn.style.borderColor = 'rgba(255, 255, 255, 0.4)';
    });
    
    const selectedBtn = document.querySelector(`.pain-scale-btn[data-value="${level}"]`);
    if (selectedBtn) {
        selectedBtn.style.background = '#EF4444';
        selectedBtn.style.borderColor = '#EF4444';
    }
    
    updateNavigationButtons();
}

function updateTemperatureAnswer() {
    const tempInput = document.getElementById('temp-input');
    const tempUnit = document.getElementById('temp-unit');
    
    if (tempInput && tempUnit && tempInput.value) {
        patientAnswers[currentQuestionIndex] = `${tempInput.value} ${tempUnit.value}`;
    } else {
        patientAnswers[currentQuestionIndex] = '';
    }
    
    updateNavigationButtons();
}

function updateTextAnswer() {
    const textAnswer = document.getElementById('text-answer');
    const charCount = document.getElementById('char-count');
    
    if (textAnswer) {
        patientAnswers[currentQuestionIndex] = textAnswer.value;
        if (charCount) {
            charCount.textContent = `${textAnswer.value.length} characters`;
        }
    }
    
    updateNavigationButtons();
}

function updateQuestionProgress() {
    const progressFill = document.getElementById('question-progress');
    const questionCounter = document.getElementById('question-counter');
    
    if (progressFill) {
        const progress = ((currentQuestionIndex + 1) / doctorQuestions.length) * 100;
        progressFill.style.width = `${progress}%`;
    }
    
    if (questionCounter) {
        questionCounter.textContent = `${currentQuestionIndex + 1} of ${doctorQuestions.length}`;
    }
}

function updateQuestionDots() {
    const dotsContainer = document.getElementById('question-dots');
    if (!dotsContainer) return;
    
    dotsContainer.innerHTML = doctorQuestions.map((_, index) => {
        let className = 'question-dot';
        if (index === currentQuestionIndex) className += ' active';
        else if (patientAnswers[index]) className += ' completed';
        
        return `<div class="${className}" style="width: 12px; height: 12px; border-radius: 50%; margin: 0 4px; transition: all 0.3s ease;
                ${index === currentQuestionIndex ? 'background: #10B981; transform: scale(1.25);' :
                  patientAnswers[index] ? 'background: #10B981;' : 'background: rgba(255, 255, 255, 0.3);'}"></div>`;
    }).join('');
}

function updateNavigationButtons() {
    const prevBtn = document.getElementById('prev-question');
    const nextBtn = document.getElementById('next-question');
    
    if (prevBtn) {
        prevBtn.disabled = currentQuestionIndex === 0;
    }
    
    if (nextBtn) {
        const hasAnswer = patientAnswers[currentQuestionIndex] && patientAnswers[currentQuestionIndex].trim() !== '';
        
        if (currentQuestionIndex === doctorQuestions.length - 1) {
            nextBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Answers';
            nextBtn.onclick = submitAllAnswers;
            nextBtn.disabled = !hasAnswer;
        } else {
            nextBtn.innerHTML = 'Next <i class="fas fa-arrow-right"></i>';
            nextBtn.onclick = nextQuestion;
            nextBtn.disabled = !hasAnswer;
        }
    }
    
    updateQuestionDots();
}

function nextQuestion() {
    if (currentQuestionIndex < doctorQuestions.length - 1) {
        currentQuestionIndex++;
        displayCurrentQuestion();
    }
}

function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        displayCurrentQuestion();
    }
}

function submitAllAnswers() {
    const allAnswered = doctorQuestions.every((_, index) => 
        patientAnswers[index] && patientAnswers[index].trim() !== ''
    );
    
    if (!allAnswered) {
        alert('Please answer all questions before submitting.');
        return;
    }
    
    goToStep(7);
}

// Step 7: Final Diagnosis
function startFinalDiagnosis() {
    runFinalAnalysis();
}

function runFinalAnalysis() {
    const steps = [
        'Reviewing patient responses...',
        'Analyzing symptom patterns...',
        'Comparing with medical guidelines...',
        'Finalizing diagnosis...'
    ];

    const container = document.getElementById('final-analysis-steps');
    if (!container) return;

    container.innerHTML = steps.map((step, index) => `
        <div class="analysis-step" id="final-step-${index}">
            <div class="analysis-step-icon">
                <i class="fas fa-activity"></i>
            </div>
            <div class="analysis-step-text">${step}</div>
        </div>
    `).join('');

    let currentStepIndex = 0;
    const interval = setInterval(() => {
        const currentStepEl = document.getElementById(`final-step-${currentStepIndex}`);
        if (currentStepEl) {
            currentStepEl.classList.add('active');
            
            const progressBar = document.createElement('div');
            progressBar.className = 'analysis-step-progress';
            currentStepEl.querySelector('.analysis-step-text').appendChild(progressBar);
        }

        setTimeout(() => {
            if (currentStepEl) {
                currentStepEl.classList.remove('active');
                currentStepEl.classList.add('completed');
                currentStepEl.querySelector('.analysis-step-icon').innerHTML = '<i class="fas fa-check-circle"></i>';
            }

            currentStepIndex++;
            
            if (currentStepIndex >= steps.length) {
                clearInterval(interval);
                setTimeout(() => {
                    displayFinalDiagnosis();
                }, 1000);
            }
        }, 2000);
    }, 2500);
}

function displayFinalDiagnosis() {
    finalDiagnosis = {
        primaryDiagnosis: 'Viral Upper Respiratory Infection',
        icdCode: 'J06.9',
        confidence: 92,
        severity: 'Mild to Moderate',
        expectedDuration: '7-10 days',
        clinicalNotes: 'Patient presents with classic symptoms of viral upper respiratory infection. Recent onset, fever pattern, and exposure history support this diagnosis. No signs of bacterial infection at this time.',
        recommendations: [
            'Rest and adequate hydration',
            'Over-the-counter pain relievers as needed',
            'Warm salt water gargles for sore throat',
            'Return if symptoms worsen or persist beyond 10 days'
        ],
        redFlags: [
            'Difficulty breathing or shortness of breath',
            'High fever (>103°F) persisting more than 3 days',
            'Severe headache or neck stiffness',
            'Chest pain or persistent cough with blood'
        ]
    };

    // Hide analysis and show results
    const analysisElement = document.getElementById('diagnosis-analysis');
    const resultsElement = document.getElementById('diagnosis-results');
    
    if (analysisElement) analysisElement.classList.add('hidden');
    if (resultsElement) resultsElement.classList.remove('hidden');

    // Populate immediate care recommendations
    const immediateCareContainer = document.getElementById('immediate-care-list');
    if (immediateCareContainer) {
        immediateCareContainer.innerHTML = finalDiagnosis.recommendations.map((rec, index) => `
            <div style="display: flex; align-items: flex-start; background: rgba(255, 255, 255, 0.1); border-radius: 8px; padding: 12px; margin-bottom: 8px; animation: slideInLeft 0.3s ease-out ${index * 0.1}s both;">
                <i class="fas fa-check-circle" style="color: #10B981; margin-right: 12px; margin-top: 2px; flex-shrink: 0;"></i>
                <span style="color: rgba(255, 255, 255, 0.9); font-size: 14px;">${rec}</span>
            </div>
        `).join('');
    }

    // Populate warning signs
    const warningSignsContainer = document.getElementById('warning-signs-list');
    if (warningSignsContainer) {
        warningSignsContainer.innerHTML = finalDiagnosis.redFlags.map((flag, index) => `
            <div style="display: flex; align-items: flex-start; background: rgba(239, 68, 68, 0.2); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 8px; padding: 12px; margin-bottom: 8px; animation: slideInRight 0.3s ease-out ${index * 0.1}s both;">
                <i class="fas fa-exclamation-triangle" style="color: #EF4444; margin-right: 12px; margin-top: 2px; flex-shrink: 0;"></i>
                <span style="color: #FCA5A5; font-size: 14px;">${flag}</span>
            </div>
        `).join('');
    }
}

// Step 8: Prescription
function generatePrescription() {
    setTimeout(() => {
        const generatingElement = document.getElementById('prescription-generating');
        const displayElement = document.getElementById('prescription-display');
        
        if (generatingElement) generatingElement.classList.add('hidden');
        if (displayElement) displayElement.classList.remove('hidden');
        
        populatePrescriptionData();
    }, 3000);
}

function populatePrescriptionData() {
    // Set patient name in prescription
    const prescriptionPatientElement = document.getElementById('prescription-patient');
    if (prescriptionPatientElement) {
        prescriptionPatientElement.textContent = `${patientData.name}, ${patientData.age} years`;
    }

    // Populate medications
    const medications = [
        {
            name: 'Acetaminophen',
            dosage: '500mg',
            frequency: 'Every 6 hours as needed',
            duration: '7 days',
            instructions: 'Take with food. Do not exceed 3000mg in 24 hours.',
            quantity: '28 tablets'
        },
        {
            name: 'Throat Lozenges',
            dosage: '1 lozenge',
            frequency: 'Every 2-3 hours as needed',
            duration: '5-7 days',
            instructions: 'Allow to dissolve slowly in mouth',
            quantity: '20 lozenges'
        }
    ];

    const medicationsContainer = document.getElementById('medications-list');
    if (medicationsContainer) {
        medicationsContainer.innerHTML = medications.map((med, index) => `
            <div style="background: rgba(255, 255, 255, 0.1); border-radius: 12px; padding: 16px; border-left: 4px solid #8B5CF6; margin-bottom: 16px; animation: slideInUp 0.3s ease-out ${index * 0.1}s both;">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                    <div>
                        <h4 style="color: white; font-weight: 600; font-size: 18px; margin-bottom: 8px;">${med.name}</h4>
                        <div style="color: rgba(255, 255, 255, 0.9); font-size: 14px;">
                            <p style="margin-bottom: 4px;"><span style="font-weight: 500;">Dosage:</span> ${med.dosage}</p>
                            <p style="margin-bottom: 4px;"><span style="font-weight: 500;">Frequency:</span> ${med.frequency}</p>
                            <p style="margin-bottom: 4px;"><span style="font-weight: 500;">Duration:</span> ${med.duration}</p>
                            <p><span style="font-weight: 500;">Quantity:</span> ${med.quantity}</p>
                        </div>
                    </div>
                    <div>
                        <p style="color: rgba(255, 255, 255, 0.8); font-size: 14px;">
                            <span style="font-weight: 500;">Instructions:</span><br>
                            ${med.instructions}
                        </p>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Populate general instructions
    const instructions = [
        'Rest and maintain adequate hydration',
        'Use a humidifier or breathe steam from hot shower',
        'Gargle with warm salt water 2-3 times daily',
        'Return if symptoms worsen or persist beyond 10 days'
    ];

    const instructionsContainer = document.getElementById('general-instructions');
    if (instructionsContainer) {
        instructionsContainer.innerHTML = instructions.map((instruction, index) => `
            <div style="display: flex; align-items: flex-start; background: rgba(255, 255, 255, 0.1); border-radius: 8px; padding: 12px; margin-bottom: 8px; animation: slideInLeft 0.3s ease-out ${index * 0.1}s both;">
                <div style="width: 8px; height: 8px; background: #3B82F6; border-radius: 50%; margin-right: 12px; margin-top: 8px; flex-shrink: 0;"></div>
                <span style="color: rgba(255, 255, 255, 0.9);">${instruction}</span>
            </div>
        `).join('');
    }
}

function sendPrescription() {
    const sendMethod = document.querySelector('input[name="sendMethod"]:checked').value;
    const sendBtn = document.getElementById('send-prescription');
    
    // Disable button and show loading
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    
    setTimeout(() => {
        // Show success message
        const sentElement = document.getElementById('prescription-sent');
        if (sentElement) {
            sentElement.classList.remove('hidden');
        }
        
        // Update button
        sendBtn.innerHTML = '<i class="fas fa-check-circle"></i> Sent Successfully';
        sendBtn.style.background = '#10B981';
        
        // Scroll to success message
        sentElement.scrollIntoView({ behavior: 'smooth' });
    }, 2000);
}

function downloadPrescription() {
    const prescriptionData = `
MedAI Diagnosis - Digital Prescription

Prescription ID: RX-2025-001234
Date: ${new Date().toLocaleDateString()}
Patient: ${patientData.name}, ${patientData.age} years

Prescribing Physician: Dr. Sarah Johnson
License: MD #12345

Diagnosis: ${finalDiagnosis?.primaryDiagnosis}
ICD-10: ${finalDiagnosis?.icdCode}

MEDICATIONS:
- Acetaminophen 500mg
  Every 6 hours as needed for 7 days
  Instructions: Take with food. Do not exceed 3000mg in 24 hours.
  Quantity: 28 tablets

- Throat Lozenges 1 lozenge
  Every 2-3 hours as needed for 5-7 days
  Instructions: Allow to dissolve slowly in mouth
  Quantity: 20 lozenges

GENERAL INSTRUCTIONS:
- Rest and maintain adequate hydration
- Use a humidifier or breathe steam from hot shower
- Gargle with warm salt water 2-3 times daily
- Return if symptoms worsen or persist beyond 10 days

Pharmacy: MedAI Partner Pharmacy
Address: 123 Health Street, Medical City, MC 12345
Phone: (555) 987-6543
    `;

    const element = document.createElement('a');
    const file = new Blob([prescriptionData], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `prescription-RX-2025-001234.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

function goHome() {
    window.location.reload();
}

function startOver() {
    // Reset all data
    patientData = {
        name: '',
        age: '',
        symptoms: [],
        medicalHistory: '',
        medications: ''
    };
    aiAnalysis = null;
    doctorQuestions = [];
    patientAnswers = [];
    finalDiagnosis = null;
    currentQuestionIndex = 0;
    
    // Go to step 1
    goToStep(1);
    
    // Reset form
    const form = document.getElementById('patient-form');
    if (form) {
        form.reset();
    }
    
    // Clear selected symptoms
    updateSelectedSymptomsDisplay();
}