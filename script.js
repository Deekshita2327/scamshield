// ===============================
// Get HTML Elements
// ===============================

const analyzeBtn = document.getElementById("analyzeBtn");
const messageBox = document.getElementById("message");

const loading = document.getElementById("loading");
const result = document.getElementById("result");

const riskScore = document.getElementById("riskScore");
const progressBar = document.getElementById("progressBar");

const category = document.getElementById("category");
const summary = document.getElementById("summary");
const reasons = document.getElementById("reasons");
const recommendation = document.getElementById("recommendation");

const historyContainer = document.getElementById("historyContainer");

const darkModeBtn = document.getElementById("darkModeBtn");

// ===============================
// Dark Mode
// ===============================

darkModeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

});

// ===============================
// Analyze Button
// ===============================

analyzeBtn.addEventListener("click", analyzeMessage);

// ===============================
// Main Function
// ===============================

async function analyzeMessage() {

    const userMessage = messageBox.value.trim();

    if(userMessage === ""){

        alert("Please enter a message.");

        return;

    }

    loading.classList.remove("hidden");

    result.classList.add("hidden");

    try{

        const data = await getGeminiAnalysis(userMessage);

        displayResult(data);

        saveHistory(data,userMessage);

    }

    catch(error){

        alert("Something went wrong.");

        console.log(error);

    }

    finally{

        loading.classList.add("hidden");

    }

}
// ===============================
// Display Result
// ===============================

function displayResult(data){

    result.classList.remove("hidden");

    riskScore.innerText = data.risk_score + "%";

    progressBar.style.width = data.risk_score + "%";

    category.innerText = data.category;

    summary.innerText = data.summary;

    recommendation.innerText = data.recommendation;

    reasons.innerHTML = "";

    data.reasons.forEach(reason=>{

        let li=document.createElement("li");

        li.innerText=reason;

        reasons.appendChild(li);

    });

    if(data.risk_score<40){

        progressBar.style.background="green";

        riskScore.style.color="green";

    }

    else if(data.risk_score<70){

        progressBar.style.background="orange";

        riskScore.style.color="orange";

    }

    else{

        progressBar.style.background="red";

        riskScore.style.color="red";

    }

}
// ===============================
// Save Scan History
// ===============================

function saveHistory(data,message){

    let history = JSON.parse(localStorage.getItem("history")) || [];

    history.unshift({

        message,

        category:data.category,

        risk:data.risk_score

    });

    if(history.length>5){

        history.pop();

    }

    localStorage.setItem("history",JSON.stringify(history));

    loadHistory();

}
// ===============================
// Load History
// ===============================

function loadHistory(){

    historyContainer.innerHTML="";

    let history=JSON.parse(localStorage.getItem("history")) || [];

    history.forEach(item=>{

        const div=document.createElement("div");

        div.className="history-card";

        div.innerHTML=`

        <h3>${item.category}</h3>

        <p><strong>Risk:</strong> ${item.risk}%</p>

        <p>${item.message.substring(0,70)}...</p>

        `;

        historyContainer.appendChild(div);

    });

}

loadHistory();
// ========================================
// Gemini API Function
// ========================================

async function getGeminiAnalysis(message) {

    const prompt = `
You are a cybersecurity expert.

Analyze the following text for scams.

Return ONLY valid JSON.

{
    "risk_score":0,
    "category":"",
    "summary":"",
    "reasons":[],
    "recommendation":""
}

Message:

${message}
`;

    const url =
`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

    const response = await fetch(url, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            contents: [

                {
                    parts: [
                        {
                            text: prompt
                        }
                    ]
                }

            ]

        })

    });

    const data = await response.json();

    const text =
        data.candidates[0].content.parts[0].text;

    return extractJSON(text);

}
// ========================================
// Extract JSON safely
// ========================================

function extractJSON(text){

    text = text.replace(/```json/g,"");

    text = text.replace(/```/g,"");

    text = text.trim();

    return JSON.parse(text);

}