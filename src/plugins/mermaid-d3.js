module.exports = function mermaidD3Plugin() {
  return {
    name: "mermaid-d3",
    configureWebpack() {
      return {
        module: {
          rules: [
            {
              // D3 registrerer transition() som en sideeffekt brukt av Mermaid.
              test: /node_modules[/\\]d3[/\\]dist[/\\]d3\.mjs$/,
              sideEffects: true,
            },
          ],
        },
      };
    },
  };
};
