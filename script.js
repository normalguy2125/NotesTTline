document.addEventListener('DOMContentLoaded', () => {
    const display = document.getElementById('display');
    const keyboard = document.querySelector('.keyboard');
    const header = document.querySelector('.header');
    const displayContainer = document.getElementById('displayContainer');

    let content = "1)\n(";
    let history = [content];
    let historyIndex = 0;
    let lastClearPressTime = 0;

    const render = () => {
        display.innerHTML = `${content.replace(/\n/g, '<br>')}<span class="cursor"></span>`;
        displayContainer.scrollTop = displayContainer.scrollHeight;
    };

    const updateState = (newContent, resetHistory = false) => {
        content = newContent;
        if (resetHistory) {
            history = [content];
            historyIndex = 0;
        } else {
            history = history.slice(0, historyIndex + 1);
            history.push(content);
            historyIndex++;
        }
        render();
    };

    const handleInput = (key) => {
        // --- 1. HANDLE CONNECTORS (+ and -) ---
        // This replaces the default ",(" with "+(" or "-("
        if (key === '+' || key === '-') {
            if (content.endsWith('),(')) {
                // Remove the last 2 chars ",(" and add key + "("
                const newContent = content.slice(0, -2) + key + '(';
                updateState(newContent);
            }
            return;
        }

        // --- 2. HANDLE CLEAR BUTTON (Red C) ---
        if (key === 'c') {
            const now = Date.now();
            if (now - lastClearPressTime < 500) {
                updateState("1)\n(", true); // Double press = Clear All
            } else {
                const lines = content.split('\n');
                lines.pop(); // Single press = Clear current line
                const newContent = lines.join('\n') + '\n(';
                updateState(newContent);
            }
            lastClearPressTime = now;
            return;
        }
        
        let newContent = content;
        const currentLine = content.split('\n').pop();
        const lastTimestamp = currentLine.split(/[,+-]/).pop();

        // --- 3. CONTEXT AWARE SAFETY CHECKS ---
        if (key === ':' && !/^\(\d{2}$/.test(lastTimestamp)) return;
        if (key === ')' && !/:(\d{1,2})$/.test(lastTimestamp)) return;
        if (key === ',' && !/\)$/.test(currentLine)) return;
        if (key === '(' && !/[,+-]$/.test(currentLine) && currentLine !== "") return;
        if (['ok'].includes(key) && /[,+-]\($|\($/.test(currentLine)) return;

        switch (key) {
            case 'backspace':
                if (content.length > 4) { newContent = content.slice(0, -1); }
                break;
            case 'enter':
                handleEnter();
                return;
            case 'ok':
                handleOK();
                return;
            case ')':
                if (/:(\d)$/.test(lastTimestamp)) {
                    newContent = content.slice(0, -1) + '0' + content.slice(-1) + ')';
                } else {
                    newContent += ')';
                }
                break;
            default:
                newContent += key;
        }

        // --- 4. AUTO-FORMATTING ---
        // Automatically adds : after 2 digits
        // Automatically adds ),( after seconds are done
        const updatedLine = newContent.split('\n').pop();
        const updatedTimestamp = updatedLine.split(/[,+-]/).pop();

        if (/^\(\d{2}$/.test(updatedTimestamp)) {
            newContent += ':';
        } else if (/:(\d{2})$/.test(updatedTimestamp)) {
            newContent += '),(';
        }
        
        updateState(newContent);
    };
    
    // Header Actions
    const handleHeaderAction = (key, element) => {
        if (key === 'undo' || key === 'redo') {
            if (key === 'undo' && historyIndex > 0) historyIndex--;
            else if (key === 'redo' && historyIndex < history.length - 1) historyIndex++;
            content = history[historyIndex];
            render();
        } else if (key === 'copy') {
            handleCopy(element);
        } else if (key === 'download-txt') {
            downloadNotes('txt');
        } else if (key === 'download-doc') {
            downloadNotes('doc');
        }
    };

    // --- 5. SMART ENTER FUNCTION ---
    const handleEnter = () => {
        const lines = content.split('\n');
        const currentDataLine = lines.pop();
        const currentNumberLine = lines.pop();
        
        // Remove empty new line if enter is pressed on empty
        if (currentDataLine === '(') {
            if (lines.length > 0) {
                updateState(lines.join('\n'));
            }
            return;
        }
        
        const currentLineNum = parseInt(currentNumberLine || '0');
        
        // CLEANUP: This removes the trailing ",(" or "-(" before finalizing
        const cleanedContent = getCleanedContent();
        
        const nextLineNum = currentLineNum + 1;
        // Adds empty line spacing
        updateState(`${cleanedContent}\n\n${nextLineNum})\n(`);
    };
    
    const handleOK = () => {
        const currentLine = content.split('\n').pop();
        const lastTimestamp = currentLine.split(/[,+-]/).pop();
        let newContent = content;
        
        if (/^\((\d)$/.test(lastTimestamp)) {
            newContent = content.slice(0, -1) + '0' + content.slice(-1) + ':';
        } else if (/:(\d)$/.test(lastTimestamp)) {
            newContent = content.slice(0, -1) + '0' + content.slice(-1) + '),(';
        }
        updateState(newContent);
    };

    // --- 6. CLEANING FUNCTION ---
    // This runs before Copy, Download, or Enter
    const getCleanedContent = () => {
        let cleaned = content;
        
        // Remove trailing connector and open bracket (e.g. ",(" or "-(" or "+(")
        // This leaves the text ending cleanly with a ")"
        cleaned = cleaned.replace(/[,+-]\($/, '');
        
        // Safety check: Pad single digit seconds if they exist (e.g. "05:9" -> "05:09")
        cleaned = cleaned.replace(/:(\d)$/, ':0$1)');
        
        return cleaned;
    };
    
    const handleCopy = (element) => {
        navigator.clipboard.writeText(getCleanedContent());
        const originalText = element.textContent;
        element.textContent = 'COPIED!';
        element.style.color = '#4CAF50';
        setTimeout(() => {
            element.textContent = originalText;
            element.style.color = '';
        }, 1500);
    };

    const downloadNotes = (format) => {
        const textToSave = getCleanedContent();
        const blob = new Blob([textToSave], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const date = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = `timenotes_${date}.${format}`;
        a.click();
        URL.revokeObjectURL(url);
    };

    keyboard.addEventListener('click', (e) => {
        const keyButton = e.target.closest('.key');
        if (keyButton) handleInput(keyButton.dataset.key);
    });

    header.addEventListener('click', (e) => {
        const headerButton = e.target.closest('.header-btn');
        if (headerButton) handleHeaderAction(headerButton.dataset.key, headerButton);
    });
    
    displayContainer.addEventListener('click', () => handleInput('backspace'));

    render();
});
