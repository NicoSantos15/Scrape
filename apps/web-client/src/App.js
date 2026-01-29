const React = require("react");

console.log("✅ App.js loaded!");

class App extends React.Component {
    constructor(props) {
        super(props);
        this.state = { 
            jbhifiProducts: [],
            gamesmenProducts: [],
            loading: true,
            error: null
        };
    }

    componentDidMount() {
        // Fetch JB Hi-Fi products
        Promise.all([
            fetch('http://localhost:5000/products/jbhifi').then(r => r.json()),
            fetch('http://localhost:5000/products/gamesmen').then(r => r.json())
        ])
        .then(([jbhifi, gamesmen]) => {
            console.log("✅ Loaded " + jbhifi.length + " JB Hi-Fi + " + gamesmen.length + " Gamesmen products");
            this.setState({ 
                jbhifiProducts: jbhifi, 
                gamesmenProducts: gamesmen,
                loading: false 
            });
        })
        .catch(e => {
            console.error("❌ Error:", e);
            this.setState({ error: e.message, loading: false });
        });
    }

    renderProduct = (product) => {
        return React.createElement("div", 
            { key: product.id, style: { border: "1px solid #ddd", padding: "10px", borderRadius: "8px", textAlign: "center" } },
            React.createElement("img", { 
                src: product.image, 
                alt: product.name,
                style: { width: "100px", height: "100px", objectFit: "contain" }
            }),
            React.createElement("h4", null, product.name),
            React.createElement("p", null, "Price: " + product.price),
            React.createElement("p", null, "Source: " + product.source),
            product.discount && React.createElement("p", { style: { color: "red", fontWeight: "bold" } }, "Discount: " + product.discount),
            React.createElement("a", 
                { href: product.link, target: "_blank", rel: "noopener noreferrer", style: { color: "blue" } },
                "View"
            )
        );
    }

    render() {
        const { jbhifiProducts, gamesmenProducts, loading, error } = this.state;
        const gridStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "15px", margin: "20px 0" };

        return React.createElement(
            "div",
            { style: { padding: "20px", backgroundColor: "#f5f5f5", minHeight: "100vh" } },
            React.createElement("h1", null, "🛍️ Clearance Dashboard"),
            React.createElement("p", null, "Browse clearance products from top retailers"),
            
            loading && React.createElement("p", null, "Loading products..."),
            error && React.createElement("p", { style: { color: "red" } }, "Error: " + error),
            
            !loading && !error && React.createElement("div", null,
                React.createElement("h2", null, "🏪 JB Hi-Fi (" + jbhifiProducts.length + " products)"),
                React.createElement("div", { style: gridStyle },
                    jbhifiProducts.map(this.renderProduct)
                ),
                
                React.createElement("hr"),
                
                React.createElement("h2", null, "🎮 Gamesmen (" + gamesmenProducts.length + " products)"),
                React.createElement("div", { style: gridStyle },
                    gamesmenProducts.map(this.renderProduct)
                )
            )
        );
    }
}

module.exports = App;




// //        <Router>
//             <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
//                 <h1>Clearance Dashboard</h1>

//                 {/* Navigation Links */}
//                 <nav>
//                   <ul className="nav-list">
//                       <li><Link to="/" className="nav-link">Home</Link></li>
//                       <li><Link to="/jb-hifi" className="nav-link">JB Hi-Fi Products</Link></li>
//                       <li><Link to="/gamesmen" className="nav-link">Gamesmen Products</Link></li>
//                   </ul>
//               </nav>

//                 {/* Routes */}
//                 <Routes>
//                     <Route path="/" element={<h2>Welcome to the Clearance Dashboard</h2>} />
//                     <Route path="/jb-hifi" element={<JBHiFiProducts />} />
//                     <Route path="/gamesmen" element={<GamesmenProducts />} />
//                 </Routes>
//             </div>
//         </Router>