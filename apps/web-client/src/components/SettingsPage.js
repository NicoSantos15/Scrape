const React = require("react");

class SettingsPage extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            scrapingEnabled: true,
            scheduleTime: "02:00",
            lastScrapedAt: null,
            nextScrapeAt: null,
            isScrapingNow: false,
            scrapingStatus: "",
            error: null
        };
    }

    componentDidMount() {
        this.fetchSettings();
        this.scheduleCheckInterval = setInterval(this.fetchSettings, 60000); // Check every minute
    }

    componentWillUnmount() {
        if (this.scheduleCheckInterval) {
            clearInterval(this.scheduleCheckInterval);
        }
    }

    fetchSettings = () => {
        fetch('http://localhost:5000/scraper/status')
            .then(r => r.json())
            .then(data => {
                this.setState({
                    scrapingEnabled: data.enabled,
                    scheduleTime: data.scheduleTime || "02:00",
                    lastScrapedAt: data.lastScrapedAt,
                    nextScrapeAt: data.nextScrapeAt
                });
            })
            .catch(e => console.error("Error fetching settings:", e));
    }

    handleToggleScraping = () => {
        const newState = !this.state.scrapingEnabled;
        fetch('http://localhost:5000/scraper/toggle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ enabled: newState })
        })
        .then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
        })
        .then(data => {
            if (data.error) throw new Error(data.error);
            this.setState({ scrapingEnabled: data.enabled, error: null });
        })
        .catch(e => {
            console.error("Toggle error:", e);
            this.setState({ error: "Failed to toggle scraping: " + e.message });
        });
    }

    handleScheduleChange = (e) => {
        this.setState({ scheduleTime: e.target.value });
    }

    handleSaveSchedule = () => {
        fetch('http://localhost:5000/scraper/schedule', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ time: this.state.scheduleTime })
        })
        .then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
        })
        .then(data => {
            if (data.error) throw new Error(data.error);
            this.setState({ 
                scheduleTime: data.scheduleTime,
                nextScrapeAt: data.nextScrapeAt,
                error: null,
                scrapingStatus: "✅ Schedule saved successfully!"
            });
            setTimeout(() => this.setState({ scrapingStatus: "" }), 3000);
        })
        .catch(e => {
            console.error("Save schedule error:", e);
            this.setState({ error: "Failed to save schedule: " + e.message });
        });
    }

    handleRunScraper = () => {
        this.setState({ isScrapingNow: true, scrapingStatus: "🕷️ Scraper running..." });
        fetch('http://localhost:5000/scraper/run', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        })
        .then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            return r.json();
        })
        .then(data => {
            if (data.error) throw new Error(data.error);
            this.setState({ 
                isScrapingNow: false,
                lastScrapedAt: new Date().toISOString(),
                scrapingStatus: "✅ Scrape completed! " + (data.count || "processing") + " products processed",
                error: null
            });
            setTimeout(() => this.setState({ scrapingStatus: "" }), 5000);
            this.fetchSettings();
        })
        .catch(e => {
            console.error("Run scraper error:", e);
            this.setState({ 
                isScrapingNow: false,
                error: "Failed to run scraper: " + e.message,
                scrapingStatus: ""
            });
        });
    }

    render() {
        const { scrapingEnabled, scheduleTime, lastScrapedAt, nextScrapeAt, isScrapingNow, scrapingStatus, error } = this.state;

        return React.createElement(
            "div",
            { style: { padding: "20px", backgroundColor: "#f5f5f5", minHeight: "100vh" } },
            React.createElement("h1", null, "⚙️ Scraper Settings"),
            
            error && React.createElement("div", 
                { style: { backgroundColor: "#ffcccc", padding: "10px", borderRadius: "5px", marginBottom: "15px", color: "red" } },
                error
            ),
            
            scrapingStatus && React.createElement("div",
                { style: { backgroundColor: "#ccffcc", padding: "10px", borderRadius: "5px", marginBottom: "15px", color: "green" } },
                scrapingStatus
            ),

            React.createElement("div", { style: { backgroundColor: "white", padding: "20px", borderRadius: "8px", marginBottom: "20px" } },
                React.createElement("h2", null, "Enable/Disable Scheduling"),
                React.createElement("label", null,
                    React.createElement("input", {
                        type: "checkbox",
                        checked: scrapingEnabled,
                        onChange: this.handleToggleScraping
                    }),
                    " " + (scrapingEnabled ? "✅ Scraping Enabled" : "❌ Scraping Disabled")
                ),
                React.createElement("p", { style: { color: "#666", fontSize: "14px" } },
                    "When enabled, the scraper will run at the scheduled time daily"
                )
            ),

            React.createElement("div", { style: { backgroundColor: "white", padding: "20px", borderRadius: "8px", marginBottom: "20px" } },
                React.createElement("h2", null, "Schedule Time"),
                React.createElement("label", null,
                    "Run scraper at: ",
                    React.createElement("input", {
                        type: "time",
                        value: scheduleTime,
                        onChange: this.handleScheduleChange
                    })
                ),
                React.createElement("br"),
                React.createElement("button", 
                    { 
                        onClick: this.handleSaveSchedule,
                        style: { 
                            marginTop: "10px", 
                            padding: "10px 20px", 
                            backgroundColor: "#007bff", 
                            color: "white", 
                            border: "none", 
                            borderRadius: "5px",
                            cursor: "pointer"
                        }
                    },
                    "Save Schedule"
                )
            ),

            React.createElement("div", { style: { backgroundColor: "white", padding: "20px", borderRadius: "8px", marginBottom: "20px" } },
                React.createElement("h2", null, "Run Scraper Now"),
                React.createElement("button",
                    {
                        onClick: this.handleRunScraper,
                        disabled: isScrapingNow,
                        style: {
                            padding: "10px 20px",
                            backgroundColor: isScrapingNow ? "#ccc" : "#28a745",
                            color: "white",
                            border: "none",
                            borderRadius: "5px",
                            cursor: isScrapingNow ? "not-allowed" : "pointer",
                            fontSize: "16px"
                        }
                    },
                    isScrapingNow ? "⏳ Scraping..." : "🚀 Run Scraper"
                ),
                React.createElement("p", { style: { color: "#666", fontSize: "14px" } },
                    "Manually trigger the scraper to run immediately"
                )
            ),

            React.createElement("div", { style: { backgroundColor: "white", padding: "20px", borderRadius: "8px" } },
                React.createElement("h2", null, "Scraper Status"),
                React.createElement("p", null, 
                    "Last Scrape: ", 
                    lastScrapedAt ? new Date(lastScrapedAt).toLocaleString() : "Never"
                ),
                React.createElement("p", null,
                    "Next Scheduled Scrape: ",
                    nextScrapeAt ? new Date(nextScrapeAt).toLocaleString() : "Not scheduled"
                )
            )
        );
    }
}

module.exports = SettingsPage;
