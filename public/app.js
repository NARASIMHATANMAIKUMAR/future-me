// Initialize Lucide icons
lucide.createIcons();

// Feature card mouse move spot glow effect
document.querySelectorAll('.feature-card').forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--x', `${x}px`);
        card.style.setProperty('--y', `${y}px`);
    });
});

// Trigger Progress Bar Animation on scroll view entry
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if(entry.isIntersecting) {
            entry.target.style.width = entry.target.getAttribute('data-width');
        }
    });
}, { threshold: 0.1 });

document.querySelectorAll('.progress-bar-fill').forEach(bar => {
    observer.observe(bar);
});

// Deterministic variant code generation
function generateVariantCode(name, age) {
    let hash = 0;
    const str = (name || "variant") + age;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hex = Math.abs(hash).toString(16).slice(0, 3).toUpperCase();
    return `${hex}-${age}`;
}

// Global reference for generated letter content (for download function)
let currentTimelineData = null;

// Tab switcher functionality
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        // Toggle active button
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Toggle active panel
        const targetTab = btn.getAttribute('data-tab');
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`panel-${targetTab}`).classList.add('active');
    });
});

// Client-side Form Validation
function validateForm() {
    const name = document.getElementById('name').value.trim();
    const age = document.getElementById('age').value.trim();
    const goal = document.getElementById('goal').value.trim();
    const fear = document.getElementById('fear').value.trim();
    const habits = document.getElementById('habits').value.trim();
    const dream = document.getElementById('dream').value.trim();
    const challenges = document.getElementById('challenges').value.trim();
    const mood = document.getElementById('mood').value.trim();

    const errors = [];

    if (!name) errors.push("Please provide your name.");
    if (!age) {
        errors.push("Please provide your age.");
    } else {
        const ageNum = parseInt(age, 10);
        if (isNaN(ageNum) || ageNum <= 0 || ageNum > 120) {
            errors.push("Please enter a valid age (positive number under 120).");
        }
    }
    if (!goal) errors.push("Specify your biggest goal.");
    if (!fear) errors.push("Describe your biggest fear.");
    if (!habits) errors.push("Detail your current daily habits.");
    if (!dream) errors.push("Describe your dream life in 5 years.");
    if (!challenges) errors.push("List the current challenges you face.");

    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

// Loading Stages Simulation helper
function startLoadingSimulation(completionCallback) {
    const loadingScreen = document.getElementById('loading-screen');
    const loadingStage = document.getElementById('loading-stage');
    const loadingProgress = document.getElementById('loading-progress');
    const loadingSubtext = document.getElementById('loading-subtext');

    loadingScreen.style.display = 'flex';
    loadingProgress.style.width = '0%';

    const stages = [
        { progress: 25, title: "Analyzing Habits...", sub: "Calibrating temporal neural framework..." },
        { progress: 50, title: "Building Timeline...", sub: "Reconstructing vector coordinates..." },
        { progress: 75, title: "Projecting Future...", sub: "Synthesizing parallel consciousness pathways..." },
        { progress: 100, title: "Generating Future Self...", sub: "Opening temporal wormhole connection..." }
    ];

    let currentStageIndex = 0;
    
    // Smooth progress fill interval
    let progressVal = 0;
    const progressInterval = setInterval(() => {
        if (progressVal < 95) {
            progressVal += 1;
            loadingProgress.style.width = `${progressVal}%`;
        }

        // Switch stages based on progress levels
        const stage = stages[currentStageIndex];
        if (stage && progressVal >= stage.progress - 10) {
            loadingStage.textContent = stage.title;
            loadingSubtext.textContent = stage.sub;
            currentStageIndex++;
        }
    }, 40);

    return {
        complete: () => {
            clearInterval(progressInterval);
            loadingProgress.style.width = '100%';
            loadingStage.textContent = "Timeline Synced";
            loadingSubtext.textContent = "Temporal node established.";

            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    loadingScreen.style.opacity = '1';
                    if (completionCallback) completionCallback();
                }, 400);
            }, 600);
        },
        abort: (errorText) => {
            clearInterval(progressInterval);
            loadingScreen.style.display = 'none';
            alert(errorText || "Quantum simulation failed. Please try again.");
        }
    };
}

// Main generation timeline flow
async function triggerTimelineSimulation() {
    const errorBlock = document.getElementById('form-error');
    errorBlock.style.display = 'none';
    errorBlock.innerHTML = '';

    // Validate inputs first
    const validation = validateForm();
    if (!validation.isValid) {
        errorBlock.style.display = 'block';
        validation.errors.forEach(err => {
            const p = document.createElement('div');
            p.textContent = `• ${err}`;
            errorBlock.appendChild(p);
        });
        errorBlock.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
    }

    const payload = {
        name: document.getElementById('name').value.trim(),
        age: parseInt(document.getElementById('age').value.trim(), 10),
        goal: document.getElementById('goal').value.trim(),
        fear: document.getElementById('fear').value.trim(),
        habits: document.getElementById('habits').value.trim(),
        dreamLife: document.getElementById('dream').value.trim(),
        challenges: document.getElementById('challenges').value.trim(),
        mood: document.getElementById('mood').value.trim()
    };

    // Start UI Loader
    let loader = startLoadingSimulation(() => {
        // Callback after loading screen closes - render results
        renderSimulationResults(payload, currentTimelineData);
    });

    try {
        const response = await fetch('/api/generate-future-self', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        
        if (response.ok && data.success) {
            currentTimelineData = data;
            // Let the loader finish. Once finished, it invokes rendering results.
            loader.complete();
        } else {
            const errMsg = data.errors ? data.errors.join(", ") : (data.message || "Endpoint error.");
            loader.abort(`Timeline projection failed: ${errMsg}`);
        }
    } catch (err) {
        console.error("Fetch generation failure:", err);
        loader.abort("Network connectivity failed. Verify server status.");
    }
}

// Display generated AI contents in UI
function renderSimulationResults(inputs, results) {
    // 1. Swap Form for Results Panel
    document.getElementById('form-container').style.display = 'none';
    document.getElementById('results-container').style.display = 'flex';

    // 2. Set Tab Panel content
    document.getElementById('panel-letter').innerHTML = results.letter;
    
    // Set Profile details
    document.getElementById('prof-career').textContent = results.profile.futureCareer;
    document.getElementById('prof-achievement').textContent = results.profile.keyAchievement;
    document.getElementById('prof-routine').textContent = results.profile.dailyRoutine;
    document.getElementById('prof-message').textContent = `"${results.profile.personalMessage}"`;

    // Set Share Card details
    document.getElementById('share-name').textContent = inputs.name;
    document.getElementById('share-identity').textContent = `${results.profile.futureCareer} (${results.profile.futureAge})`;
    document.getElementById('share-quote').textContent = results.profile.personalMessage;

    // 3. Update Snapshot alignment board below
    document.getElementById('snapshot-title').textContent = `Vector Core: ${inputs.name}`;
    const variantCode = generateVariantCode(inputs.name, inputs.age);
    document.getElementById('snapshot-variant').textContent = `Timeline Variant #${variantCode}-Optimized`;
    
    const stabilitySpan = document.getElementById('snapshot-stability');
    stabilitySpan.textContent = `${results.profile.confidenceLevel}% Stability`;
    
    document.getElementById('snapshot-age').textContent = results.profile.futureAge;
    document.getElementById('snapshot-career').textContent = results.profile.futureCareer;
    document.getElementById('snapshot-confidence').textContent = `${results.profile.confidenceLevel}%`;
    
    const confidenceBar = document.getElementById('snapshot-progress');
    confidenceBar.style.width = '0%';
    setTimeout(() => {
        confidenceBar.style.width = `${results.profile.confidenceLevel}%`;
    }, 100);

    const primaryHabit = document.getElementById('snapshot-habit');
    if (results.habits && results.habits.length > 0) {
        primaryHabit.textContent = results.habits[0];
    } else {
        primaryHabit.textContent = results.profile.keyAchievement.slice(0, 30) + "...";
    }

    // 4. Activate Chat panel on the right
    const chatTitle = document.getElementById('chat-title-label');
    const chatStatus = document.getElementById('chat-status-indicator');
    chatTitle.textContent = `Future You (${results.profile.futureAge})`;
    chatStatus.style.background = '#10B981';
    chatStatus.style.boxShadow = '0 0 10px #10B981';

    // Clear system offline logs, display greeting
    const chatBox = document.getElementById('chat-box');
    chatBox.innerHTML = `
        <div class="message future">
            <div class="message-avatar" style="background: var(--gradient-main)"><i data-lucide="sparkles" size="14" style="color: white;"></i></div>
            <div class="message-content">${results.introduction}</div>
        </div>
    `;

    // Unlock forms
    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send-btn');
    chatInput.disabled = false;
    chatInput.placeholder = "Ask your future self...";
    chatSendBtn.disabled = false;

    // Refresh lucide icons
    lucide.createIcons();
}

// Chat Send submit logic
const chatForm = document.getElementById('chat-form');
chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const chatInput = document.getElementById('chat-input');
    const chatSendBtn = document.getElementById('chat-send-btn');
    const chatBox = document.getElementById('chat-box');
    const userMsgText = chatInput.value.trim();

    if (!userMsgText) return;

    // 1. Render User Message immediately
    const userMsgDiv = document.createElement('div');
    userMsgDiv.className = 'message user';
    userMsgDiv.innerHTML = `
        <div class="message-avatar"><i data-lucide="user" size="14"></i></div>
        <div class="message-content">${escapeHTML(userMsgText)}</div>
    `;
    chatBox.appendChild(userMsgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    // Clear input & disable temporarily
    chatInput.value = '';
    chatInput.disabled = true;
    chatSendBtn.disabled = true;

    // 2. Render typing indicator
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message future typing-msg-indicator';
    typingDiv.innerHTML = `
        <div class="message-avatar" style="background: var(--gradient-main)"><i data-lucide="sparkles" size="14" style="color: white;"></i></div>
        <div class="message-content typing-indicator"><span></span><span></span><span></span></div>
    `;
    chatBox.appendChild(typingDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    lucide.createIcons();

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: userMsgText })
        });

        const data = await response.json();
        typingDiv.remove();

        if (response.ok && data.success) {
            const replyDiv = document.createElement('div');
            replyDiv.className = 'message future';
            replyDiv.innerHTML = `
                <div class="message-avatar" style="background: var(--gradient-main)"><i data-lucide="sparkles" size="14" style="color: white;"></i></div>
                <div class="message-content">${data.reply}</div>
            `;
            chatBox.appendChild(replyDiv);
            chatBox.scrollTop = chatBox.scrollHeight;
        } else {
            const errDiv = document.createElement('div');
            errDiv.className = 'message system';
            errDiv.innerHTML = `
                <div class="message-avatar"><i data-lucide="alert-circle" size="14"></i></div>
                <div class="message-content" style="color: #FCA5A5;">Connection error: ${data.message || "Failed to parse reply."}</div>
            `;
            chatBox.appendChild(errDiv);
        }
    } catch (err) {
        console.error("Chat failure:", err);
        typingDiv.remove();
        const errDiv = document.createElement('div');
        errDiv.className = 'message system';
        errDiv.innerHTML = `
            <div class="message-avatar"><i data-lucide="wifi-off" size="14"></i></div>
            <div class="message-content" style="color: #FCA5A5;">Network connection failed. Try again.</div>
        `;
        chatBox.appendChild(errDiv);
    } finally {
        chatInput.disabled = false;
        chatSendBtn.disabled = false;
        chatInput.focus();
        lucide.createIcons();
    }
});

// Helper for escaping HTML tags in message chat rendering
function escapeHTML(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Copy Action for Share Card
document.getElementById('copy-btn').addEventListener('click', async () => {
    const quote = document.getElementById('share-quote').textContent;
    const name = document.getElementById('share-name').textContent;
    const identity = document.getElementById('share-identity').textContent;
    const shareText = `"${quote}"\n\n- Future projection for ${name} | ${identity}\nExplore your future self with FutureMe!`;

    const copyBtn = document.getElementById('copy-btn');
    try {
        await navigator.clipboard.writeText(shareText);
        const originalContent = copyBtn.innerHTML;
        copyBtn.innerHTML = `<i data-lucide="check" size="14"></i> Copied!`;
        lucide.createIcons();
        setTimeout(() => {
            copyBtn.innerHTML = originalContent;
            lucide.createIcons();
        }, 2000);
    } catch (err) {
        console.error("Clipboard failure:", err);
        alert("Unable to copy to clipboard automatically.");
    }
});

// Download Action for Future Letter
document.getElementById('download-btn').addEventListener('click', () => {
    if (!currentTimelineData) return;

    const letterContent = currentTimelineData.letter;
    const name = document.getElementById('name').value;
    const age = document.getElementById('age').value;
    const career = currentTimelineData.profile.futureCareer;
    
    // Construct habits text
    let habitsTxt = "";
    if (currentTimelineData.habits && currentTimelineData.habits.length > 0) {
        habitsTxt = "TOP 3 HABITS TO BUILD:\n" + currentTimelineData.habits.map((h, i) => `${i+1}. ${h}`).join("\n") + "\n\n";
    }

    // Construct action plan text
    let planTxt = "";
    if (currentTimelineData.actionPlan && currentTimelineData.actionPlan.length > 0) {
        planTxt = "ACTION PLAN FOR THIS WEEK:\n" + currentTimelineData.actionPlan.map((p, i) => `${i+1}. ${p}`).join("\n") + "\n\n";
    }

    const fileContent = `==================================================
              FUTUREME ALIGNMENT REPORT
==================================================
Name: ${name}
Target Timeline Variant: 2031 (${career})
Stability Level: ${currentTimelineData.profile.confidenceLevel}%
==================================================

LETTER FROM THE FUTURE:

${letterContent.replace(/<br\s*\/?>/g, "\n")}

==================================================
${habitsTxt}${planTxt}==================================================
Generated on FutureMe (http://localhost:3000)
`;

    const blob = new Blob([fileContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${name.toLowerCase().replace(/\s+/g, '_')}_future_letter.txt`;
    document.body.appendChild(link);
    link.click();
    
    // Clean up
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
});

// Reset Timeline button logic
document.getElementById('reset-timeline-btn').addEventListener('click', async () => {
    const errorMsg = document.getElementById('reset-error-msg');
    errorMsg.style.display = 'none';

    try {
        const response = await fetch('/api/reset', {
            method: 'POST'
        });

        const data = await response.json();
        if (response.ok && data.success) {
            // Restore form layout
            document.getElementById('results-container').style.display = 'none';
            document.getElementById('form-container').style.display = 'flex';

            // Disable chat box again
            const chatTitle = document.getElementById('chat-title-label');
            const chatStatus = document.getElementById('chat-status-indicator');
            chatTitle.textContent = `Future You (Offline)`;
            chatStatus.style.background = '#A0AEC0';
            chatStatus.style.boxShadow = '0 0 10px #A0AEC0';

            const chatBox = document.getElementById('chat-box');
            chatBox.innerHTML = `
                <div class="message system" id="chat-initial-system-msg">
                    <div class="message-avatar"><i data-lucide="bot" size="16"></i></div>
                    <div class="message-content">Initial connection established. Establishing temporal neural framework...</div>
                </div>
            `;

            const chatInput = document.getElementById('chat-input');
            const chatSendBtn = document.getElementById('chat-send-btn');
            chatInput.value = '';
            chatInput.disabled = true;
            chatInput.placeholder = "Connection offline. Establish timeline to chat...";
            chatSendBtn.disabled = true;

            currentTimelineData = null;
            lucide.createIcons();
        } else {
            errorMsg.textContent = "Failed to clear temporal nodes.";
            errorMsg.style.display = 'block';
        }
    } catch (err) {
        console.error("Reset network error:", err);
        errorMsg.textContent = "Network error. Try again.";
        errorMsg.style.display = 'block';
    }
});
