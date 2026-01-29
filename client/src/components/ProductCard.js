const React = require("react");

const ProductCard = ({ product }) => 
    React.createElement(
        "div",
        { style: { border: "1px solid #ddd", padding: "10px", borderRadius: "8px" } },
        React.createElement("img", {
            src: product.image,
            alt: product.name,
            style: { width: "120px", height: "120px", objectFit: "contain", borderRadius: "8px" }
        }),
        React.createElement("h3", null, product.name),
        React.createElement("p", null, React.createElement("strong", null, "Price: "), product.price),
        React.createElement("p", null, React.createElement("strong", null, "Source: "), product.source),
        product.source === "Gamesmen" && React.createElement("p", null, React.createElement("strong", null, "Discount: "), product.discount),
        React.createElement("p", null, React.createElement("strong", null, "Model: "), product.model_number || "N/A"),
        React.createElement("a", { 
            href: product.link, 
            target: "_blank", 
            rel: "noopener noreferrer" 
        }, "View Product")
    );

module.exports = ProductCard;
