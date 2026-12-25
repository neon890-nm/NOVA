
/* =================================
   NOVA - JAVASCRIPT
================================= */

// Get HTML elements
const landing = document.getElementById("landing");
const dashboard = document.getElementById("dashboard");
const authOverlay = document.getElementById("authOverlay");
const authForm = document.getElementById("authForm");

let authMode = "login";


// =================================
// AUTHENTICATION
// =================================

function openAuth(mode) {

    authMode = mode;

    authOverlay.classList.add("show");

    updateAuthForm();

    document.getElementById("authMessage").textContent = "";
}


function closeAuth() {
    authOverlay.classList.remove("show");
    authForm.reset();
}


function switchAuth(event) {

    event.preventDefault();

    authMode = authMode === "login" ? "signup" : "login";

    updateAuthForm();

    document.getElementById("authMessage").textContent = "";
}


function updateAuthForm() {

    const title = document.getElementById("authTitle");
    const subtitle = document.getElementById("authSubtitle");
    const nameGroup = document.getElementById("nameGroup");
    const switchText = document.getElementById("authSwitch");
    const submitButton = document.querySelector(".auth-submit");

    if (authMode === "signup") {

        title.textContent = "Create Account";

        subtitle.textContent = "Join NOVA and explore your digital workspace.";

        nameGroup.style.display = "block";

        document.getElementById("nameInput").required = true;

        submitButton.textContent = "Create Account →";

        switchText.innerHTML =
            'Already have an account? <a href="#" onclick="switchAuth(event)">Sign In</a>';

    } else {

        title.textContent = "Welcome Back";

        subtitle.textContent = "Sign in to continue to NOVA.";

        nameGroup.style.display = "none";

        document.getElementById("nameInput").required = false;

        submitButton.textContent = "Continue →";

        switchText.innerHTML =
            'Don\'t have an account? <a href="#" onclick="switchAuth(event)">Sign Up</a>';
    }
}


// =================================
// FORM SUBMISSION
// =================================

authForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("nameInput").value.trim();

    const email = document.getElementById("emailInput").value.trim().toLowerCase();

    const password = document.getElementById("passwordInput").value;

    const message = document.getElementById("authMessage");

    // SIGN UP
    if (authMode === "signup") {

        if (name.length < 2) {
            message.textContent = "Please enter a valid name.";
            return;
        }

        const user = {
            name: name,
            email: email
        };

        // Save demo profile, not the password
        localStorage.setItem("novaUser", JSON.stringify(user));

        localStorage.setItem("novaLoggedIn", "true");

        startDashboard(user);

    }

    // LOGIN
    else {

        const savedUser = localStorage.getItem("novaUser");

        if (!savedUser) {

            message.textContent = "No demo account found. Please sign up first.";

            return;
        }

        const user = JSON.parse(savedUser);

        if (user.email !== email) {

            message.textContent = "Email does not match the demo account.";

            return;
        }

        localStorage.setItem("novaLoggedIn", "true");

        startDashboard(user);

    }

});


// =================================
// OPEN DASHBOARD
// =================================

function startDashboard(user) {

    landing.style.display = "none";

    dashboard.classList.add("active");

    authOverlay.classList.remove("show");

    document.getElementById("welcomeName").textContent = user.name;

    document.getElementById("sidebarName").textContent = user.name;

    document.getElementById("userAvatar").textContent =
        user.name.charAt(0).toUpperCase();

    authForm.reset();

}


// =================================
// SIGN OUT
// =================================

function logout() {

    localStorage.removeItem("novaLoggedIn");

    dashboard.classList.remove("active");

    landing.style.display = "block";

    closeAuth();

}


// =================================
// CHECK LOGIN ON PAGE REFRESH
// =================================

window.addEventListener("DOMContentLoaded", function() {

    const loggedIn = localStorage.getItem("novaLoggedIn");

    const savedUser = localStorage.getItem("novaUser");

    if (loggedIn === "true" && savedUser) {

        try {

            const user = JSON.parse(savedUser);

            if (user.name && user.email) {
                startDashboard(user);
            }

        } catch (error) {

            localStorage.removeItem("novaLoggedIn");

        }
    }

});


// =================================
// MOBILE NAVIGATION
// =================================

function toggleMobileMenu() {

    document.querySelector(".nav-links").classList.toggle("open");

}


function toggleSidebar() {

    document.getElementById("sidebar").classList.toggle("open");

}


// =================================
// CHAT SYSTEM
// =================================

const chatForm = document.getElementById("chatForm");

const chatInput = document.getElementById("chatInput");

const chatMessages = document.getElementById("chatMessages");


function addMessage(message, sender) {

    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message");

    if (sender === "user") {
        messageDiv.classList.add("user-message");
    }

    const avatar = document.createElement("div");

    avatar.classList.add("message-avatar");

    avatar.textContent = sender === "user" ? "U" : "✦";

    const content = document.createElement("div");

    content.classList.add("message-content");

    const name = document.createElement("strong");

    name.textContent = sender === "user" ? "YOU" : "NOVA";

    const paragraph = document.createElement("p");

    paragraph.textContent = message;

    content.appendChild(name);

    content.appendChild(paragraph);

    messageDiv.appendChild(avatar);

    messageDiv.appendChild(content);

    chatMessages.appendChild(messageDiv);

    chatMessages.scrollTop = chatMessages.scrollHeight;

}


// =================================
// SIMULATED AI RESPONSE
// =================================

function generateResponse(message) {

    const text = message.toLowerCase();

    if (text.includes("hello") || text.includes("hi")) {

        return "Hello! It's great to have you here. What would you like to explore today?";

    }

    if (text.includes("who are you") || text.includes("your name")) {

        return "I'm NOVA, your digital assistant interface. I'm currently running in demo mode, but we'll connect a real AI model in a later development phase.";

    }

    if (text.includes("study") || text.includes("learn")) {

        return "Let's make learning easier! Start by identifying your topic, divide it into smaller sections, and focus on understanding one section at a time.";

    }

    if (text.includes("idea") || text.includes("creative")) {

        return "Here is an idea: build a personal digital workspace that combines your notes, tasks, learning resources and creative projects.";

    }

    if (text.includes("time") || text.includes("plan")) {

        return "Try organizing your day into three parts: important tasks, learning activities and personal time. Start with the most important task.";

    }

    if (text.includes("help")) {

        return "Of course! I can help you brainstorm, explain concepts, organize tasks and explore new ideas. Tell me what you are working on.";

    }

    return "That's interesting! I'm currently using a basic demo response system. In our next development phase, we'll connect NOVA to a real AI API so it can understand and answer a much wider range of questions.";

}


// =================================
// SEND CHAT MESSAGE
// =================================

chatForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const message = chatInput.value.trim();

    if (!message) return;

    // Show user's message
    addMessage(message, "user");

    chatInput.value = "";

    // Simulate thinking time
    const typing = document.createElement("div");

    typing.className = "message";

    typing.id = "typingIndicator";

    const typingText = document.createElement("div");

    typingText.className = "message-content";

    typingText.textContent = "NOVA is thinking...";

    typing.appendChild(typingText);

    chatMessages.appendChild(typing);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    setTimeout(function() {

        const indicator = document.getElementById("typingIndicator");

        if (indicator) {
            indicator.remove();
        }

        const response = generateResponse(message);

        addMessage(response, "nova");

    }, 1000);

});


// =================================
// QUICK ACTIONS
// =================================

function setPrompt(prompt) {

    chatInput.value = prompt;

    chatInput.focus();

}


// =================================
// NEW CONVERSATION
// =================================

function newChat() {

    chatMessages.innerHTML = "";

    addMessage(
        "Hello! I'm NOVA. What would you like to talk about?",
        "nova"
    );

    document.getElementById("sidebar").classList.remove("open");

}


// =================================
// HISTORY AND SETTINGS
// =================================

function showHistory() {

    alert("Conversation history will be added in a future update.");

}


function showSettings() {

    alert("NOVA settings will be available in a future update.");

    document.getElementById("sidebar").classList.remove("open");

}
