# NotesTTline - ChronoNote Application

This repository contains the source code for **ChronoNote**, a simple, dedicated web application designed for quick and efficient time-based note-taking. It is optimized for mobile use and provides a clean interface for logging time intervals and notes.

The application logic, provided by the user, focuses on a "smart" input system for time stamps:
*   **Continuous Flow:** Automatically adds a comma and open parenthesis `),(` to allow for continuous time logging.
*   **Smart Enter:** When the `ENTER` key is pressed, it automatically cleans up any trailing connectors (like `),(` or `+(`) and starts a new numbered line for the next note.
*   **Undo/Redo:** Basic history tracking for input changes.
*   **Download:** Options to download the final notes as a `.TXT` or `.DOC` file.

## Files

| File | Description |
| :--- | :--- |
| `index.html` | The main structure of the application, including the display and the virtual keyboard layout. |
| `style.css` | Defines the dark-mode aesthetic, responsive layout, and key colors (Green for ENTER, Red for CLEAR). |
| `script.js` | Contains the core application logic, including input handling, auto-formatting, history, and the smart enter/cleanup functions. |
| `.nojekyll` | An empty file to instruct GitHub Pages to serve the site as a static HTML page without processing it through Jekyll. |

## How to View the Site (GitHub Pages Setup)

To fulfill the request to make this repository a live site, you need to manually enable **GitHub Pages**.

1.  Go to your repository on GitHub: `https://github.com/normalguy2125/NotesTTline`
2.  Click on the **Settings** tab.
3.  In the left sidebar, click on **Pages**.
4.  Under **Source**, select **Deploy from a branch**.
5.  Under **Branch**, select `main` and choose the `/ (root)` folder.
6.  Click **Save**.

Your site will be built and deployed, and the live URL will appear on the Pages settings page within a few minutes.
