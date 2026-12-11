# Campus Connect

College Digital Photo Library by **Team NexDevs** — browse cultural, technical, and sports event memories.

## GitHub Repository Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   ├── workflows/
│   │   └── ci.yml
│   └── PULL_REQUEST_TEMPLATE.md
├── fonts/                  # Custom typography assets
├── img/                    # Event photography (cultural, sports, technical) & logos
├── index.html              # Home page
├── gallery.html            # Events photo library
├── about.html              # About page
├── styles.css              # Global stylesheet
├── script.js               # Interactive UI & gallery scripts
├── requirements.txt        # Python/Flask backend dependencies
├── .gitignore              # Git ignore rules (.DS_Store, .venv, .env, etc.)
├── CONTRIBUTING.md         # Contribution guide
├── LICENSE                 # MIT License
└── README.md               # Project overview & structure
```

## Getting Started

### Frontend (Static)
Open `index.html` directly in your browser, or run a local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

### Backend Dependencies (Optional / Planned)
If setting up the Python/Flask environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## How to Contribute

Open Visual Studio Code, select your folder, and open the integrated terminal (`Ctrl + J`):

1. **Clone this repo** *(first use only)*:
   ```bash
   git clone https://github.com/sagnikgoswami39/finalsagnik.git
   ```
2. **Make your branch**:
   ```bash
   git checkout -b <your-branch-name>
   ```
3. **Push your changes**:
   ```bash
   git add <your-edited-files>
   git commit -m "<your-message>"
   git push origin <your-branch-name>
   ```
4. **Pull others' changes**:
   ```bash
   git pull origin main
   ```

See [CONTRIBUTING.md](CONTRIBUTING.md) for pull request guidelines.

## License

This project is licensed under the [MIT License](LICENSE).
