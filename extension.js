// The module 'vscode' contains the VS Code extensibility API



// Import the module and reference it with the alias vscode in your code below
const vscode = require('vscode');
const path = require('path');
const fs = require('fs');

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed

let myStatusBarItem;

/**
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
  const myCommandId = 'vexp-diagram.start';
  let currentPanel = undefined;
  myStatusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  myStatusBarItem.command = myCommandId;
 
  context.subscriptions.push(
    vscode.commands.registerCommand(myCommandId, () => {
      if (currentPanel) {
        currentPanel.reveal(vscode.ViewColumn.Two);
      } else {
        currentPanel = vscode.window.createWebviewPanel(
          'vexp-diagram',
          'VExp Diagram',
          vscode.ViewColumn.Two,
          {
            enableScripts: true
          }
        );
        currentPanel.webview.html = getWebviewContent(currentPanel.webview, context.extensionUri);
        
        let fpath = "";
        let fullPath = "";
        vscode.window.onDidChangeTextEditorSelection(() => {
            try {
              const editor = vscode.window.activeTextEditor;
              const document = vscode.window.activeTextEditor.document;
              fullPath = document.uri.fsPath;
              fpath = document.fileName;
              let text = document.getText()

              const selection = editor.selection;
              const cursorPosition = selection.active; // This is a vscode.Position
              const line = cursorPosition.line;        // Line number (0-based)
              const character = cursorPosition.character; // Column index (0-based)

              currentPanel.webview.postMessage({ text, cursorPosition, line, character });
            } catch(e) {
              fpath = "";
            }
          }, undefined, context.subscriptions
        );

        currentPanel.webview.onDidReceiveMessage(
          ({svg}) => {
            if (fpath.endsWith(".vexp")){
              let name = fullPath.replace(".vexp", ".svg");
              saveFileNextToCurrent(name, svg);
            }
          },
         
          undefined,
          context.subscriptions
        );

        currentPanel.onDidDispose(
          () => {
            currentPanel = undefined;
          },
          undefined,
          context.subscriptions
        );
      }
  }));

  context.subscriptions.push(myStatusBarItem);
  myStatusBarItem.text = `$(vexp-icon)`;
  myStatusBarItem.show();
}


// function oldSave(fpath, svg) {
//    let fn = path.basename(fpath);
//     fn = fn.replace(".vexp", ".svg")
//     const wsedit = new vscode.WorkspaceEdit();
//     const wsPath = vscode.workspace.workspaceFolders[0].uri.fsPath;
//     const filePath = vscode.Uri.file(wsPath + '/' + fn);
//     vscode.window.showInformationMessage(filePath.toString());
//     wsedit.createFile(filePath, { overwrite: true, ignoreIfExists: false });
//     wsedit.insert(filePath, new vscode.Position(0, 0), svg);
//     vscode.workspace.applyEdit(wsedit);
//     vscode.window.showInformfationMessage('Created a new file: hello/world.md');
// }
/**
 * Save `content` to a file next to the current open file
 * @param {string} fileName The name of the new file (e.g., "output.svg")
 * @param {string} content The string content to write to the file
 */
async function saveFileNextToCurrent(fileName, content) {
  const targetUri = vscode.Uri.file(fileName);
  await vscode.workspace.fs.writeFile(
    targetUri,
    Buffer.from(content, 'utf8')
  );
  vscode.window.showInformationMessage(`Saved: ${fileName.split('/').pop()}`);
}

function getWebviewContent(webview, extensionUri) {
  const htmlPath = path.join(__dirname, 'media', 'webview.html');
  let html = fs.readFileSync(htmlPath, 'utf8');
  console.log("Reading HTML from: HEHEHEHEHE");
  html = html.replace(/%%([^%]+)%%/g, (_, name) => {
    let uri = webview.asWebviewUri(vscode.Uri.joinPath(extensionUri, 'media', name));
    return uri.toString();
  })

  return html;
}

// This method is called when your extension is deactivated
function deactivate() {}

module.exports = {
	activate,
	deactivate
}
