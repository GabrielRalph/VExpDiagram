import {} from "./SvgDiagram/svg-diagram.js"
import { SvgPlus } from "./SvgPlus/4.js";
import {parseVExp, TYPES, UNITS} from "./VExp/vexp.js"

const vscode = acquireVsCodeApi();
            
let dg = document.querySelector('svg-diagram');
dg.addEventListener("export-svg", (e) => {
    vscode.postMessage({svg: e.detail.svg.outerHTML});
})




const types = Object.keys(TYPES).join('|'); 

function toFixedV(v, n = 2) {
    return `${v.x.toFixed(n)}, ${v.y.toFixed(n)}`;
}
const toDisplay = {
    "variable": (v) => {
        if (v.x === v.y) {
            return {
                "cm": (v.x / UNITS.cm).toFixed(2),
                "inch": (v.x / UNITS.inch).toFixed(2),
                "deg": (v.x / UNITS.deg).toFixed(2),
            }
        } else {
            return {
                "cm": toFixedV(v.div(UNITS.cm)),
                "inch": toFixedV(v.div(UNITS.inch)),
                "deg": toFixedV(v.div(UNITS.deg)),
            }
        }
    },
    "point": (v) => {
        return {
            "cm": toFixedV(v.div(UNITS.cm)),
            "inch": toFixedV(v.div(UNITS.inch)),
        }
    }
}

class InfoTable extends SvgPlus {
    constructor() {
        super("info-table");
        this.styles = {
            "position": "absolute",
            "bottom": "0",
            "left": "0",
            "color": "white",
        }
    }
    set(value, name) {
        this.innerHTML = "";
        let table = this.createChild("table");
        let tbody = table.createChild("tbody");
        let tr = tbody.createChild("tr");
        ["", ...Object.keys(value)].map(h => tr.createChild("th", {content: h}));
        tr = tbody.createChild("tr");
        [name, ...Object.values(value)].map(v => tr.createChild("td", {content: v}));
    }

}
let info = new InfoTable();
document.body.appendChild(info);

// Handle the message inside the webview
window.addEventListener('message', event => {
    console.log("Received message from extension:", event.data);
    const message = event.data; // The JSON data our extension sent
    const lines = message.text.split("\n");
    const line = lines[message.line];
    
    let [data] = parseVExp(message.text);
    console.log(types)
    console.log("selected line:", line);
    const match = line.match(/^[^=]+/);
    if (match) {
        match[0] = match[0].replace(new RegExp(`^\s*${types}\\s+`), '');
        const vName = match[0].trim();
        console.log("variable name:", vName);
        if (vName in data) {
            let value = data[vName];
            if (value.type in toDisplay) {
                value = toDisplay[value.type](value);
                info.set(value, vName) 
            }
        } 
    }
    dg.data = data;
});