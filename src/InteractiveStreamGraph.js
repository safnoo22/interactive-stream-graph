import React, { Component } from "react";
import * as d3 from "d3";

class InteractiveStreamGraph extends Component {
  componentDidUpdate() {
    const chartData = this.props.csvData;
    console.log("Rendering chart with data:", chartData);
    // Don't render if data is empty
    if (!chartData || chartData.length === 0) {
      return;
    }

    // Define the LLM model names to visualize
    const llmModels = ["GPT-4", "Gemini", "PaLM-2", "Claude", "LLaMA-3.1"];

    // Write the D3.js code to create the interactive streamgraph visualization here
    const colors = {
      "GPT-4": "#e41a1c",
      "Gemini": "#377eb8",
      "PaLM-2": "#4daf4a",
      "Claude": "#984ea3",
      "LLaMA-3.1": "#ff7f00",
    };

    const svg = d3.select(".svg_parent");
    svg.selectAll("*").remove();

    const width = 600;
    const height = 600; 
    const margin = { top: 70, right: 150, bottom: 60, left: 60 };

    const innerW = width - margin.left - margin.right;
    const innerH = height - margin.top - margin.bottom;

    const g = svg
      .attr("width", width)
      .attr("height", height)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3
      .scaleTime()
      .domain(d3.extent(chartData, (d) => d.Date))
      .range([0, innerW]);

    g.append("g")
      .attr("transform", `translate(0,${innerH + 10})`) 
      .call(
        d3.axisBottom(x).tickFormat(d3.timeFormat("%b")).tickSizeOuter(0)
      );

    const y = d3
      .scaleLinear()
      .range([innerH - 20, 20]); 

    const stack = d3.stack().keys(llmModels).offset(d3.stackOffsetWiggle);
    const series = stack(chartData);

    y.domain([
      d3.min(series, (layer) => d3.min(layer, (d) => d[0])),
      d3.max(series, (layer) => d3.max(layer, (d) => d[1])),
    ]);

    const area = d3
      .area()
      .curve(d3.curveCatmullRom.alpha(0.5))
      .x((d) => x(d.data.Date))
      .y0((d) => y(d[0]))
      .y1((d) => y(d[1]));

    const tooltip = d3
      .select("body")
      .append("div")
      .style("position", "absolute")
      .style("background", "white")
      .style("border-radius", "10px")
      .style("box-shadow", "0px 4px 20px rgba(0,0,0,0.2)")
      .style("padding", "12px")
      .style("display", "none")
      .style("pointer-events", "none")
      .style("z-index", 9999);

    const hideTooltip = () => {
      tooltip.style("display", "none");
      tooltip.selectAll("svg").remove();
    };

    const showTooltip = (event, model) => {
      tooltip.style("display", "block");
      tooltip.style("left", event.pageX + 20 + "px");
      tooltip.style("top", event.pageY + 20 + "px");

      tooltip.selectAll("svg").remove();

      const miniW = 260;
      const miniH = 160;

      const miniSvg = tooltip
        .append("svg")
        .attr("width", miniW)
        .attr("height", miniH);

      const mg = miniSvg.append("g").attr("transform", "translate(40,20)");

      const mx = d3
        .scaleBand()
        .domain(chartData.map((d) => d.Date))
        .range([0, miniW - 70])
        .padding(0.2);

      const my = d3
        .scaleLinear()
        .domain([0, d3.max(chartData, (d) => d[model])])
        .range([miniH - 60, 0]);

      mg.append("g")
        .attr("transform", `translate(0, ${miniH - 60})`)
        .call(
          d3.axisBottom(mx).tickFormat(d3.timeFormat("%b")).tickSizeOuter(0)
        );

      mg.append("g").call(d3.axisLeft(my).ticks(5));

      mg.selectAll("rect")
        .data(chartData)
        .enter()
        .append("rect")
        .attr("x", (d) => mx(d.Date))
        .attr("y", (d) => my(d[model]))
        .attr("width", mx.bandwidth())
        .attr("height", (d) => (miniH - 60) - my(d[model]))
        .attr("fill", colors[model]);
    };
    
    g.selectAll(".layer")
      .data(series)
      .enter()
      .append("path")
      .attr("class", "layer")
      .attr("d", area)
      .attr("fill", (d) => colors[d.key])
      .attr("opacity", 0.95)
      .on("mousemove", (event, layer) => showTooltip(event, layer.key))
      .on("mouseout", hideTooltip);

    const legend = svg
      .append("g")
      .attr("transform", `translate(${width - margin.right + 25}, 100)`);

    llmModels.forEach((model, i) => {
      const row = legend.append("g").attr("transform", `translate(0, ${i * 28})`);

      row.append("rect")
        .attr("width", 20)
        .attr("height", 20)
        .attr("rx", 4)
        .attr("fill", colors[model]);

      row.append("text")
        .attr("x", 28)
        .attr("y", 15)
        .style("font-size", "14px")
        .text(model);
    });
  }

  render() {
    return (
      <svg style={{ width: 600, height: 600 }} className="svg_parent"></svg>
    );
  }
}

export default InteractiveStreamGraph;
