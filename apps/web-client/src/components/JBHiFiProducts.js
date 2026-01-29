const React = require("react");
const ProductCard = require("./ProductCard");

const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
    gap: "20px",
    marginTop: "20px"
};

class JBHiFiProducts extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            products: [],
            loading: true,
            error: null
        };
    }

    componentDidMount() {
        console.log('📦 Fetching JB Hi-Fi products...');
        fetch('http://localhost:5000/products/jbhifi')
            .then(response => {
                console.log('📦 Response status:', response.status);
                if (!response.ok) throw new Error('Failed to fetch');
                return response.json();
            })
            .then(data => {
                console.log('📦 Received data:', data);
                this.setState({ products: data, loading: false });
            })
            .catch(error => {
                console.error('❌ Error fetching JB Hi-Fi products:', error);
                this.setState({ error: error.message, loading: false });
            });
    }

    render() {
        const { products, loading, error } = this.state;

        return React.createElement(
            "div",
            { style: { padding: "20px", backgroundColor: "#fff", borderRadius: "8px", marginBottom: "30px" } },
            React.createElement("h2", null, "🏪 JB Hi-Fi Products"),
            loading && React.createElement("p", null, "Loading JB Hi-Fi products..."),
            error && React.createElement("p", { style: { color: "red" } }, "Error: " + error),
            !loading && !error && React.createElement(
                "div",
                { style: gridStyle },
                products.map(product => React.createElement(ProductCard, { key: product.id, product }))
            )
        );
    }
}

module.exports = JBHiFiProducts;
