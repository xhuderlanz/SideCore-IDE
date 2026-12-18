import { GoldenLayout, LayoutConfig } from "../golden-layout/bundle/esm/golden-layout.js";
import { configNonBeta } from './nonbetaConfig.js';



/*
         VERSION NUMBERS
*/

const showChangelogVersion = "1.2.2";  //update all instances of ?version= in the index file to match the version. This is needed for local cache busting
window.latestMicroPythonVersion = [1, 25, 0];

// this is needed because version 1.25.0 is not released yet and so the version number is not changing. Some boards
// got shipped with a version before this beta06. So this will help.
window.latestMicroPythonVersionPlus = "beta06"
//Set to true if latestMicroPythonVersionPlus is empty.
window.MPVersionPlus = false;

window.xrpID = "";


const layoutSaveKey = "layout";

var myLayout = new GoldenLayout(document.getElementById("IDLayoutContainer"));
var DIR = new DIRCHOOSER();
var SAVEAS_ELEMENT = document.getElementById("IDSaveAs");  //element to use with the SaveAs dialog box.

var onExportToEditor = (bytes) => {
    var editorSpriteID = 0;
    var filePath = undefined;
    while(true){
        var increased = false;
        filePath = "/sprite" + editorSpriteID + ".bin";

        for (const [id, editor] of Object.entries(EDITORS)) {
            if(editor.EDITOR_PATH == filePath){
                editorSpriteID = editorSpriteID + 1;
                increased = true;
            }
        }
        if(increased == false){
            break;
        }
    }

    // Find editor with smallest ID, focus it, then add new editor with file contents
    var currentId = Infinity;
    for (const [id, editor] of Object.entries(EDITORS)) {
        currentId = id;
    }
    if(currentId != Infinity){
        EDITORS[currentId]._container.parent.focus();
    }

    // Pass the file contents to the new editor using the state
    var state = {};
    state.value = bytes;
    state.path = filePath;
    myLayout.addComponent('Editor', state, 'Editor');
}

// Show pop-up containing IDE changelog every time showChangelogVersion changes
// Update version string in index.html and play.html as well to match

let response = await fetch("lib/package.json" + "?version=" + showChangelogVersion);
response = await response.text();
let jresp = JSON.parse(response);
let v = jresp.version
// This should match what is in /lib/XRPLib/version.py as '__version__'
window.latestLibraryVersion = v.split(".");

window.phewList = ["__init__.py","dns.py","logging.py","server.py","template.py"];
window.bleList = ["__init__.py","blerepl.py", "ble_uart_peripheral.py", "isrunning"]  //bugbug: ble_uart_peripheral looks for ##XRPSTOP## so we can't update via bluetooth. Could be fixed with a hash operation

window.SHOWMAIN = false;

const v2InviteShownKey = "xrpcodeV2InviteShown_" + showChangelogVersion;
const v2InviteCountKey = "xrpcodeV2InviteCount_" + showChangelogVersion;
const v2InviteRepeatEvery = 10;

let v2InviteCount = parseInt(localStorage.getItem(v2InviteCountKey) || "0", 10) + 1;
localStorage.setItem(v2InviteCountKey, String(v2InviteCount));
const alreadyToldV2Invite = localStorage.getItem(v2InviteShownKey) === "true";
// Fork: sin la invitacion a XRPCode V2. Llevaba al editor oficial (sin los bloques Pybricks) y salia
// cada 10 visitas. El codigo de la invitacion queda para no tocar mas de lo necesario.
const needsV2Invite = false && (!alreadyToldV2Invite || (v2InviteCount % v2InviteRepeatEvery === 0));

const v2InviteMessage = `We would like to give you the opportunity to try out the next version of XRPCode. You can help us by trying out this new version and reporting any issues you find.<br><br>
<a href="https://xrpcode.wpi.edu/staging/">This link</a> will take you to the new version.<br><br>
<a href="https://xrpusersguide.readthedocs.io/en/latest/course/XRPCodeV2.html" target="_blank" rel="noopener noreferrer">This link</a> is the User Guide for this new version.<br><br>
We will be switching to the new version for everyone in the next few weeks.`;

async function showV2InviteDialog() {
    await alertMessage(v2InviteMessage);
    localStorage.setItem(v2InviteShownKey, "true");
}

const needsChangelog = localStorage.getItem("version") == null || localStorage.getItem("version") != showChangelogVersion;
if (needsChangelog) {
    localStorage.setItem("version", showChangelogVersion);       // Set this show not shown on next page load
}

// Changelog and the V2 invite are shown after the rest of the page starts loading.
// The invite waits until the changelog is dismissed so the two dialogs do not overlap.
(async () => {
    if (needsChangelog) {
        console.log("Updates to IDE! Showing changelog...");    // Show message in console
        const response = await fetch("CHANGELOG.txt?version=" + showChangelogVersion);
        const text = await response.text();
        await dialogMessage(marked.parse(text));
    }
    if (needsV2Invite) {
        await showV2InviteDialog();
    }
})();

// Want the dropdown to disappear if mouse leaves it (doesn't disappear if mouse leaves button that starts it though)
//document.getElementById("IDUtilitesDropdown").addEventListener("mouseleave", () => {
//    UIkit.dropdown(document.getElementById("IDUtilitesDropdown")).hide();
//})

var progressBarElem = document.getElementById("IDProgressBar");
var progressBarText = document.getElementById("IDProgressBar_Text");
document.getElementById("IdProgress_TitleText").innerText = 'Update in Progress...';
var lastMessage = undefined;
window.setPercent = (percent, message) => {
    progressBarElem.style.width = percent + "%";

    if (message != undefined) {
        progressBarText.innerText = message + " " + percent + "%";
        lastMessage = message;
    } else {
        progressBarText.innerText = lastMessage + " " + Math.round(percent) + "%";
    }
};

window.resetPercentDelay = () => {
    setTimeout(() => {
        progressBarElem.style.width = "0%";
        progressBarText.innerText = "";
    }, 100);
};

var defaultConfig = {
    header:{
        popout: false,
        showCloseIcon: false
    },
    dimensions: {
        borderWidth: 5,
        minItemHeight: 10,
        minItemWidth: 10,
        headerHeight: 32,
        dragProxyWidth: 300,
        dragProxyHeight: 200
    },
    labels: {
        close: 'close',
        maximise: 'maximise',
        minimise: 'minimise',
        popout: 'open in new window'
    },


    content: [{
        type: 'column',
        id: 'rootcolumn',
        content: [{
            type: 'row',
            isClosable: false,
            id: 'rootrow',
            content:[{
                type: 'stack',
                width: 18,
                id: 'justFS',
                content:[{
                    type: 'component',
                    componentName: 'Filesystem',
                    isClosable: false,
                    componentState: { label: 'XRP Files' },
                    title: 'Filesystem',
                    id: "aFilesystem"
                }]
            },{
                type: 'column',
                content:[{
                    type: 'stack',
                    id: "EditorAndShell",
                    content:[{
                        type: 'component',
                        componentName: 'Editor',
                        componentState: { label: 'Editor', editor: undefined, choose: true},
                        title: 'Editor',
                        id: "aEditor"
                    }],
                },
                {
                    type: 'stack',
                    content:[{
                        type: 'component',
                        componentName: 'Shell',
                        isClosable: false,
                        componentState: { label: 'Shell' },
                        title: 'Shell',
                        id: "aShell"
                    }],
                    height: 20
                }
            ]
            }],
        }],
    }],
};


document.getElementById("IDStopBTN").onclick = async (event) =>{
    if(REPL.DISCONNECT == true){
        window.alertMessage("No XRP is connected. Double-check that the XRP is connected before attempting to STOP a program.");
        return;
    }
    // document.getElementById("IDStopBTN").disabled = true;
    document.getElementById('IDRunBTN').style.display = "none";
    await REPL.stop();
    // document.getElementById("IDStopBTN").disabled = false;

}

// This is to make the menus act more like true menus. When the menu dropdowns are active then moving to the next menu switches to that menu.
var FILE_BUTTON = document.getElementById("IDFileBTN");
var VIEW_BUTTON = document.getElementById("IDViewBTN");
var HELP_BUTTON = document.getElementById("IDHelpBTN");
var FILE_DROPDOWN = document.getElementById("IDFile");
var VIEW_DROPDOWN = document.getElementById("IDView");
var HELP_DROPDOWN = document.getElementById("IDHelpDrop");



var menus_down = false;
FILE_BUTTON.addEventListener("mouseenter", () => {
    if(menus_down){
        UIkit.dropdown(FILE_DROPDOWN).show();
    }
});

VIEW_BUTTON.addEventListener("mouseenter", () => {
    if(menus_down){
        UIkit.dropdown(VIEW_DROPDOWN).show();
    }
});

HELP_BUTTON.addEventListener("mouseenter", () => {
    if(menus_down){
        UIkit.dropdown(HELP_DROPDOWN).show();
    }
});

FILE_DROPDOWN.addEventListener("show", () => {
    menus_down = true;
});

FILE_DROPDOWN.addEventListener("hide", () => {
    menus_down = false;
});
VIEW_DROPDOWN.addEventListener("show", () => {
    menus_down = true;
});

VIEW_DROPDOWN.addEventListener("hide", () => {
    menus_down = false;
});
HELP_DROPDOWN.addEventListener("show", () => {
    menus_down = true;
});

HELP_DROPDOWN.addEventListener("hide", () => {
    menus_down = false;
});

// File Menu Support
FILE_BUTTON.onclick = (event) =>{
    //get active file id
    getActiveId();
}
FILE_DROPDOWN.addEventListener("mouseleave", () => {
    UIkit.dropdown(FILE_DROPDOWN).hide();
});

document.getElementById("IDFileAdd").onclick = (event) =>{
    UIkit.dropdown(FILE_DROPDOWN).hide();
    let id = localStorage.getItem("activeTabId");
    EDITORS[id].addNewEditor();
}

document.getElementById("IDFileUpload").onclick = (event) =>{
    UIkit.dropdown(FILE_DROPDOWN).hide();
    let id = localStorage.getItem("activeTabId");
    EDITORS[id].onUploadFiles();
}

// Fork: libreria pybricks_xrp. El indicador lo actualiza REPL.pybricksLibCheck al conectar.
window.updatePybricksLibIndicator = (status, robot, editor) => {
    window.pybLibLast = [status, robot, editor];
    const b = document.getElementById("IDPybLibBTN");
    if(status == "unknown"){
        b.style.display = "none";
        return;
    }
    b.classList.remove("pyblib-ok", "pyblib-old");
    if(status == "ok"){
        b.classList.add("pyblib-ok");
        b.innerText = tr("Librería \u2713");
        b.title = tr("Librería pybricks_xrp al día (") + robot + tr("). Clic para volver a subirla.");
    }else{
        b.classList.add("pyblib-old");
        b.innerText = (status == "missing") ? tr("Falta librería \u2191") : tr("Librería vieja \u2191");
        b.title = (status == "missing")
            ? tr("El robot no tiene pybricks_xrp. Clic para subir la versión ") + editor + tr(" a /lib.")
            : "Robot: " + robot + ", editor: " + editor + tr(". Clic para subirla a /lib.");
    }
    b.style.display = "block";
};

async function uploadPybricksLibClicked(){
    if(REPL.DISCONNECT == true || window.pybricksLibRobotVersion == undefined){
        await window.alertMessage(tr("Conecta el robot primero."));
        return;
    }
    await pybStopArmed();
    await REPL.uploadPybricksLib();
}

document.getElementById("IDPybLibBTN").onclick = uploadPybricksLibClicked;
document.getElementById("IDFileUploadPybLib").onclick = (event) =>{
    UIkit.dropdown(FILE_DROPDOWN).hide();
    uploadPybricksLibClicked();
}

document.getElementById("IDFileExport").onclick = (event) =>{
    UIkit.dropdown(FILE_DROPDOWN).hide();
    let id = localStorage.getItem("activeTabId");
    EDITORS[id].onDownloadFile(EDITORS[id].EDITOR_PATH);;
}

document.getElementById("IDFileSave").onclick = (event) =>{
    UIkit.dropdown(FILE_DROPDOWN).hide();
    let id = localStorage.getItem("activeTabId");
    EDITORS[id].onSaveToThumby();
}

document.getElementById("IDFileSaveAs").onclick = (event) =>{
    UIkit.dropdown(FILE_DROPDOWN).hide();
    let id = localStorage.getItem("activeTabId");
    EDITORS[id].onSaveAsToThumby();
}

// View Menu Support
VIEW_BUTTON.onclick = (event) =>{
    //get active file id
    getActiveId();
}
VIEW_DROPDOWN.addEventListener("mouseleave", () => {
    UIkit.dropdown(VIEW_DROPDOWN).hide();
});

// View Menu Blockly Support
var opAce;
document.getElementById("IDViewVM").onclick = (event) =>{
    UIkit.dropdown(VIEW_DROPDOWN).hide();
    document.getElementById("view-python-button").onclick = (ev) => {
        opAce.destroy();
    };
    opAce = ace.edit("view-python-ace");
    opAce.session.setMode("ace/mode/python");
    opAce.setReadOnly(true);
    opAce.setTheme("ace/theme/tomorrow_night_bright");
    let id = localStorage.getItem("activeTabId");
    opAce.setValue(EDITORS[id].getValue(), 1);
    UIkit.modal(document.getElementById("view-python-code")).show();
}
document.getElementById("IDViewCM").onclick = async (event) =>{
    UIkit.dropdown(VIEW_DROPDOWN).hide();
    if(! await window.confirmMessage("This will convert your Blocks program to a Python program.<br> Your Blocks program will be put in the trash<br>and a new python program will be created.<br>Are you sure you want to continue?")){
        return;
    }
    let id = localStorage.getItem("activeTabId");
    await EDITORS[id].onConvert(EDITORS[id].EDITOR_PATH, EDITORS[id].getValue(), id);
}

// View Menu ACE Support


document.getElementById("IDViewIncF").onclick = (event) =>{
    UIkit.dropdown(VIEW_DROPDOWN).hide();
    let id = localStorage.getItem("activeTabId");
    EDITORS[id].increaseFontSize();
}
document.getElementById("IDViewDecF").onclick = (event) =>{
    UIkit.dropdown(VIEW_DROPDOWN).hide();
    let id = localStorage.getItem("activeTabId");
    EDITORS[id].decreaseFontSize();
}
/*
document.getElementById("IDViewResetF").onclick = (event) =>{
    UIkit.dropdown(VIEW_DROPDOWN).hide();
    let id = localStorage.getItem("activeTabId");
    EDITORS[id].resetFontSize();
}
*/
document.getElementById("IDViewAutoComplete").onclick = (event) =>{
    UIkit.dropdown(VIEW_DROPDOWN).hide();
    let id = localStorage.getItem("activeTabId");
    EDITORS[id].toggleAutocompleteStateForAll();
}

//Help Menu Support
HELP_BUTTON.onclick = (event) =>{
    //get active file id
    getActiveId();
}
HELP_DROPDOWN.addEventListener("mouseleave", () => {
    UIkit.dropdown(HELP_DROPDOWN).hide();
})

document.getElementById("IDUserGuide").onclick = (event) =>{
    UIkit.dropdown(HELP_DROPDOWN).hide();
    menus_down = false;
    window.open("https://xrpusersguide.readthedocs.io/en/latest/course/introduction.html", "_blank")
}
document.getElementById("IDFAQ").onclick = (event) =>{
    UIkit.dropdown(HELP_DROPDOWN).hide();
    menus_down = false;
    window.open("https://xrpusersguide.readthedocs.io/en/latest/course/FAQ.html", "_blank")
}

document.getElementById("IDAPI").onclick = (event) =>{
    UIkit.dropdown(HELP_DROPDOWN).hide();
    window.open("https://open-stem.github.io/XRP_MicroPython/", "_blank")
}

document.getElementById("IDCURR").onclick = (event) =>{
    UIkit.dropdown(HELP_DROPDOWN).hide();
    window.open("https://introtoroboticsv2.readthedocs.io/en/latest/", "_blank")
}

document.getElementById("IDFORUM").onclick = (event) =>{
    UIkit.dropdown(HELP_DROPDOWN).hide();
    window.open("https://xrp.discourse.group/", "_blank")
}

document.getElementById("IDCHANGE").onclick = (event) =>{
    UIkit.dropdown(HELP_DROPDOWN).hide();
    fetch("CHANGELOG.txt?version=" + Math.floor(Math.random() * (100 - 1) + 1)).then(async (response) => {
        await response.text().then(async (text) => {
            await dialogMessage(marked.parse(text));
        });
    });
}

disableMenuItems(); 

document.getElementById("IDRunBTN").onclick = async (event) =>{
    document.getElementById("IDRunBTN").disabled = true;
    let id = getActiveId(); 
    EDITORS[id].runXRPCode();
    document.getElementById("IDRunBTN").disabled = false;

};

// Return true if a panel with this title exists, false otherwise
function recursiveFindTitle(content, title){
    for(var i=0; i < content.length; i++){
        if(content[i].title != undefined && content[i].title == title){
            return true;
        }
        if(content[i].content != undefined){
            if(recursiveFindTitle(content[i].content, title) == true){
                return true;
            }
        }
    }
    return false;
}


// Fill 'editors' with editor panel from every panel with 'editor' in name
function recursiveFindEditors(content, editors){
    for(var i=0; i < content.length; i++){
        if(content[i].title != undefined && content[i].title.indexOf("Editor") != -1){
            editors.push(content[i]);
        }
        if(content[i].content != undefined){
            recursiveFindEditors(content[i].content, editors);
        }
    }
}

// Setup REPL module
var REPL = new ReplJS();

// Fork (2026-12-14): "Subir". El programa de bloques queda en el robot esperando su boton; la app vuelve a la
// normalidad. Por dentro el REPL sigue ocupado con ese programa, asi que antes de tocar archivos o subir otro
// hay que detenerlo: se hace solo.
var pybArmed = false;       // hay un programa en el robot esperando el boton (o corriendo)
var pybRun = null;          // promesa de ese programa
var pybUploaded = null;     // que se subio: { id de la pestana, codigo }
var pybWantStart = false;   // play con cambios: subir y arrancar
var pybAutoStart = false;

// el Python de la pestana, sin lo que cambia solo (los nombres de las ramas de multitask se numeran cada vez)
function pybProgramText(editor) {
    return editor.getValue().replace(/_task_\d+/g, "_task");
}

function pybOnProgramState(state) {
    const stopBtn = document.getElementById("IDStopBTN"), runBtn = document.getElementById("IDRunBTN");
    if (!pybArmed) {
        if (state !== "ready") return;
        pybArmed = true;                 // subido: se desbloquea la app
        removeFSOverlay();
        enableMenuItems();
    }
    if (pybAutoStart && state === "ready") {    // venia de play: ya esta subido, arrancar
        pybAutoStart = false;
        REPL.writeToDevice("\x10");
    }
    runBtn.disabled = false;
    runBtn.style.display = "block";
    stopBtn.style.display = "none";          // lo sustituye play / detener
    const playBtn = document.getElementById("IDPlayBTN");
    playBtn.style.display = "flex";
    playBtn.dataset.state = state;
    const name = pybUploaded && pybUploaded.path ? " " + pybUploaded.path.split("/").pop() : "";
    playBtn.title = (state === "running" ? tr("Detener") : tr("Iniciar")) + name + tr(" (como el boton del XRP)");
}

// Fork: play / detener desde la app. La libreria del robot toma este caracter como una pulsacion de su boton.
document.getElementById("IDPlayBTN").onclick = async () => {
    const robot = window.pybricksLibRobotVersion;
    if (robot && robot < "2026.12.14c") {
        await window.alertMessage(tr("Para usar play desde la app, actualiza la librería del robot (botón Librería)."));
        return;
    }
    // si el programa SUBIDO cambio, play lo sube primero y luego arranca. Otra pestana abierta no cuenta: para
    // cambiar de programa esta el boton Subir. El boton del XRP siempre corre lo que ya esta en el robot.
    const editor = pybUploaded && EDITORS[pybUploaded.id];
    if (document.getElementById("IDPlayBTN").dataset.state === "ready" && editor &&
        pybUploaded.code !== pybProgramText(editor)) {
        pybWantStart = true;
        editor.runXRPCode();
        return;
    }
    await REPL.writeToDevice("\x10");
};

// Al conectar por cable la app interrumpe main.py y el boton del XRP dejaba de responder. Se vuelve a poner en
// marcha SOLO si el programa subido usa run_with_button: ese espera el boton; cualquier otro moveria el robot solo.
async function pybResumeProgram() {
    if (pybArmed || REPL.BUSY || REPL.DISCONNECT) return;
    const read = async (path) => new TextDecoder().decode(new Uint8Array(await REPL.getFileContents(path) || []));
    try {
        const match = (await read("/main.py")).match(/with open\('([^']+)', mode='r'\) as exfile/);
        if (!match || !(await read(match[1])).includes("run_with_button(")) return;
        REPL.LAST_RUN = match[1];                       // main.py ya apunta a ese archivo: no se reescribe
        const lines = await REPL.updateMainFile(match[1]);
        if (pybArmed || REPL.BUSY || REPL.DISCONNECT) return;
        ATERM.writeln(tr("\r\nReactivando ") + match[1] + tr(" (pulsa el boton del XRP)"));
        pybArmed = true;
        pybRunState.start();
        pybRun = REPL.executeLines(lines);
        await pybRun;
        pybArmed = false;
        pybRunState.hide();
    } catch (error) {
        console.error("pybricks: no se pudo reactivar el programa", error);
    }
}

var pybStopping = null;     // una sola parada a la vez: las demas la esperan
function pybStopArmed() {
    if (!pybStopping && pybArmed) {
        pybArmed = false;
        pybStopping = (async () => {
            await REPL.stop();
            // el robot ya responde a Ctrl+C (probado por USB): si aun asi el editor no termina de detener el programa en
            // 12 s, no dejar "Stopping XRP..." colgado para siempre: se suelta el programa (Ctrl+C y modo normal) y
            // se libera la app para poder subir de nuevo.
            const ended = await Promise.race([pybRun.catch(() => {}).then(() => true), new Promise(r => setTimeout(() => r(false), 12000))]);
            if (!ended) {
                console.warn("pybricks: la parada no termino; se libera el editor");
                try { await REPL.writeToDevice("\r\x03\x03\x02"); } catch (e) { /* sin conexion */ }
                REPL.RUN_BUSY = false; REPL.BUSY = false; REPL.STOP = false; REPL.SPECIAL_FORCE_OUTPUT_FLAG = false;
                try { ATERM.writeln(tr("\r\n[SideCore] El programa no respondio a Stop; se solto. Si el boton del XRP no responde, vuelve a conectar el cable.")); } catch (e) { /* sin terminal */ }
                UIkit.modal(document.getElementById("IDWaitingParent")).hide();
            }
            // por Bluetooth, detener reinicia el robot y hay que reconectar: la ventana "Stopping XRP..." se cierra
            // cuando TERMINA la reconexion. Empezar a subir antes la dejaba colgada encima de todo.
            const waiting = document.getElementById("IDWaitingParent");
            // por cable no hay reconexion: el programa ya paro, cerrar la ventana aqui sirva quien lo haya lanzado
            if (REPL.BLE_DEVICE == undefined) UIkit.modal(waiting).hide();
            const busy = () => REPL.DISCONNECT || REPL.BUSY || waiting.classList.contains("uk-open");
            for (let i = 0; i < 600 && busy(); i++) await new Promise(r => setTimeout(r, 100));
            if (busy()) UIkit.modal(waiting).hide();    // tras 60 s, no dejar la app bloqueada
        })().finally(() => { pybStopping = null; });
    }
    return pybStopping || Promise.resolve();
}

// ojo: getOnBoardFSTree no va en la lista: executeLines la llama al terminar y se esperaria a si misma
for (const name of ["uploadFile", "uploadFiles", "getFileContents", "deleteFileOrDir", "renameFile", "buildPath"]) {
    const original = REPL[name];
    REPL[name] = async function (...args) {
        await pybStopArmed();
        return original.apply(REPL, args);
    };
}
window.REPL = REPL;


// Filesystem module

// Add the overlay to the Filesystem container.
function addFSOverlay() {
    let overlay = document.createElement('div');
    overlay.style.position = 'absolute';
    overlay.style.top = 0;
    overlay.style.right = 0;
    overlay.style.bottom = 0;
    overlay.style.left = 0;
    overlay.style.background = 'rgba(255,255,255,0.3)';
    overlay.id = 'overlay'; // Add an ID or class for later reference
    FS._container._element.appendChild(overlay);
}

// Remove the overlay from the Filesystem container.
function removeFSOverlay() {
    let overlay = FS._container._element.querySelector('#overlay');
    if (overlay) {
        overlay.remove();
    }
}
var FS = undefined;
function registerFilesystem(_container, state){
    FS = new FILESYSTEM(_container, state);

    DIR.onRename = (path) => REPL.renameFile(path, prompt("Type a new name: ", path.substring(path.lastIndexOf("/") + 1)));

    DIR.onRename = async (path) => {
        var [ans, pathNew] = await window.promptMessage("Type a new name: ", path.substring(path.lastIndexOf("/")+1));
        if(ans == false) return;
        REPL.renameFile(path, pathNew);
    }
    DIR.onNewFolder = async (fileOrDir, path) => {
        var [ans, newFolderName] = await window.promptMessage("Enter the new folder name: ", "NewFolder");
        if(ans == false) return;
        if(newFolderName != null){
            if(fileOrDir == 1){ // Dir
                await REPL.buildPath(path + "/" + newFolderName);
            }else{              // File
                await REPL.buildPath(path.substring(0, path.lastIndexOf("/")) + "/" + newFolderName);
            }
            await REPL.getOnBoardFSTree();
        }
    }

    // DIR.onNewFile = async () => {
    //     var id1;
    //     for (const [id] of Object.entries(EDITORS)) {
    //         id1 = id;
    //         break;
    //     }

    //     EDITORS[id1]._container.focus();   //make sure the focus is on the editor section.
    //     myLayout.addComponent('Editor', { "value": undefined, choose: true }, 'Editor');
    //     console.log('Creating a new file...');
    // }

    // DIR.onNewFile = async (fileOrDir, path) => {
    //     var newFolderName = prompt("Enter the new folder name: ", "NewFolder");
    //     if(newFolderName != null){
    //         if(fileOrDir == 1){ // Dir
    //             await REPL.buildPath(path + "/" + newFolderName);
    //         }else{              // File
    //             await REPL.buildPath(path.substring(0, path.lastIndexOf("/")) + "/" + newFolderName);
    //         }
    //         await REPL.getOnBoardFSTree();
    //     }
    // }

    FS.onDelete = (path) => REPL.deleteFileOrDir(path);

    //[TODO] - Don't let them pick main.py if it is not turned on
    FS.onRename = async (path) => {
        var [ans, pathNew] = await window.promptMessage("Type a new name: ", path.substring(path.lastIndexOf("/")+1));
        if(ans == false) return;
        REPL.renameFile(path, pathNew);
    }
    FS.onFormat = () => REPL.format();
    FS.onUpdate = () => REPL.update();
    // FS.onUploadFiles = async () => {
    //     if(REPL.PORT != undefined){
    //         console.log("Pick files to upload");
    //         const fileHandles = await window.showOpenFilePicker({multiple: true});
    //         if(fileHandles && fileHandles.length > 0){
    //             var path = await DIR.getPathFromUser(SAVEAS_ELEMENT, true, fileHandles[0].name);
    //             if(path != undefined){
    //                 path = path.substring(1,path.lastIndexOf("/")+1);  //strip off the file name to get just the path.
    //                 REPL.uploadFiles(path, fileHandles);
    //             }
    //         }
    //     }else{
    //         window.alertMessage("No XRP is connected. Files can not be uploaded. Double-check that the XRP is connected before attempting to upload a file.");
    //     }
    // }
    FS.onRefresh = async () => {
        if(REPL.DISCONNECT == false){
            window.setPercent(1, "Refreshing filesystem panel");
            await REPL.getOnBoardFSTree();
            window.setPercent(99.8);
            window.resetPercentDelay();
        }else{
            window.alertMessage("No XRP is connected.");
        }
    }
    FS.onOpen = async (filePath) => {
        // Make sure no editors with this file path already exist
        for (const [id, editor] of Object.entries(EDITORS)) {
            if(editor.EDITOR_PATH != undefined
                && editor.EDITOR_PATH == filePath){
                editor._container.parent.focus();
                //[TODO] If file open and no changes, just switch to that window, If open and changes, ask if OK to overwrite changes?
                //       But what if they are using a new XRP with the same file name?
                //window.alertMessage("This file is already open in Editor" + id + "! Please close it first");
                return;
            }
        }

        var rawFileBytes = await REPL.getFileContents(filePath);
        if(rawFileBytes == undefined){
            //[TODO] This should report something to the user
            return; // RP2040 was busy
        }
        if(filePath.endsWith(".blocks")){
            var data = new TextDecoder().decode(new Uint8Array(rawFileBytes));
            var lines = data.split('##XRPBLOCKS ');
            rawFileBytes = Array.from(new TextEncoder().encode(lines.slice(-1)[0]));
        }
        // Find editor with smallest ID, focus it, then add new editor with file contents
        var currentId = Infinity;
        for (const [id, editor] of Object.entries(EDITORS)) {
            if(id < currentId && id != this.ID){
                currentId = id;
            }
        }
        if(currentId != Infinity){
            EDITORS[currentId]._container.parent.focus();
        }

        // Pass the file contents to the new editor using the state
        var state = {};
        state.value = rawFileBytes;
        state.path = filePath;
        myLayout.addComponent('Editor', state, 'Editor');
    }
    FS.onNewFolder = async (fileOrDir, path) => {
        var [ans, newFolderName] = await window.promptMessage("Enter the new folder name:", "NewFolder");
        if (ans == false) return;
        if(newFolderName != null){
            if(fileOrDir == 1){ // Dir
                await REPL.buildPath(path + "/" + newFolderName);
            }else{              // File
                await REPL.buildPath(path.substring(0, path.lastIndexOf("/")) + "/" + newFolderName);
            }
            await REPL.getOnBoardFSTree();
        }
    }
    FS.onDownloadFiles = async (fullFilePaths) => {
        await downloadFileFromPath(fullFilePaths);
    }

}

async function downloadFileFromPath(fullFilePaths) {
    for(var i=0; i<fullFilePaths.length; i++){
        var startOfFileName = fullFilePaths[i].lastIndexOf('/');
        var fileName = "";
        if(startOfFileName != -1){
            fileName = fullFilePaths[i].substring(startOfFileName+1, fullFilePaths[i].length);
        }else{
            fileName = fullFilePaths[i];
        }

        var fileContents = await REPL.getFileContents(fullFilePaths[i], true);

        window.downloadFileBytes(fileContents, fileName);
    }
}

// init Joystick class when window initializes
var JOY = undefined;
function registerJoy(_container, state){
    JOY = new Joystick(_container, state);
    JOY.writeToDevice = async (data) => { //REPL.writeToDevice(data);
        if(REPL.DATABLE != undefined){
            try{
                await REPL.DATABLE.writeValueWithResponse(data);
            }catch{
                console.log("error writing DATABLE data");
            }
        }
    };
    REPL.startJoyPackets = () => JOY.startJoyPackets();
    REPL.stopJoyPackets = () => JOY.stopJoyPackets();
}

// Terminal module
var ATERM = undefined;
function registerShell(_container, state){
    ATERM = new ActiveTerminal(_container, state);
    window.ATERM = ATERM;
    ATERM.onType = (data) => {
        // When the RP2040 is busy with any utility operations where BUSY is set, only allow interrupt key through
        // Allow certain characters through so thumby can pick them up
        if(REPL.BUSY == true && REPL.RUN_BUSY == false){
           return;
        }
        REPL.writeToDevice(data);
    }

    REPL.onData = (data) => { ATERM.write(data); pybRunState.feed(data); };
    REPL.onDisconnect = () => {
        pybArmed = false;
        pybRunState.hide();
        ATERM.writeln("Waiting for connection... (click 'Connect XRP')");
        FS.clearToWaiting();
        window.disableMenuItems();

        // when XRP is disconnected, show the CONNECT XRP button and hide the RUN button
        document.getElementById('IDRunBTN').style.display = "none";
        const connect = document.getElementById('IDConnectBTN');
        connect.style.display = "block";
        if(REPL.BLE_DEVICE == undefined){
            document.getElementById('IDConnectBTN_text').innerText = "Connect XRP";
        }else{
            document.getElementById('IDConnectBTN_text').innerText = "Re-Connect XRP";
            connect.disabled = true;
        }

        // handle the XRP Name and ID
        document.getElementById('IDXRPName').style.display = "none";
        window.xrpID = "";
        window.pybricksLibRobotVersion = undefined;
        window.updatePybricksLibIndicator("unknown");
        window.updatePybBattery(undefined);
    }
    // Fork: if an XRP this site may already use is plugged in, connect without clicking
    if(!window.__autoConnectStarted){
        window.__autoConnectStarted = true;
        REPL.autoConnectSoon(800);   // after the other panels are ready
    }

    REPL.onCableReady = async () => { pybResumeProgram(); };     // sin await: el programa queda esperando

    REPL.onConnect = () => {
        window.enableMenuItems();
        // when XRP is connected, show the RUN button and hide the CONNECT XRP button
        document.getElementById("IDRunBTN").disabled = false;
        document.getElementById('IDRunBTN').style.display = "block";
        document.getElementById('IDConnectBTN').style.display = "none";
       
        //FS.enableButtons();
    }

    REPL.IDSet = () => {
         //ID this would be a good spot to send window.xrpID to the database
         if(window.xrpID != ""){
            const isBLE = REPL.BLE_DEVICE != undefined;
            const data = {
                XRPID: window.xrpID,
                platform: 'XRPCode',
                BLE: isBLE
            };
            try{
                const response = fetch('https://xrpid-464879733234.us-central1.run.app/data', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });
            }
            catch{
                
            }

            document.getElementById('IDXRPName').innerHTML = "XRP-" + window.xrpID.slice(-5);
            document.getElementById('IDXRPName').style.display = "block";
         }
    }

    REPL.pluginCheck = async () =>{
        //check if this is a beta or nonbeta board
        // set the localstorage for this type
        // Add to Blockly if this is a nonbeta board
        // refresh the editors.

        var needsUpdate = false;
        xrpConfig = localStorage.getItem("xrpconfig");
        if(REPL.PROCESSOR == 2350){
            if(xrpConfig == null || xrpConfig === "beta"){
                //we need to set things up
                localStorage.setItem("xrpconfig", "nonbeta");
                await configNonBeta();
                needsUpdate = true;
            }
        }
        else{
            if(xrpConfig != null && xrpConfig === "nonbeta"){
                //we need to go back to beta
                localStorage.setItem("xrpconfig", "beta");
                blocklyToolbox = baseToolbox;
                servoNames = [["1", "1"], ["2", "2"]];
                needsUpdate = true;
            }

        }
        if(needsUpdate){
            for( var editor in EDITORS){
                if(EDITORS[editor].isBlockly){
                    var ed = EDITORS[editor];
                    ed.BLOCKLY_WORKSPACE.updateToolbox(blocklyToolbox);

                    //make sure the editor is pointing to blockly div incase there was an error before.
                    ed.EDITOR_DIV.replaceChild(ed.BLOCKLY_DIV, ed.EDITOR_DIV.childNodes[0]);

                    ed.BLOCKLY_WORKSPACE.clear();
                    //ed.BLOCKLY_DIV.innerHTML = "";
                    var data = localStorage.getItem("EditorValue" + editor)
                    try{
                        Blockly.serialization.workspaces.load(JSON.parse(data), ed.BLOCKLY_WORKSPACE);
                    }
                    catch(e){
                        while(!Blockly.Events.isEnabled()) Blockly.Events.enable();   // Fork: si no, no se guarda nada mas
                        ed.EDITOR_DIV.replaceChild(ed.ERROR_DIV, ed.EDITOR_DIV.childNodes[0]);
                        //console.log(e);
                    }
                }
            }
        }
    }
    REPL.onFSData = (jsonStrData, fsSizeData) => {
        FS.updateTree(jsonStrData);
        FS.updateStorageBar(fsSizeData);
        DIR.updateTree(jsonStrData);
    };
    REPL.doPrintSeparator = () => {
        ATERM.doPrintSeparator();
    }
    REPL.forceTermNewline = () => {
        ATERM.write("\r\n");
    }
    //REPL.onShowUpdate = () => {FS.showUpdate()};
    REPL.showMicropythonUpdate = async () => {
        if(!REPL.HAS_MICROPYTHON){
            let answer = await confirmMessage("Reinstalling MicroPython onto the XRP<br>" +
                    "please press the reset button while holding down the BOOTSEL button.<br>Then click OK to continue.");
            if(!answer){
                return;
            }
        }
        var message = "The MicroPython on your XRP needs to be updated. The new version is " + window.latestMicroPythonVersion[0] + "." + window.latestMicroPythonVersion[1] + "." + window.latestMicroPythonVersion[2] + " " + window.latestMicroPythonVersionPlus;
        if(REPL.BLE_DEVICE != undefined){
            message += "<br>You will need to connect your XRP with a USB cable in order to update MicroPython";
            await alertMessage(message);
            return;
        }
        message += "<br>Would you like to update now? If so, click OK to proceed with the update."
        let answer = await confirmMessage(message);
        if(answer){
            let drive = "RPI-RP2"
            if(REPL.PROCESSOR == 2350){
                drive = "RP2350"
            }
            await alertMessage("When the <b><i>Select Folder</i></b>  window comes up, select the <b><i>" + drive +"</i></b> drive when it appears.<br>Next, click on <b><i>Edit Files</i></b> and wait for the XRP to reconnect.<br> This process may take a few seconds.");
            REPL.updateMicroPython();
        }


    };
}

// Editor module
var EDITORS = {};
var LAST_ACTIVE_EDITOR = undefined; // Each editor will set this to themselves on focus, bitmap builder uses this
function registerEditor(_container, state) {
    var editor = new EditorWrapper(_container, state, EDITORS);
    editor.onFocus = () => { LAST_ACTIVE_EDITOR = editor };

    editor.onUploadFiles = async () => {
        if(REPL.DISCONNECT == false){
            console.log("Pick files to upload");
            const fileHandles = await window.showOpenFilePicker({multiple: true});
            if(fileHandles && fileHandles.length > 0){
                var path = await DIR.getPathFromUser(SAVEAS_ELEMENT, true, fileHandles[0].name);
                if(path != undefined){
                    path = path.substring(1,path.lastIndexOf("/")+1);  //strip off the file name to get just the path.
                    REPL.uploadFiles(path, fileHandles);
                }
            }
        }else{
            window.alertMessage("No XRP is connected. Files can not be uploaded. Double-check that the XRP is connected before attempting to upload a file.");
        }
    }

    editor.onSaveToThumby = async () => {
        // Warn user when trying to save and no Thumby is connected
        if(REPL.DISCONNECT == true){
            window.alertMessage("No XRP is connected. Any changes made were not saved. Double-check that the XRP is connected before attempting to save the program.");
            return;
        }
        // Not sure that this code will ever happen.
        if(editor.EDITOR_PATH == undefined || editor.EDITOR_PATH == ""){
            if(editor.EDITOR_TITLE == "Choose Mode"){
                //pass
            }
            else{
                console.log('Pick a folder');
                var path = await DIR.getPathFromUser(SAVEAS_ELEMENT);
                if (path != undefined) {
                    // Make sure no editors with this file path already exist
                    for (const [id, editor] of Object.entries(EDITORS)) {
                        if(editor.EDITOR_PATH == path){
                            editor._container.parent.focus();
                            this.alertMessage("This file is already open in Editor" + id + "! Please close it first");
                            return;
                        }
                    }
                    editor.setPath(path);
                    editor.setSaved();
                    editor.updateTitleSaved();
                    editor.onSaveToThumby();
                }
            }
        } else{
            //check if name is untitled
            if(editor.EDITOR_TITLE.search("untitled") != -1){
                await editor.onSaveAsToThumby();
                return;
            }
            console.log('Saved');

            editor.setSaved();

            editor.updateTitleSaved();

            // show progress bar to show saving progress
            UIkit.modal(document.getElementById("IDProgressBarParent")).show();
            document.getElementById("IdProgress_TitleText").innerText = "Saving...";

            var fileData = null;
            if(editor.isBlockly){
                fileData = editor.getValue() + '\n\n\n## ' + getTimestamp() + '\n##XRPBLOCKS ' + editor.getBlockData(); 
            }else{
                fileData = editor.getValue();
            }

            var busy = await REPL.uploadFile(editor.EDITOR_PATH, fileData, true, false);
            if(busy != true){
                //if the file is already in the FSTree then don't get the directory again
                var node = FS.findNodeByName(editor.EDITOR_PATH);
                if(node == null){
                    await REPL.getOnBoardFSTree();
                }
            }

            // close progress bar modal after done saving to XRP
            UIkit.modal(document.getElementById("IDProgressBarParent")).hide();

        }
    }
    editor.onSaveAsToThumby = async () => {
        console.log('Pick a folder');
        var path = await DIR.getPathFromUser(SAVEAS_ELEMENT, false, editor.EDITOR_TITLE.split('/').at(-1));
        if(path != undefined){
            if(path == "/main.py" && window.SHOWMAIN == false){
                window.alertMessage("You can not save a file named 'main.py'<br>Please save again and select a different name");
                return;
            }
            editor.setPath(path);
            editor.setSaved();
            editor.updateTitleSaved();
            await editor.onSaveToThumby();
        }
    }

    editor.addNewEditor = async () => {
        var id1;
        for (const [id] of Object.entries(EDITORS)) {
            id1 = id;
            break;
        }

        EDITORS[id1]._container.focus();   //make sure the focus is on the editor section.
        myLayout.addComponent('Editor', { "value": undefined, choose: true }, 'Editor');
        console.log('Creating a new file...');
    }

    editor.onFastExecute = async (lines) => {

        const startAfter = pybWantStart;
        pybWantStart = false;
        pybAutoStart = false;
        await pybStopArmed();       // Fork: si el robot aun tiene el programa anterior, se detiene antes de subir

        if(REPL.DISCONNECT == true){
            window.alertMessage("No XRP is connected. Double-check that the XRP is connected before attempting to run the program.");
            return;
        }
        var count = 0;
        while(REPL.BUSY && REPL.RUN_BUSY == false && count < 20){ //if things are busy but not run_busy then let's wait for things to finish
            await window.sleep(10) //we could hang here!!!!
            count += 1;
        }
        if(REPL.BUSY) {
            window.alertMessage("Another program is already running. Stop that program first and then press RUN again.");
            return;
        }

        //handel any special hidden settings
        if(lines.startsWith("#XRPSETTING")){
            var setting = lines.split("\n");
            setting = setting[0].split("#XRPSETTING")[1];
            setting = setting.trimEnd();
            switch(setting){
                case "-localstorage":
                    localStorage.clear();
                    break;
                case "+main":
                    window.SHOWMAIN = true;
                    FS.onRefresh();
                    break;
                case "-main":
                    window.SHOWMAIN = false;
                    FS.onRefresh();
                    break;
                case "+changelog":
                    fetch("CHANGELOG.txt?version=" + Math.floor(Math.random() * (100 - 1) + 1)).then(async (response) => {
                        await response.text().then(async (text) => {
                            await dialogMessage(marked.parse(text));
                        });
                    });
                    break;
                case "-debug":
                    REPL.DEBUG_CONSOLE_ON = false;
                    break;
                case "+debug":
                        REPL.DEBUG_CONSOLE_ON = true;
                        break;
                default:
                    break;
            }
            document.getElementById("IDRunBTN").disabled = false;
            return;
        }

        //if Cable attached check to see that the power switch is on.
        // if BLE make sure the voltage is high enough
        const voltage = await REPL.batteryVoltage();
        if(voltage) window.updatePybBattery(Math.round(voltage * 65536 / 14));   // refresca el porcentaje al pulsar RUN
        var image = '/images/XRP_Controller-Power.jpg'
        if(REPL.PROCESSOR == 2350){
            image = '/images/XRP-nonbeta-controller-power.jpg'
        }

        if(REPL.BLE_DEVICE == undefined){
            if(voltage < 0.45) {
                if(! await window.confirmMessage("The power switch on the XRP is not on. Motors and Servos will not work.<br>Turn on the switch before continuing." +
                    "<br><img src=" + image + " width=300>")) {
                    return;
                }
            }
        }else{
            if(voltage < 0.45) { //the device must be connected to a USB power with the power switch turned off.
                    if(! await window.confirmMessage("The power switch on the XRP is not on. Motors and Servos will not work.<br>Turn on the switch before continuing." +
                        "<br><img src=" + image + " width=300>")) {
                        return;
                    }
                
            }else if(voltage < 5.0) {
                if(await window.confirmMessage("<h1 style='text-align:center'>Low Battery Power! - Please Replace the Batteries</h1>" +
                    "<br><div  style='text-align:center'> <img src='/images/sad-battery.jpg' width=200></div>")) {
                    return;
                }
            }
        }

        // Fork: solo los programas con run_with_button esperan el boton. Cualquier otro arranca al subirlo: avisar.
        if(!lines.includes("run_with_button(")){
            const file = (editor.EDITOR_PATH || tr("Este programa")).split("/").pop();
            if(! await window.confirmMessage("<b>" + file + "</b>" + tr(" no espera el boton del XRP: <b>empieza en cuanto se sube</b> y el robot puede moverse.") +
                    tr("<br><br>Pon el robot en un lugar seguro. &iquest;Subirlo y ejecutarlo ahora?"))) {
                return;
            }
        }

        //Disable anything that can't be clicked on while the program is running
        // document.getElementById('IDRunBTN').disabled = true;

        // show STOP button and hide RUN button when program is running
        document.getElementById('IDRunBTN').style.display = "none";
        document.getElementById('IDStopBTN').style.display = "block";
        
        addFSOverlay();
        disableMenuItems();

        //save all unsaved files [TODO] Do we always save the current editors program?
        // Fork: el .blocks que se va a ejecutar se guarda SIEMPRE, aunque figure como guardado: el robot puede tener
        // Python de una version anterior del editor, o una subida que no llego.
        const running = editor;
        for (const [id, editor] of Object.entries(EDITORS)) {
            if (!editor.SAVED_TO_THUMBY || (editor === running && editor.isBlockly)) {
                await editor.onSaveToThumby();
            }
        }
        pybUploaded = { id: running.ID, code: pybProgramText(running), path: running.EDITOR_PATH };
        var progressParent = document.getElementById("IDProgressBarParent");
        //await UIkit.modal(progressParent).show();
        document.getElementById("IdProgress_TitleText").innerText = "Running Program...";

        // update the main file so if they unplug the robot and turn it on it will execute this program.
        lines = await REPL.updateMainFile(editor.EDITOR_PATH); //replaces the lines with the main file.

        ATERM.writeln(tr("Subiendo ") + editor.EDITOR_PATH);      // Fork: que se vea que archivo va al robot
        ATERM.TERM.scrollToBottom();
        //await UIkit.modal(progressParent).hide();
        pybRunState.start();
        pybAutoStart = startAfter;
        pybRun = REPL.executeLines(lines);
        await pybRun;
        pybArmed = false;
        pybRunState.hide();
        // document.getElementById('IDRunBTN').disabled = false;

        removeFSOverlay();
        enableMenuItems();
        
        // after code finishes running, show RUN button and hide STOP button
        document.getElementById("IDRunBTN").disabled = false;
        document.getElementById('IDRunBTN').style.display = "block";
        document.getElementById('IDStopBTN').style.display = "none";

        if(REPL.BLE_DEVICE == undefined){
            UIkit.modal(document.getElementById("IDWaitingParent")).hide(); //stop the spinner
        }

        if(REPL.RUN_ERROR && REPL.RUN_ERROR.includes("[Errno 2] ENOENT", 0)){
            await window.alertMessage("The program that you were trying to RUN has not been saved to this XRP.<br>To RUN this program save the file to XRP and click RUN again.");
        }

    }

    editor.onConvert = async (oldPath, data, ID) => {

        console.log('oldPath: ', oldPath); // tst

        if(REPL.DISCONNECT == true){
            window.alertMessage("This program can not be converted because no XRP is connected. Double-check that the XRP is connected before attempting to convert the program.");
            return;
        }
        await pybStopArmed();
        if(REPL.BUSY) {
            window.alertMessage("Another program is already running. Stop that program first before attempting to convert your program.");
            return;
        }
            //move the file to trash
            //open a new file editor with a .py extension
            //force a save

        //oldPath = localStorage.getItem("activeTabFileName");

        await REPL.buildPath("/trash"); //make sure the trash directory is there.
        await REPL.renameFile(oldPath, "/trash" + oldPath);

        // //close the window
        var ed = EDITORS[ID];
        ed.closeThisEditor();
    /*
        ed.clearStorage();
        ed._container.close();
        delete EDITORS[ID];
    */
        //bring the focus back to the editors
        for (const [id] of Object.entries(EDITORS)) {
            var id1 = id;
            break;
            }
        EDITORS[id1]._container.focus();   //make sure the focus is on the editor section.
        var newFile = oldPath.replace(".blocks", ".py");
        var state = {};
        state.value = data;
        state.path = newFile;
        await myLayout.addComponent('Editor', state, 'Editor');
        //save the new file.
        for (const [id, ed] of Object.entries(EDITORS)) {
            if(ed.EDITOR_PATH == newFile){
                ed.onSaveToThumby();
            }
            }
    }

    editor.onDownloadFile = async () => {
        await downloadFileFromPath([editor.EDITOR_PATH]);
    }

    EDITORS[editor.ID] = editor;
}

// determine the last XRP configuration (Beta or Non-Beta) and setup the Blockly editor appropriately
// This check is re-done when an actual XRP is attached.
var xrpConfig = localStorage.getItem("xrpconfig");
if (xrpConfig != null && xrpConfig === "nonbeta"){
    //add non-beta blocks
    await configNonBeta();
}

// Register Golden layout panels
myLayout.registerComponentConstructor("Filesystem", registerFilesystem);
myLayout.registerComponentConstructor("Editor", registerEditor);
myLayout.registerComponentConstructor("Shell", registerShell);
//myLayout.registerComponentConstructor("Joy", registerJoy);
registerJoy();

// Restore from previous layout if it exists, otherwise default
var savedLayout = localStorage.getItem(layoutSaveKey);
if(savedLayout != null){
    console.log("Restored layout from previous state");
    let saved = JSON.parse( savedLayout );
    if(saved.dimensions) saved.dimensions.headerHeight = 32;   // Fork: pestanas de la interfaz nueva
    myLayout.loadLayout(LayoutConfig.fromResolved(saved));
}else{
    console.log("Restored layout to default state");
    myLayout.loadLayout(defaultConfig);
}


// Resize layout on browser window resize
window.addEventListener('resize', () => {
    console.log("Window and layout resized");
    myLayout.updateSize(window.width, window.height);
    localStorage.setItem(layoutSaveKey, JSON.stringify( myLayout.saveLayout() )); // Save layout to browser every time size/layout changes
});


// Save layout when a component is moved to a new position or one is closed
myLayout.on('stateChanged', function(stack){
    localStorage.setItem(layoutSaveKey, JSON.stringify( myLayout.saveLayout() )); // Save layout to browser every time size/layout changes
});


// Run through all editors and focus them since overflow text wrap will happen and make everything ugly.
// Editors should be the only panels with long enough names to cause this problem
for (const [id, editor] of Object.entries(EDITORS)) {
    editor._container.focus();
}


// Used to turn ASCII into hex string that is typical for Python
// https://stackoverflow.com/questions/33920230/how-to-convert-string-from-ascii-to-hexadecimal-in-javascript-or-jquery/33920309#33920309
// can use delim = '\\x' for Python like hex/byte string (fails for unicode characters)
String.prototype.convertToHex = function (delim) {
    return this.split("").map(function(c) {
        return ("0" + c.charCodeAt(0).toString(16)).slice(-2)
    }).join(delim || "");
};


/**
 * Return the timestamp in fixed format
 * @returns {String}    Timestamp in format [YYYY-MM-DD HH:MM:SS]
 * @see https://stackoverflow.com/a/67705873
 */
function getTimestamp() {
    const pad = (n, s = 2) => (`${new Array(s).fill(0)}${n}`).slice(-s);
    const d = new Date();

    return `[${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}]`;
}

function disableMenuItems(){
    document.getElementById('IDViewCM').disabled = true;
    document.getElementById('IDFileUpload').disabled = true;
    document.getElementById('IDFileUploadPybLib').disabled = true;
    document.getElementById('IDFileExport').disabled = true;
    document.getElementById('IDFileSave').disabled = true;
    document.getElementById('IDFileSaveAs').disabled = true;
}
window.disableMenuItems = disableMenuItems;

function enableMenuItems(){
    document.getElementById('IDViewCM').disabled = false;
    document.getElementById('IDFileUpload').disabled = false;
    document.getElementById('IDFileUploadPybLib').disabled = false;
    document.getElementById('IDFileExport').disabled = false;
    document.getElementById('IDFileSave').disabled = false;
    document.getElementById('IDFileSaveAs').disabled = false;
}
window.enableMenuItems = enableMenuItems;

function getActiveId(){
    var foundId = 0;
    for (const [id, editor] of Object.entries(EDITORS)) {
        if(EDITORS[id]._container._tab._element.className.includes("lm_focused")){
            foundId = id;
            break;
        }
        else if(EDITORS[id]._container._tab.isActive) {
            foundId = id; //keep track of the Active ones just in case non are in focus
        }
    }
    
    //console.log("active is " + foundId);
    localStorage.setItem("activeTabId", foundId);
    if(EDITORS[foundId].isBlockly){
        document.getElementById("blockly_dropdown").style.display = "block"
        document.getElementById("micropython_dropdown").style.display = "none"
    }
    else{
        document.getElementById("blockly_dropdown").style.display = "none"
        document.getElementById("micropython_dropdown").style.display = "block"
    }
    return foundId;
}

async function alertMessage(message){
    await UIkit.modal.alert(message).then(function () {
        console.log('Alert closed.');
    });
}
window.alertMessage = alertMessage;

var CONFIRM  = false;

async function confirmMessage(message){
    await UIkit.modal.confirm(message)
    .then(function () {
        CONFIRM = true;
    }, function () {
        CONFIRM = false;
    });
    return CONFIRM;
}
window.confirmMessage = confirmMessage;

var val = "";
var ans = false;
async function promptMessage(message, input){
    await UIkit.modal.prompt(message, input).then(function (input) {
        val = input;
        ans = true;
    }, function () {
        ans = false;
        val = "";
    });
    return [ans,val];
}
window.promptMessage = promptMessage;

async function dialogMessage(message){

    let elm = document.createElement("div");
    elm.setAttribute("uk-modal","");
    let elm2 = document.createElement("div");
    elm2.classList = "uk-modal-dialog uk-margin-auto-vertical";
    elm.appendChild(elm2);

    let elm3 = document.createElement("button");
    elm3.classList = "uk-modal-close-default";
    elm3.setAttribute("uk-close","");
    elm2.appendChild(elm3);

    elm3 = document.createElement("div");
    elm3.classList = "uk-modal-body";
    elm3.setAttribute("uk-overflow-auto","");
    elm3.innerHTML = marked.parse(message);
    elm2.appendChild(elm3);
    const modal = UIkit.modal(elm);
    const hidden = new Promise((resolve) => {
        elm.addEventListener("hidden", resolve, { once: true });
    });
    await modal.show();
    await hidden;
}

// Fork fix: keep only the folder of the page. With the original code, opening the editor as
// "/index.html" made BASE "/index.html/", and the XRPLib files were requested from
// "/index.html/lib/..." (404), so the library update never finished.
let BASE = window.location.pathname.replace(/[^\/]*$/,'');
if(BASE == "/"){
    BASE = "";
}

async function downloadFile(filePath) {
    let response = await fetch(BASE + filePath);

    if(response.status != 200) {
        throw new Error("Server Error");
    }

    // read response stream as text
    return await response.text();

}
window.downloadFile = downloadFile;


function downloadFileBytes(data, fileName){
    var a = document.createElement("a");
    document.body.appendChild(a);
    a.style = "display: none";

    var blob = new Blob([new Uint8Array(data).buffer], {type: "octet/stream"});
    var url = window.URL.createObjectURL(blob);
    a.href = url;
    a.download = fileName;
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
}
window.downloadFileBytes = downloadFileBytes;


async function sleep(tenms){

    var tenmsCount = 0;

    while (true) {
        tenmsCount = tenmsCount + 1;
        if(tenmsCount >= tenms){
            return;
        }
        await new Promise(resolve => setTimeout(resolve, 10));
    }
}
window.sleep = sleep;


// ================================================================================================
// Fork (2026-12-14): interfaz renovada. Tema claro/oscuro, barra lateral, Bloques | Python, pilas.
// El HTML esta en index.html (cabecera y #IDRail) y el estilo en css/custom/pyb-ui.css.
// ================================================================================================

// ---- tema: auto (el del sistema), claro u oscuro -------------------------------------------------
const PYB_THEME_ORDER = ["auto", "light", "dark"];
const PYB_THEME_NAME = {auto: "automático (el del sistema)", light: "claro", dark: "oscuro"};   // se traducen con t() al usarlos
const PYB_THEME_ICON = {auto: "◐", light: "☀", dark: "☾"};
const pybDarkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

function pybThemePref(){
    return localStorage.getItem("pybTheme") || "auto";
}
function pybThemeEffective(){
    const p = pybThemePref();
    if(p == "auto") return (pybDarkQuery && pybDarkQuery.matches) ? "dark" : "light";
    return p;
}
function pybApplyTheme(){
    const t = pybThemeEffective();
    document.documentElement.setAttribute("data-theme", t);
    for (const ed of Object.values(EDITORS)) {
        if(t == "dark") ed.setThemeDark(); else ed.setThemeLight();
        if(ed.BLOCKLY_WORKSPACE && window.pybSetBlocklyTheme) window.pybSetBlocklyTheme(ed.BLOCKLY_WORKSPACE, t);
    }
    if(window.ATERM && window.ATERM.TERM){
        // xterm 5: options.theme (setOption ya no existe)
        window.ATERM.TERM.options.theme = (t == "dark")
            ? {background: "#1f2023", foreground: "#e4e6e8", cursor: "#e4e6e8", selectionBackground: "#44474c"}
            : {background: "#ffffff", foreground: "#24292f", cursor: "#24292f", selectionBackground: "#cfe3ff",
               white: "#24292f", brightWhite: "#24292f", yellow: "#9a6700", brightYellow: "#9a6700"};
    }
    const b = document.getElementById("IDThemeBTN");
    const p = pybThemePref();
    b.innerHTML = PYB_THEME_ICON[p];
    b.title = tr("Tema: ") + tr(PYB_THEME_NAME[p]) + tr(". Clic para cambiarlo.");
}
window.pybThemeEffective = pybThemeEffective;
window.pybApplyTheme = pybApplyTheme;
document.getElementById("IDThemeBTN").onclick = () => {
    const i = PYB_THEME_ORDER.indexOf(pybThemePref());
    localStorage.setItem("pybTheme", PYB_THEME_ORDER[(i + 1) % PYB_THEME_ORDER.length]);
    pybApplyTheme();
};
if(pybDarkQuery){
    const onSystemTheme = () => { if(pybThemePref() == "auto") pybApplyTheme(); };
    if(pybDarkQuery.addEventListener) pybDarkQuery.addEventListener("change", onSystemTheme);
    else pybDarkQuery.addListener(onSystemTheme);
}

// ---- plegar paneles (archivos y consola) -------------------------------------------------------
// golden-layout reparte el espacio en porcentajes: el panel plegado queda en 0 % y se oculta.
myLayout.layoutConfig.dimensions.minItemWidth = 0;
myLayout.layoutConfig.dimensions.minItemHeight = 0;

function pybPanelStack(componentId){
    const comp = myLayout.findFirstComponentItemById(componentId);
    return comp ? (comp.parentItem || comp.parent) : undefined;
}

function pybSetPanelHidden(componentId, dim, hidden, defaultSize){
    const stack = pybPanelStack(componentId);
    if(stack == undefined) return;
    const parent = stack.parentItem || stack.parent;
    const other = parent.contentItems.find(i => i !== stack);
    if(other == undefined) return;
    const key = "pybSize_" + componentId;
    if(hidden){
        if(stack[dim] > 1) localStorage.setItem(key, stack[dim]);
        stack[dim] = 0;
    }else{
        const size = parseFloat(localStorage.getItem(key)) || defaultSize;
        stack[dim] = size;
    }
    other[dim] = 100 - stack[dim];
    stack.element.style.display = hidden ? "none" : "";
    // el separador entre los dos paneles
    const splitter = [stack.element.nextElementSibling, stack.element.previousElementSibling]
        .find(e => e && e.classList.contains("lm_splitter"));
    if(splitter) splitter.style.display = hidden ? "none" : "";
    parent.updateSize();
    localStorage.setItem("pybHidden_" + componentId, hidden ? "1" : "0");
}

function pybToggleFiles(force){
    const hidden = (force !== undefined) ? force : localStorage.getItem("pybHidden_aFilesystem") != "1";
    pybSetPanelHidden("aFilesystem", "width", hidden, 18);
    document.getElementById("IDRailFiles").classList.toggle("active", !hidden);
}
function pybToggleShell(force){
    const hidden = (force !== undefined) ? force : localStorage.getItem("pybHidden_aShell") != "1";
    pybSetPanelHidden("aShell", "height", hidden, 20);
    document.getElementById("IDRailShell").classList.toggle("active", !hidden);
    if(!hidden && window.ATERM) setTimeout(() => window.ATERM.autoFit && window.ATERM.autoFit(), 50);
}
document.getElementById("IDRailFiles").onclick = () => pybToggleFiles();
document.getElementById("IDRailShell").onclick = () => pybToggleShell();
document.getElementById("IDRailNew").onclick = () => document.getElementById("IDFileAdd").click();
document.getElementById("IDRailUpload").onclick = () => {
    if(REPL.DISCONNECT == true){
        window.alertMessage(tr("Conecta el robot primero."));
        return;
    }
    document.getElementById("IDFileUpload").click();
};
document.getElementById("IDRailDocs").onclick = () => window.open("docs/index.html", "_blank");

// Atajo: Cmd/Ctrl + B pliega los archivos (en el editor de Python, Ctrl+B no se usa)
document.addEventListener("keydown", (e) => {
    if((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() == "b"){
        e.preventDefault();
        pybToggleFiles();
    }
});

// ---- Bloques | Python ----------------------------------------------------------------------------
function pybActiveEditor(){
    // la pestana visible del editor (la que tiene el foco, o la activa de su grupo)
    let active = undefined;
    for (const ed of Object.values(EDITORS)) {
        const tab = ed._container && ed._container._tab;
        if(!tab) continue;
        if(tab._element.className.includes("lm_focused")) return ed;
        if(tab.isActive && active == undefined) active = ed;
    }
    return active;
}
function pybUpdateModeToggle(){
    const ed = pybActiveEditor();
    const box = document.getElementById("IDModeToggle");
    const isBlocks = ed != undefined && ed.BLOCKLY_WORKSPACE != undefined && ed.BLOCKLY_WORKSPACE.pybCodeView;
    box.style.display = isBlocks ? "flex" : "none";
    if(!isBlocks) return;
    const python = ed.BLOCKLY_WORKSPACE.pybCodeView.isFull();
    for (const b of box.querySelectorAll("button")) {
        b.classList.toggle("active", (b.dataset.mode == "python") == python);
    }
}
for (const b of document.querySelectorAll("#IDModeToggle button")) {
    b.onclick = () => {
        const ed = pybActiveEditor();
        if(!ed || !ed.BLOCKLY_WORKSPACE || !ed.BLOCKLY_WORKSPACE.pybCodeView) return;
        ed.BLOCKLY_WORKSPACE.pybCodeView.setFull(b.dataset.mode == "python");
        pybUpdateModeToggle();
    };
}
setInterval(pybUpdateModeToggle, 400);   // sigue a la pestana activa

// "Crear copia en Python": un .py nuevo y editable con el codigo de los bloques; los bloques quedan igual
async function pybCopyBlocksToPython(ws){
    let ed = undefined;
    for (const e of Object.values(EDITORS)) {
        if(e.BLOCKLY_WORKSPACE === ws) ed = e;
    }
    if(ed == undefined) return;
    const code = ed.getValue();
    let base = (ed.EDITOR_PATH != undefined) ? ed.EDITOR_PATH.replace(/\.blocks$/, "") : "/programa";
    let path = base + "_python.py";
    for (let n = 2; FS.findNodeByName && FS.findNodeByName(path) != null; n++) {
        path = base + "_python" + n + ".py";
    }
    const state = {value: code, path: path};
    await myLayout.addComponent('Editor', state, 'Editor');
    if(REPL.DISCONNECT == false){
        for (const e of Object.values(EDITORS)) {
            if(e.EDITOR_PATH == path) await e.onSaveToThumby();
        }
    }
}
window.pybCopyBlocksToPython = pybCopyBlocksToPython;

// ---- pilas -------------------------------------------------------------------------------------
// repl.js lee el pin de las pilas (0..65535). Los voltios salen de un factor aproximado (14 V = 65535, el mismo de
// REPL.batteryVoltage); con un multimetro se puede calibrar. El porcentaje sale de la curva del tipo de pilas
// elegido (al pulsar el indicador). Es una estimacion: se mide con los motores quietos.
const PYB_BATTERIES = {      // nombre, celdas, [voltios por celda, %] de mayor a menor
    alkaline: ["4 pilas AA alcalinas", 4, [[1.55, 100], [1.40, 75], [1.30, 50], [1.20, 25], [1.05, 0]]],
    nimh: ["4 pilas AA recargables (NiMH)", 4, [[1.40, 100], [1.30, 75], [1.25, 50], [1.20, 25], [1.10, 0]]],
    liion: ["2 baterías 18650 (Li-ion)", 2, [[4.15, 100], [3.90, 70], [3.75, 45], [3.65, 25], [3.40, 0]]],
};
const PYB_VOLTS_PER_COUNT = 14 / 65536;
let pybVinLast;

function pybBatteryPercent(volts, type) {
    const [, cells, curve] = PYB_BATTERIES[type] || PYB_BATTERIES.alkaline;
    const v = volts / cells;
    if (v >= curve[0][0]) return 100;
    for (let i = 1; i < curve.length; i++) {
        const [v1, p1] = curve[i - 1], [v0, p0] = curve[i];
        if (v >= v0) return Math.round(p0 + (v - v0) / (v1 - v0) * (p1 - p0));
    }
    return 0;
}

function pybBatterySettings() {
    try { return JSON.parse(localStorage.getItem("pybBattery")) || {}; } catch (e) { return {}; }
}

window.updatePybBattery = (raw) => {
    window.pybBatteryLast = raw;
    const el = document.getElementById("IDBattery");
    if(raw == undefined || isNaN(raw)){
        el.style.display = "none";
        return;
    }
    pybVinLast = raw;
    const on = raw > 20000;      // el mismo umbral que XRPLib (are_motors_powered)
    const set = pybBatterySettings();
    const type = PYB_BATTERIES[set.type] ? set.type : "alkaline";
    const volts = raw * (set.factor || PYB_VOLTS_PER_COUNT);
    const percent = pybBatteryPercent(volts, type);
    el.classList.toggle("pyb-off", !on || percent <= 20);
    el.innerText = on ? tr("Pilas ") + (set.factor ? "" : "≈") + percent + " %" : tr("Sin pilas");
    el.title = on
        ? volts.toFixed(2) + " V, " + tr(PYB_BATTERIES[type][0]) + (set.factor ? "" : tr(" (sin calibrar)")) + tr(". Clic para cambiar.")
        : tr("Los motores no tienen energía: enciende el interruptor o cambia las pilas (lectura ") + raw + ").";
    el.style.display = "block";
    el.style.cursor = "pointer";
    el.onclick = pybBatteryDialog;
};

function pybBatteryDialog() {
    const set = pybBatterySettings();
    const options = Object.keys(PYB_BATTERIES).map(k =>
        '<option value="' + k + '"' + (k === set.type ? " selected" : "") + ">" + tr(PYB_BATTERIES[k][0]) + "</option>").join("");
    const dialog = UIkit.modal.dialog(
        '<div class="uk-modal-body"><h3>' + tr('Pilas del robot') + '</h3>' +
        '<label>' + tr('Tipo') + '<select class="uk-select" id="IDBatteryType">' + options + "</select></label>" +
        '<p>' + tr('Opcional: mide las pilas con un multímetro y escribe los voltios del paquete completo.') + '</p>' +
        '<input class="uk-input" id="IDBatteryVolts" type="number" step="0.01" min="3" max="12" placeholder="' + tr('por ejemplo 5.92') + '">' +
        '<p class="uk-text-right"><button class="uk-button uk-button-default uk-modal-close" type="button">' + tr('Cancelar') + '</button> ' +
        '<button class="uk-button uk-button-primary" type="button" id="IDBatterySave">' + tr('Guardar') + '</button></p></div>');
    dialog.$el.querySelector("#IDBatterySave").onclick = () => {
        const measured = parseFloat(dialog.$el.querySelector("#IDBatteryVolts").value);
        const next = { type: dialog.$el.querySelector("#IDBatteryType").value, factor: set.factor };
        if (measured >= 3 && measured <= 12 && pybVinLast > 20000) next.factor = measured / pybVinLast;
        localStorage.setItem("pybBattery", JSON.stringify(next));
        window.updatePybBattery(pybVinLast);
        dialog.hide();
    };
}

// ---- al cargar -----------------------------------------------------------------------------------
pybApplyTheme();
if(localStorage.getItem("pybHidden_aFilesystem") == "1") pybToggleFiles(true);
if(localStorage.getItem("pybHidden_aShell") == "1") pybToggleShell(true);

// ---- tamano del texto: editor de Python, consola, archivos y vista Python ----------------------
const PYB_FONT_DEFAULT = 14, PYB_FONT_MIN = 10, PYB_FONT_MAX = 26;
function pybCodeFontPx(){
    const v = parseInt(localStorage.getItem("pybFontPx"));
    return isNaN(v) ? PYB_FONT_DEFAULT : Math.min(PYB_FONT_MAX, Math.max(PYB_FONT_MIN, v));
}
function pybApplyFontSize(){
    const px = pybCodeFontPx();
    document.documentElement.style.setProperty("--ui-code-size", px + "px");
    // la interfaz (menus, pestanas, botones, paleta de bloques) va un punto por debajo del codigo
    const ui = px - 1;
    document.documentElement.style.setProperty("--ui-font", ui + "px");
    const tabH = Math.max(32, Math.round(ui * 2.45));
    document.documentElement.style.setProperty("--ui-tab-h", tabH + "px");
    if(myLayout.layoutConfig.dimensions.headerHeight != tabH){
        myLayout.layoutConfig.dimensions.headerHeight = tabH;
        myLayout.updateSize();
    }
    for (const ed of Object.values(EDITORS)) {
        if(ed.BLOCKLY_WORKSPACE) setTimeout(() => {
            Blockly.svgResize(ed.BLOCKLY_WORKSPACE);
            if(window.pybRefreshFlyout) window.pybRefreshFlyout(ed.BLOCKLY_WORKSPACE);
        }, 0);
    }
    for (const ed of Object.values(EDITORS)) {
        if(ed.ACE_EDITOR) ed.ACE_EDITOR.setOptions({fontSize: px + "px"});
    }
    if(window.ATERM && window.ATERM.TERM){
        window.ATERM.TERM.options.fontSize = px;
        if(window.ATERM.autoFit) window.ATERM.autoFit();
    }
    document.getElementById("IDFontValue").innerText = px + " px";
}
function pybChangeFontSize(delta){
    localStorage.setItem("pybFontPx", pybCodeFontPx() + delta);
    pybApplyFontSize();
}
window.pybCodeFontPx = pybCodeFontPx;
window.pybChangeFontSize = pybChangeFontSize;
document.getElementById("IDFontInc").onclick = () => pybChangeFontSize(1);
document.getElementById("IDFontDec").onclick = () => pybChangeFontSize(-1);
document.getElementById("IDFontReset").onclick = () => { localStorage.removeItem("pybFontPx"); pybApplyFontSize(); };
// Cmd/Ctrl + y Cmd/Ctrl - cambian el texto del editor en vez del zoom de la pagina cuando el foco esta en el codigo
document.addEventListener("keydown", (e) => {
    if(!(e.metaKey || e.ctrlKey) || e.altKey) return;
    const inCode = document.activeElement && document.activeElement.closest && document.activeElement.closest(".ace_editor, .shell");
    if(!inCode) return;
    if(e.key == "=" || e.key == "+"){ e.preventDefault(); pybChangeFontSize(1); }
    else if(e.key == "-"){ e.preventDefault(); pybChangeFontSize(-1); }
});
pybApplyFontSize();

// ---- iconos: los pone css/custom/pyb-ui.css (clase pyb-ico + --ico por id) ---------------------
for (const id of ["IDFileBTN", "IDViewBTN", "IDHelpBTN", "IDFileAdd", "IDFileUpload", "IDFileUploadPybLib", "IDFileExport",
                  "IDFileSave", "IDFileSaveAs", "IDViewVM", "IDViewCM", "IDViewIncF", "IDViewDecF", "IDViewResetF",
                  "IDViewAutoComplete", "IDUserGuide", "IDFAQ", "IDAPI", "IDCURR", "IDFORUM", "IDCHANGE",
                  "IDRunBTN", "IDStopBTN", "IDConnectBTN", "IDPybLibBTN", "IDBattery", "IDXRPName"]) {
    const el = document.getElementById(id);
    if(el) el.classList.add("pyb-ico");
}
// los menus llevan una flecha de texto que ya no hace falta
for (const id of ["IDFileBTN", "IDViewBTN", "IDHelpBTN"]) {
    const el = document.getElementById(id);
    if(el) el.innerHTML = el.innerHTML.replace(/\u25BE|&#x25BE;?/g, "");
}

// Fork (2026-12-14): estado del programa en la barra. run_with_button() escribe en el Shell lineas "[boton] ..."
// cuando espera el boton del XRP y cuando empieza: con ellas la app sabe si el robot esta listo o corriendo.
var pybRunState = window.pybRunState = (function () {
    let active = false, text = "";
    function show(state) {
        const el = document.getElementById("IDRunState");
        if (!el) return;
        el.style.display = state ? "" : "none";
        el.dataset.state = state || "";
        if (!state) document.getElementById("IDPlayBTN").style.display = "none";
        el.textContent = state === "ready" ? tr("Listo: pulsa el botón") : state === "running" ? tr("Corriendo") : "";
        if (state) pybOnProgramState(state);
    }
    return {
        start: function () { active = true; text = ""; show(null); },
        hide: function () { active = false; show(null); },
        feed: function (data) {
            if (!active) return;
            text = (text + data).slice(-300);       // los avisos pueden llegar en trozos
            const ready = text.lastIndexOf("[boton] Esperando"), running = text.lastIndexOf("[boton] Programa iniciado");
            if (ready >= 0 || running >= 0) show(running > ready ? "running" : "ready");
        },
    };
})();









// Fork: al cambiar el idioma se repintan los textos que arma el codigo (el HTML fijo lo hace i18n.js).
document.addEventListener("pyblangchange", () => {
    try { pybApplyTheme(); } catch (e) { /* aun no listo */ }
    try { if (window.pybLibLast) window.updatePybricksLibIndicator(...window.pybLibLast); } catch (e) { /* sin robot */ }
    try { if (window.pybBatteryLast !== undefined) window.updatePybBattery(window.pybBatteryLast); } catch (e) { /* sin robot */ }
    try { pybUpdateModeToggle(); } catch (e) { /* sin editor */ }
});
