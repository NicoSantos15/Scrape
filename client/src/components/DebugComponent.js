const React = require("react");

console.log("🔍 DebugComponent.js file loaded");

const DebugComponent = () => {
    console.log("🔍 DebugComponent rendering...");
    
    return React.createElement("div", 
        { style: { backgroundColor: "yellow", padding: "20px", margin: "20px", border: "5px solid red" } },
        React.createElement("h1", null, "🟡 DEBUG BOX - Testing API Connection"),
        React.createElement("p", null, "This box should be YELLOW and visible"),
        React.createElement("p", null, "Now testing API fetch..."),
        React.createElement("button", {
            onClick: () => {
                console.log("🔍 Button clicked! Fetching data...");
                fetch('http://localhost:5000/products/jbhifi')
                    .then(r => {
                        console.log("🔍 Response status:", r.status);
                        return r.json();
                    })
                    .then(d => {
                        console.log("🔍 SUCCESS! Got " + d.length + " products");
                        alert("✅ SUCCESS! Got " + d.length + " products from API");
                    })
                    .catch(e => {
                        console.error("🔍 FETCH ERROR:", e);
                        alert("❌ ERROR: " + e.message);
                    });
            }
        }, "Click to Test API")
    );
};

console.log("🔍 DebugComponent exported");

module.exports = DebugComponent;


