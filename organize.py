import os
import shutil
from pathlib import Path

# Configuration: Maps folders to their respective file extensions
HIERARCHY = {
    "css": [".css"],
    "js": [".js"],
    "assets/images": [".jpg", ".jpeg", ".png", ".gif", ".svg", ".webp"],
    "assets/icons": [".ico"],
}

# ANSI escape codes for beautiful console colors
class Colors:
    HEADER = '\033[95m'
    BLUE = '\033[94m'
    CYAN = '\033[96m'
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RESET = '\033[0m'
    BOLD = '\033[1m'

def organize_files(base_path="."):
    base_dir = Path(base_path)
    
    print(f"{Colors.HEADER}{Colors.BOLD}🚀 Starting Project Auto-Arrangement...{Colors.RESET}\n")
    
    # Step 1: Create the directory structure
    print(f"{Colors.CYAN}📁 Creating folder structure...{Colors.RESET}")
    for folder in HIERARCHY.keys():
        folder_path = base_dir / folder
        if not folder_path.exists():
            folder_path.mkdir(parents=True)
            print(f"  {Colors.GREEN}✔ Created:{Colors.RESET} {folder}/")
        else:
            print(f"  {Colors.YELLOW}→ Exists:{Colors.RESET} {folder}/")
            
    print(f"\n{Colors.CYAN}📦 Moving files to proper directories...{Colors.RESET}")
    
    moved_count = 0
    
    # Step 2: Iterate through all files in the current directory
    for item in base_dir.iterdir():
        # Ignore folders and the Python script itself
        if item.is_dir() or item.name == os.path.basename(__file__):
            continue
            
        file_ext = item.suffix.lower()
        
        # HTML files usually stay in the root folder
        if file_ext == ".html":
            print(f"  {Colors.BLUE}🌐 Kept in root:{Colors.RESET} {item.name}")
            continue
            
        # Determine which folder this file belongs to
        target_folder = None
        for folder, extensions in HIERARCHY.items():
            if file_ext in extensions:
                target_folder = folder
                break
                
        # Move the file if a matching extension was found
        if target_folder:
            target_path = base_dir / target_folder / item.name
            shutil.move(str(item), str(target_path))
            print(f"  {Colors.GREEN}✔ Moved:{Colors.RESET} {item.name} ➡️  {target_folder}/")
            moved_count += 1

    print(f"\n{Colors.HEADER}{Colors.BOLD}✨ Done! Organized {moved_count} file(s) into the proper hierarchy.{Colors.RESET}")

if __name__ == "__main__":
    organize_files()
