
/* =====================================================
   NOVA AI ASSISTANT
   VERSION 1.2 - PHASE 1 + PHASE 2
===================================================== */


/* =====================================================
   01. GLOBAL ELEMENTS & CONFIGURATION
===================================================== */

const landing = document.getElementById("landing");
const dashboard = document.getElementById("dashboard");
const authOverlay = document.getElementById("authOverlay");
const authForm = document.getElementById("authForm");

const chatForm = document.getElementById("chatForm");
const chatInput = document.getElementById("chatInput");
const chatMessages = document.getElementById("chatMessages");

const STORAGE = {
    user: "novaUser",
    loggedIn: "novaLoggedIn",
    conversations: "novaConversations",
    activeConversation: "novaActiveConversation"
};

let authMode = "login";

let currentConversationId = null;

let currentMessages = [];

let responseTimer = null;


/* =====================================================
   02. STORAGE HELPERS
===================================================== */

function readStorage(key, fallback = null) {

    try {

        const value = localStorage.getItem(key);

        return value === null ? fallback : JSON.parse(value);

    } catch (error) {

        console.error("Storage read error:", error);

        return fallback;

    }

}


function writeStorage(key, value) {

    try {

        localStorage.setItem(key, JSON.stringify(value));

        return true;

    } catch (error) {

        console.error("Storage write error:", error);

        return false;

    }

}


function getConversations() {

    const conversations = readStorage(STORAGE.conversations, []);

    return Array.isArray(conversations) ? conversations : [];

}


/* =====================================================
   03. AUTHENTICATION
===================================================== */

function openAuth(mode) {

    authMode = mode;

    updateAuthForm();

    document.getElementById("authMessage").textContent = "";

    authOverlay.classList.add("show");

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

    const nameInput = document.getElementById("nameInput");

    const switchText = document.getElementById("authSwitch");

    const submitButton = document.querySelector(".auth-submit");


    if (authMode === "signup") {

        title.textContent = "Create Account";

        subtitle.textContent =
            "Join NOVA and explore your digital workspace.";

        nameGroup.style.display = "block";

        nameInput.required = true;

        submitButton.textContent = "Create Account →";

        switchText.innerHTML =
            'Already have an account? <a href="#" onclick="switchAuth(event)">Sign In</a>';

    } else {

        title.textContent = "Welcome Back";

        subtitle.textContent =
            "Sign in to continue to NOVA.";

        nameGroup.style.display = "none";

        nameInput.required = false;

        submitButton.textContent = "Continue →";

        switchText.innerHTML =
            'Don\'t have an account? <a href="#" onclick="switchAuth(event)">Sign Up</a>';

    }

}


/* =====================================================
   04. SIGNUP & LOGIN PROCESS
===================================================== */

authForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("nameInput").value.trim();

    const email = document.getElementById("emailInput")
        .value.trim().toLowerCase();

    const password = document.getElementById("passwordInput").value;

    const message = document.getElementById("authMessage");


    // SIGNUP

    if (authMode === "signup") {

        if (name.length < 2) {

            message.textContent = "Please enter a valid name.";

            return;

        }

        if (password.length < 6) {

            message.textContent =
                "Password must contain at least 6 characters.";

            return;

        }

        const user = {

            name: name,

            email: email

        };

        // Save demo profile only
        writeStorage(STORAGE.user, user);

        localStorage.setItem(STORAGE.loggedIn, "true");

        startDashboard(user);

        return;

    }


    // LOGIN

    const savedUser = readStorage(STORAGE.user);

    if (!savedUser) {

        message.textContent =
            "No demo account found. Please sign up first.";

        return;

    }

    if (savedUser.email !== email) {

        message.textContent =
            "Email does not match the demo account.";

        return;

    }

    localStorage.setItem(STORAGE.loggedIn, "true");

    startDashboard(savedUser);

});


/* =====================================================
   05. DASHBOARD
===================================================== */

function startDashboard(user) {

    landing.style.display = "none";

    dashboard.classList.add("active");

    authOverlay.classList.remove("show");

    document.getElementById("welcomeName").textContent = user.name;

    document.getElementById("sidebarName").textContent = user.name;

    document.getElementById("userAvatar").textContent =
        user.name.charAt(0).toUpperCase();

    authForm.reset();

    closePanels();

    loadLastConversation();

}


function logout() {

    localStorage.removeItem(STORAGE.loggedIn);

    if (responseTimer) {

        clearTimeout(responseTimer);

        responseTimer = null;

    }

    dashboard.classList.remove("active");

    landing.style.display = "block";

    currentConversationId = null;

    currentMessages = [];

    closeAuth();

    closePanels();

}


/* =====================================================
   06. SESSION RESTORATION
===================================================== */

function restoreSession() {

    const loggedIn = localStorage.getItem(STORAGE.loggedIn);

    const savedUser = readStorage(STORAGE.user);

    if (loggedIn === "true" && savedUser &&
        savedUser.name && savedUser.email) {

        startDashboard(savedUser);

    } else {

        localStorage.removeItem(STORAGE.loggedIn);

    }

}


/* =====================================================
   07. MOBILE NAVIGATION
===================================================== */

function toggleMobileMenu() {

    document.querySelector(".nav-links")
        .classList.toggle("open");

}


function toggleSidebar() {

    document.getElementById("sidebar")
        .classList.toggle("open");

}


/* =====================================================
   08. CHAT MESSAGE DISPLAY
===================================================== */

function renderMessage(message, sender) {

    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message");

    if (sender === "user") {

        messageDiv.classList.add("user-message");

    }

    const avatar = document.createElement("div");

    avatar.className = "message-avatar";

    avatar.textContent = sender === "user" ? "U" : "✦";

    const content = document.createElement("div");

    content.className = "message-content";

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


function addMessage(message, sender, shouldSave = true) {

    renderMessage(message, sender);

    if (!shouldSave) return;

    currentMessages.push({

        sender: sender,

        text: message

    });

    saveConversation();

}


/* =====================================================
   09. CONVERSATION STORAGE
===================================================== */

function saveConversation() {

    if (!currentConversationId || currentMessages.length === 0) {

        return;

    }

    let conversations = getConversations();

    const firstUserMessage = currentMessages.find(
        message => message.sender === "user"
    );

    const title = firstUserMessage
        ? firstUserMessage.text.slice(0, 35)
        : "New Conversation";

    const conversation = {

        id: currentConversationId,

        title: title,

        messages: currentMessages,

        updatedAt: new Date().toISOString()

    };

    const index = conversations.findIndex(
        item => String(item.id) === String(currentConversationId)
    );

    if (index !== -1) {

        conversations[index] = conversation;

    } else {

        conversations.push(conversation);

    }

    conversations.sort((a, b) => {

        return new Date(b.updatedAt) - new Date(a.updatedAt);

    });

    conversations = conversations.slice(0, 50);

    const saved = writeStorage(STORAGE.conversations, conversations);

    if (saved) {

        localStorage.setItem(
            STORAGE.activeConversation,
            String(currentConversationId)
        );

    }

}


/* =====================================================
   10. NEW CONVERSATION
===================================================== */

function newChat() {

    if (responseTimer) {

        clearTimeout(responseTimer);

        responseTimer = null;

    }

    currentConversationId =
        Date.now() + Math.random().toString(36).slice(2, 7);

    currentMessages = [];

    chatMessages.innerHTML = "";

    addMessage(
        "Hello! I'm NOVA, your personal digital assistant. What would you like to explore today?",
        "nova"
    );

    document.getElementById("sidebar")
        .classList.remove("open");

}


/* =====================================================
   11. LOAD CONVERSATION
===================================================== */

function loadConversation(id) {

    const conversations = getConversations();

    const conversation = conversations.find(
        item => String(item.id) === String(id)
    );

    if (!conversation) return;

    if (responseTimer) {

        clearTimeout(responseTimer);

        responseTimer = null;

    }

    currentConversationId = conversation.id;

    currentMessages = Array.isArray(conversation.messages)
        ? [...conversation.messages]
        : [];

    chatMessages.innerHTML = "";

    currentMessages.forEach(message => {

        renderMessage(message.text, message.sender);

    });

    localStorage.setItem(
        STORAGE.activeConversation,
        String(currentConversationId)
    );

    closePanels();

}


/* =====================================================
   12. RESTORE LAST CONVERSATION
===================================================== */

function loadLastConversation() {

    const conversations = getConversations();

    const activeId = localStorage.getItem(
        STORAGE.activeConversation
    );

    const lastConversation = conversations.find(
        item => String(item.id) === activeId
    );

    if (lastConversation) {

        loadConversation(lastConversation.id);

    } else {

        newChat();

    }

}


/* =====================================================
   13. SIMULATED AI RESPONSE
===================================================== */

function generateResponse(message) {

    const text = message.toLowerCase();

    if (text.includes("hello") || text.includes("hi")) {

        return "Hello! It's great to have you here. What would you like to explore today?";

    }

    if (text.includes("who are you") || text.includes("your name")) {

        return "I'm NOVA, your digital assistant interface. I'm currently running in demo mode. A real AI model will be integrated in a later development phase.";

    }

    if (text.includes("study") || text.includes("learn")) {

        return "Let's make learning easier! Identify your topic, divide it into smaller sections and focus on understanding one section at a time.";

    }

    if (text.includes("idea") || text.includes("creative")) {

        return "Here's an idea: create a digital workspace that combines notes, tasks, learning resources and creative projects.";

    }

    if (text.includes("time") || text.includes("plan")) {

        return "Try organizing your day into three parts: important tasks, learning activities and personal time.";

    }

    if (text.includes("help")) {

        return "Of course! I can help you brainstorm, explain concepts, organize tasks and explore new ideas.";

    }

    return "That's interesting! I'm currently using a basic demo response system. In a later phase, we'll connect NOVA to a real AI model so it can understand a much wider range of questions.";

}


/* =====================================================
   14. SEND CHAT MESSAGE
===================================================== */

chatForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const message = chatInput.value.trim();

    if (!message) return;

    addMessage(message, "user");

    chatInput.value = "";

    const typing = document.createElement("div");

    typing.className = "message";

    typing.id = "typingIndicator";

    const typingText = document.createElement("div");

    typingText.className = "message-content";

    typingText.textContent = "NOVA is thinking...";

    typing.appendChild(typingText);

    chatMessages.appendChild(typing);

    chatMessages.scrollTop = chatMessages.scrollHeight;


    responseTimer = setTimeout(function() {

        const indicator = document.getElementById("typingIndicator");

        if (indicator) {

            indicator.remove();

        }

        const response = generateResponse(message);

        addMessage(response, "nova");

        responseTimer = null;

    }, 1000);

});


/* =====================================================
   15. QUICK ACTIONS
===================================================== */

function setPrompt(prompt) {

    chatInput.value = prompt;

    chatInput.focus();

}


/* =====================================================
   16. CHAT HISTORY PANEL
===================================================== */

function showHistory() {

    const historyOverlay =
        document.getElementById("historyOverlay");

    const historyList =
        document.getElementById("historyList");

    const conversations = getConversations();

    historyList.innerHTML = "";

    if (conversations.length === 0) {

        const empty = document.createElement("div");

        empty.className = "empty-history";

        empty.textContent = "No conversations yet.";

        historyList.appendChild(empty);

    } else {

        conversations.forEach(conversation => {

            const button = document.createElement("button");

            button.className = "history-item";

            const title = document.createElement("strong");

            title.textContent = conversation.title;

            const date = document.createElement("small");

            date.textContent = new Date(
                conversation.updatedAt
            ).toLocaleString();

            button.appendChild(title);

            button.appendChild(date);

            button.addEventListener("click", function() {

                loadConversation(conversation.id);

            });

            historyList.appendChild(button);

        });

    }

    historyOverlay.classList.add("show");

}


/* =====================================================
   17. CLEAR CHAT HISTORY
===================================================== */

function clearHistory() {

    const confirmed = confirm(
        "Are you sure you want to delete all conversations?"
    );

    if (!confirmed) return;

    localStorage.removeItem(STORAGE.conversations);

    localStorage.removeItem(STORAGE.activeConversation);

    closePanels();

    newChat();

}


/* =====================================================
   18. SETTINGS PANEL
===================================================== */

function showSettings() {

    const user = readStorage(STORAGE.user);

    if (!user) return;

    document.getElementById("settingsName").value = user.name;

    document.getElementById("settingsOverlay")
        .classList.add("show");

    document.getElementById("sidebar")
        .classList.remove("open");

}


/* =====================================================
   19. UPDATE PROFILE
===================================================== */

function updateProfile() {

    const newName = document.getElementById("settingsName")
        .value.trim();

    if (newName.length < 2) {

        alert("Please enter a valid name.");

        return;

    }

    const user = readStorage(STORAGE.user);

    if (!user) return;

    user.name = newName;

    if (!writeStorage(STORAGE.user, user)) {

        alert("Could not save your profile.");

        return;

    }

    document.getElementById("welcomeName").textContent = newName;

    document.getElementById("sidebarName").textContent = newName;

    document.getElementById("userAvatar").textContent =
        newName.charAt(0).toUpperCase();

    closePanels();

    alert("Your profile has been updated!");

}


/* =====================================================
   20. CLOSE PANELS
===================================================== */

function closePanels() {

    document.getElementById("historyOverlay")
        .classList.remove("show");

    document.getElementById("settingsOverlay")
        .classList.remove("show");

}


/* =====================================================
   21. KEYBOARD SHORTCUTS
===================================================== */

document.addEventListener("keydown", function(event) {

    if (event.key === "Escape") {

        closeAuth();

        closePanels();

        document.getElementById("sidebar")
            .classList.remove("open");

    }

});


/* =====================================================
   22. APPLICATION INITIALIZATION
===================================================== */

document.addEventListener("DOMContentLoaded", function() {

    console.log("NOVA SYSTEM INITIALIZED");

    console.log("Version: 1.2");

    restoreSession();

});
